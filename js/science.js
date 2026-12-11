/* Pillalu Science (Classes 1-10: Exploring My World, Our Wondrous World EVS, Curiosity & NCERT Science)
   Lazy-loaded on /science, /science/class<N>, /science/class<N>/<slug>, and #/science...
   16 live interactive SVG virtual labs + Class 1-10 NCERT chapter roadmaps + clickable 3-class bridge chains + bilingual quizzes. */
(function () {
  'use strict';
  var MB = window.MB, A = MB && MB.app;
  if (!MB || !A) return;
  var h = MB.h, s = MB.s, L = MB.L, V = A.VIEWS;

  function hi() { return MB.lang === 'hi'; }
  function T(en, hText) { return MB.T ? MB.T(en, hText) : (hi() ? hText : en); }
  function sciData() { return (A.D && A.D.science) || {}; }
  function topics() { return sciData().topics || []; }
  function classesMeta() { return sciData().classes || {}; }
  function byId(id) { var arr = topics(); for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
  function sciMap() { var st = A.st(); if (!st.science || typeof st.science !== 'object') st.science = {}; return st.science; }
  function bestOf(id) { return sciMap()[id] || 0; }
  function starsEl(n) {
    var b = h('span', { class: 'jstars', 'aria-label': n + ' / 3' });
    for (var i = 0; i < 3; i++) b.appendChild(h('span', { class: i < n ? 'on' : '', 'aria-hidden': 'true' }, '★'));
    return b;
  }
  function topicUrl(tp, clsOverride) {
    var c = clsOverride || tp.cls || 6;
    return '/science/class' + c + '/' + tp.id;
  }

  var BRANCH = {
    all: { en: 'All Science', hi: 'सभी विज्ञान', ico: '🔬' },
    evs: { en: 'EVS (Cl 1–5)', hi: 'पर्यावरण (1–5)', ico: '🌱' },
    physics: { en: 'Physics', hi: 'भौतिकी', ico: '⚡' },
    chemistry: { en: 'Chemistry', hi: 'रसायन', ico: '🧪' },
    biology: { en: 'Biology', hi: 'जीव विज्ञान', ico: '🌿' },
    space: { en: 'Earth & Space', hi: 'पृथ्वी व अंतरिक्ष', ico: '🪐' }
  };

  function slider(label, min, max, val, step, unit, onCh) {
    var out = h('b', { class: 'cd-val' }, String(val) + (unit || ''));
    var inp = h('input', { type: 'range', min: min, max: max, step: step || 1, value: val });
    inp.addEventListener('input', function () { var v = Number(inp.value); out.textContent = String(v) + (unit || ''); onCh(v); });
    return h('label', { class: 'cd-ctrl' }, h('span', null, label, ' ', out), inp);
  }

  /* ===================== 16 LIVE INTERACTIVE SVG SCIENCE LABS ===================== */
  var LAB = {};

  /* 1. Parts of a Plant & Growth (Class 1-3) — Realistic layered soil cutaway, xylem water flow, veined leaves & clickable hotspots */
  LAB['plant-parts'] = function (box) {
    var st = { growth: 4, part: 'leaf' };
    var parts = [
      { id: 'flower', ico: '🌸', en: 'Flower — Makes seeds & fruits for new baby plants!', hi: 'फूल — नए पौधों के लिए बीज और फल बनाता है!' },
      { id: 'leaf', ico: '🍃', en: 'Green Leaf — The kitchen! Uses sunlight + CO₂ to cook food.', hi: 'हरी पत्ती — पौधे की रसोई! धूप और CO₂ से भोजन बनाती है।' },
      { id: 'stem', ico: '🎋', en: 'Stem (Xylem) — Acts like a straw pulling blue water droplets up to leaves.', hi: 'तना — पाइप की तरह पानी को जड़ों से पत्तियों तक ले जाता है।' },
      { id: 'roots', ico: '🌱', en: 'Fibrous Roots — Anchor the plant in soil and drink water & minerals.', hi: 'जड़ें — पौधे को मिट्टी में थामती हैं और पानी-खनिज सोखती हैं।' }
    ];
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Water & Sunlight Growth Stage', 'पानी और धूप से विकास चरण'), 1, 4, st.growth, 1, '', function (v) { st.growth = v; draw(); }));
    var pRow = h('div', { class: 'seg', style: 'margin:8px 0 10px' });
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(pRow); box.appendChild(viz); box.appendChild(steps);

    function pickPart(id) { st.part = id; draw(); }
    function draw() {
      pRow.innerHTML = ''; viz.innerHTML = ''; steps.innerHTML = '';
      parts.forEach(function (p) {
        pRow.appendChild(h('button', { class: 'chip' + (st.part === p.id ? ' on' : ''), type: 'button', onclick: function () { pickPart(p.id); } }, p.ico + ' ' + p.id.charAt(0).toUpperCase() + p.id.slice(1)));
      });
      var svg = s('svg', { viewBox: '0 0 380 185', class: 'cd-svg', role: 'img', 'aria-label': 'Interactive plant diagram' });
      // Sky gradient backdrop
      svg.appendChild(s('rect', { x: 0, y: 0, width: 380, height: 126, rx: 12, fill: '#E0F2FE', opacity: 0.45 }));
      // Sun + rays
      svg.appendChild(s('circle', { cx: 326, cy: 32, r: 18, fill: '#FACC15' }));
      [[302,32,286,32],[308,48,294,58],[326,56,326,70]].forEach(function (r) {
        svg.appendChild(s('line', { x1: r[0], y1: r[1], x2: r[2], y2: r[3], stroke: '#F59E0B', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-dasharray': '3 3' }));
      });
      // Layered soil cutaway + pebbles
      svg.appendChild(s('rect', { x: 0, y: 124, width: 380, height: 22, fill: '#92400E', opacity: 0.32 }));
      svg.appendChild(s('rect', { x: 0, y: 146, width: 380, height: 39, rx: 8, fill: '#78350F', opacity: 0.45 }));
      svg.appendChild(s('line', { x1: 0, y1: 124, x2: 380, y2: 124, stroke: '#15803D', 'stroke-width': 3.5 }));
      [[48,142],[92,162],[288,150],[328,166],[122,138]].forEach(function (pb) {
        svg.appendChild(s('ellipse', { cx: pb[0], cy: pb[1], rx: 7, ry: 4, fill: '#78716C', opacity: 0.55 }));
      });
      // Roots (clickable)
      var rG = s('g', { style: 'cursor:pointer' });
      rG.addEventListener('click', function () { pickPart('roots'); });
      var rCol = st.part === 'roots' ? '#EA580C' : '#B45309';
      rG.appendChild(s('ellipse', { cx: 190, cy: 130, rx: 10, ry: 6, fill: '#D97706' }));
      rG.appendChild(s('path', { d: 'M190 134 Q170 148 140 166 M190 134 Q178 156 164 176 M190 134 Q190 158 190 178 M190 134 Q202 156 218 174 M190 134 Q212 148 242 164', fill: 'none', stroke: rCol, 'stroke-width': st.part === 'roots' ? 3.5 : 2.2, 'stroke-linecap': 'round' }));
      // Water absorption droplets
      [[154,158],[226,156],[190,162]].forEach(function (w) { rG.appendChild(s('circle', { cx: w[0], cy: w[1], r: 3.5, fill: '#0EA5E9' })); });
      svg.appendChild(rG);
      // Stem + xylem blue water dots (clickable)
      var stemTop = st.growth === 1 ? 112 : st.growth === 2 ? 86 : st.growth === 3 ? 60 : 42;
      if (st.growth >= 2) {
        var sG = s('g', { style: 'cursor:pointer' });
        sG.addEventListener('click', function () { pickPart('stem'); });
        sG.appendChild(s('line', { x1: 190, y1: 126, x2: 190, y2: stemTop, stroke: st.part === 'stem' ? '#059669' : '#16A34A', 'stroke-width': st.part === 'stem' ? 9 : 6.5, 'stroke-linecap': 'round' }));
        for (var wy = 116; wy > stemTop + 6; wy -= 18) {
          sG.appendChild(s('circle', { cx: 190, cy: wy, r: 2.3, fill: '#38BDF8' }));
        }
        svg.appendChild(sG);
      }
      // Veined Green Leaves (clickable)
      if (st.growth >= 3) {
        var lG = s('g', { style: 'cursor:pointer' });
        lG.addEventListener('click', function () { pickPart('leaf'); });
        var lFill = st.part === 'leaf' ? '#10B981' : '#22C55E', lStr = st.part === 'leaf' ? '#065F46' : '#15803D';
        lG.appendChild(s('path', { d: 'M188 86 Q152 64 134 78 Q152 102 188 88 Z', fill: lFill, stroke: lStr, 'stroke-width': 2 }));
        lG.appendChild(s('line', { x1: 186, y1: 86, x2: 144, y2: 80, stroke: '#ECFDF5', 'stroke-width': 1.5 }));
        lG.appendChild(s('path', { d: 'M192 76 Q228 54 246 68 Q228 92 192 78 Z', fill: lFill, stroke: lStr, 'stroke-width': 2 }));
        lG.appendChild(s('line', { x1: 194, y1: 76, x2: 236, y2: 70, stroke: '#ECFDF5', 'stroke-width': 1.5 }));
        svg.appendChild(lG);
      }
      // Blooming Multi-Petal Flower (clickable)
      if (st.growth >= 4) {
        var fG = s('g', { style: 'cursor:pointer' });
        fG.addEventListener('click', function () { pickPart('flower'); });
        var fCol = st.part === 'flower' ? '#EC4899' : '#F472B6';
        for (var a = 0; a < 6; a++) {
          var rad = a * Math.PI / 3;
          fG.appendChild(s('ellipse', { cx: (190 + Math.cos(rad) * 14).toFixed(1), cy: (38 + Math.sin(rad) * 14).toFixed(1), rx: 10, ry: 7, fill: fCol, stroke: '#BE185D', 'stroke-width': 1.2 }));
        }
        fG.appendChild(s('circle', { cx: 190, cy: 38, r: 9, fill: '#FACC15', stroke: '#D97706', 'stroke-width': 1.5 }));
        svg.appendChild(fG);
      }
      // Interactive Callout Labels
      svg.appendChild(s('text', { x: 14, y: 20, fill: '#0F172A', 'font-size': 11, 'font-weight': 900 }, T('👆 Tap Flower, Leaf, Stem or Roots!', '👆 फूल, पत्ती, तना या जड़ पर टैप करें!')));
      svg.appendChild(s('text', { x: 300, y: 174, fill: '#FFFBEB', 'font-size': 10, 'font-weight': 800 }, T('Soil + H₂O', 'मिट्टी + जल')));
      viz.appendChild(svg);
      var cur = parts.filter(function (p) { return p.id === st.part; })[0];
      steps.appendChild(h('div', { class: 'cd-step ans' }, cur.ico + ' ' + T(cur.en, cur.hi)));
    }
    draw();
  };

  /* 2. Animal Homes & Habitats (Class 1-3) */
  LAB['animal-habitats'] = function (box) {
    var habs = [
      { id: 'jungle', ico: '🌴', bg: '#DCFCE7', col: '#15803D', en: 'Forest / Jungle', hi: 'जंगल', animals: '🐅 Tiger · 🐒 Monkey · 🦜 Parrot', adapt: { en: 'Strong legs to run/climb & colours that blend with trees!', hi: 'पेड़ों पर चढ़ने व दौड़ने के लिए मज़बूत पैर और छिपने वाला रंग!' } },
      { id: 'pond', ico: '💧', bg: '#E0F2FE', col: '#0369A1', en: 'Pond & River', hi: 'तालाब और नदी', animals: '🐟 Fish · 🐸 Frog · 🦆 Duck', adapt: { en: 'Gills to breathe underwater & webbed feet or fins to swim!', hi: 'पानी में साँस लेने के लिए गलफड़े और तैरने के लिए जालीदार पैर या पंख!' } },
      { id: 'desert', ico: '🏜️', bg: '#FEF3C7', col: '#B45309', en: 'Thar Desert', hi: 'थार रेगिस्तान', animals: '🐪 Camel · 🦎 Lizard · 🦂 Scorpion', adapt: { en: 'Wide padded feet for hot sand & fat-storing hump for long trips!', hi: 'गर्म रेत में चलने के लिए गद्देदार पैर और ऊर्जा के लिए कूबड़!' } },
      { id: 'snow', ico: '🏔️', bg: '#F1F5F9', col: '#334155', en: 'Snowy Himalayas', hi: 'बर्फीला हिमालय', animals: '🦬 Yak · 🐆 Snow Leopard · 🐧 Penguin', adapt: { en: 'Thick warm fur coats and fat layers to block freezing cold!', hi: 'बर्फीली ठंड से बचने के लिए घने गर्म बाल और मोटी त्वचा!' } }
    ];
    var cur = 0;
    var row = h('div', { class: 'seg', style: 'margin-bottom:10px' });
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(row); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      row.innerHTML = ''; viz.innerHTML = ''; steps.innerHTML = '';
      habs.forEach(function (hb, i) {
        row.appendChild(h('button', { class: 'chip' + (cur === i ? ' on' : ''), type: 'button', onclick: function () { cur = i; draw(); } }, hb.ico + ' ' + T(hb.en, hb.hi)));
      });
      var hb = habs[cur];
      var svg = s('svg', { viewBox: '0 0 360 120', class: 'cd-svg', role: 'img', 'aria-label': hb.en });
      svg.appendChild(s('rect', { x: 10, y: 10, width: 340, height: 100, rx: 16, fill: hb.bg, stroke: hb.col, 'stroke-width': 2.5 }));
      svg.appendChild(s('text', { x: 180, y: 44, 'text-anchor': 'middle', fill: hb.col, 'font-size': 15, 'font-weight': 900 }, hb.ico + '  ' + T(hb.en, hb.hi)));
      svg.appendChild(s('text', { x: 180, y: 80, 'text-anchor': 'middle', fill: '#0F172A', 'font-size': 17, 'font-weight': 800 }, hb.animals));
      viz.appendChild(svg);
      steps.appendChild(h('div', { class: 'cd-step ans' }, T('Super Adaptation: ', 'विशेष अनुकूलन: ') + L(hb.adapt)));
    }
    draw();
  };

  /* 3. Day, Night & Earth's Spin (Class 3) */
  LAB['day-night-seasons'] = function (box) {
    var hr = 12;
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('India Time (24-hr clock)', 'भारत का समय (24-घंटे)'), 0, 23, hr, 1, ':00', function (v) { hr = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      // 12:00 -> India faces left (Sun at left); angle = (hr - 12) * 15 deg
      var ang = ((hr - 12) * 15) * Math.PI / 180;
      var cx = 225, cy = 68, r = 42;
      var ix = cx - Math.cos(ang) * r, iy = cy - Math.sin(ang) * r;
      var isDay = hr >= 6 && hr < 18;
      var svg = s('svg', { viewBox: '0 0 360 136', class: 'cd-svg', role: 'img', 'aria-label': 'Earth day and night' });
      svg.appendChild(s('rect', { x: 0, y: 0, width: 360, height: 136, rx: 14, fill: '#0F172A' }));
      // Sun on left
      svg.appendChild(s('circle', { cx: 48, cy: 68, r: 28, fill: '#FACC15' }));
      svg.appendChild(s('text', { x: 48, y: 73, 'text-anchor': 'middle', fill: '#78350F', 'font-size': 11, 'font-weight': 900 }, T('SUN', 'सूर्य')));
      // Sunlight rays
      [34, 52, 68, 84, 102].forEach(function (ry) {
        svg.appendChild(s('line', { x1: 82, y1: ry, x2: 168, y2: ry, stroke: '#FDE047', 'stroke-width': 2, 'stroke-dasharray': '5 5', opacity: 0.7 }));
      });
      // Earth lit half (left) + dark half (right)
      svg.appendChild(s('circle', { cx: cx, cy: cy, r: r, fill: '#0EA5E9' }));
      svg.appendChild(s('path', { d: 'M' + cx + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + cx + ' ' + (cy + r) + ' Z', fill: '#1E293B', opacity: 0.82 }));
      svg.appendChild(s('circle', { cx: cx, cy: cy, r: r, fill: 'none', stroke: '#38BDF8', 'stroke-width': 2 }));
      // India pin
      svg.appendChild(s('circle', { cx: ix.toFixed(1), cy: iy.toFixed(1), r: 7, fill: isDay ? '#F59E0B' : '#A78BFA', stroke: '#fff', 'stroke-width': 2 }));
      svg.appendChild(s('text', { x: cx, y: 125, 'text-anchor': 'middle', fill: '#E2E8F0', 'font-size': 11, 'font-weight': 800 }, T('DAY SIDE (Facing Sun)  |  NIGHT SIDE (In Shadow)', 'दिन (सूरज की ओर)  |  रात (छाया में)')));
      viz.appendChild(svg);
      var phase = hr >= 5 && hr < 9 ? T('🌅 Sunrise / Morning in India', '🌅 भारत में सूर्योदय / सुबह')
        : hr >= 9 && hr < 16 ? T('☀️ Bright Day / Noon in India', '☀️ भारत में चमकदार दिन / दोपहर')
        : hr >= 16 && hr < 19 ? T('🌇 Sunset / Evening in India', '🌇 भारत में सूर्यास्त / शाम')
        : T('🌙 Starry Night in India (turned away from Sun)', '🌙 भारत में तारों भरी रात (सूरज से उल्टी दिशा)');
      steps.appendChild(h('div', { class: 'cd-step ans' }, hr + ':00  →  ' + phase));
    }
    draw();
  };

  /* 4. The Water Cycle (Class 3-4) */
  LAB['water-cycle'] = function (box) {
    var heat = 70;
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Sun Heat', 'सूरज की गर्मी'), 10, 100, heat, 10, '%', function (v) { heat = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var rain = heat >= 60;
      var svg = s('svg', { viewBox: '0 0 360 140', class: 'cd-svg', role: 'img', 'aria-label': 'Water cycle' });
      // Sun
      svg.appendChild(s('circle', { cx: 58, cy: 32, r: 14 + heat * 0.08, fill: '#FACC15' }));
      // Sea/river
      svg.appendChild(s('rect', { x: 16, y: 102, width: 170, height: 32, rx: 8, fill: '#0EA5E9' }));
      // Hills
      svg.appendChild(s('polygon', { points: '180,134 250,62 344,134', fill: '#10B981', opacity: 0.75 }));
      // Evaporation arrows
      var nArr = Math.max(1, Math.round(heat / 25));
      for (var i = 0; i < nArr; i++) {
        var ax = 48 + i * 32;
        svg.appendChild(s('line', { x1: ax, y1: 98, x2: ax, y2: 58, stroke: '#38BDF8', 'stroke-width': 2.5, 'stroke-dasharray': '4 3' }));
        svg.appendChild(s('polygon', { points: (ax - 5) + ',62 ' + ax + ',52 ' + (ax + 5) + ',62', fill: '#0284C7' }));
      }
      // Clouds
      var cOp = (0.35 + heat * 0.0065).toFixed(2);
      svg.appendChild(s('ellipse', { cx: 220, cy: 32, rx: 46, ry: 18, fill: rain ? '#64748B' : '#CBD5E1', opacity: cOp }));
      svg.appendChild(s('ellipse', { cx: 256, cy: 36, rx: 32, ry: 14, fill: rain ? '#475569' : '#E2E8F0', opacity: cOp }));
      // Raindrops
      if (rain) {
        [206, 224, 242, 260].forEach(function (rx) {
          svg.appendChild(s('line', { x1: rx, y1: 52, x2: rx - 4, y2: 72, stroke: '#2563EB', 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
        });
      }
      svg.appendChild(s('text', { x: 96, y: 122, 'text-anchor': 'middle', fill: '#fff', 'font-size': 11, 'font-weight': 900 }, T('1. Evaporation ↑', '1. वाष्पीकरण ↑')));
      svg.appendChild(s('text', { x: 235, y: 24, 'text-anchor': 'middle', fill: '#fff', 'font-size': 10, 'font-weight': 900 }, T('2. Condensation', '2. संघनन')));
      viz.appendChild(svg);
      steps.appendChild(h('div', { class: 'cd-step ans' }, rain
        ? T('🌧️ Heavy clouds formed → Monsoon Rain falls and flows back into rivers!', '🌧️ घने बादल बने → बारिश होकर पानी फिर नदियों में लौट रहा है!')
        : T('☀️ Gentle warmth → Slow evaporation forming light clouds. Raise Sun Heat above 60% for rain!', '☀️ हल्की धूप → धीमा वाष्पीकरण। बारिश के लिए धूप 60% से ऊपर बढ़ाएँ!')));
    }
    draw();
  };

  /* 5. Food & Balanced Indian Thali (Class 4-6) */
  LAB['balanced-thali'] = function (box) {
    var items = [
      { id: 'roti', ico: '🫓', en: 'Roti / Rice', hi: 'रोटी / चावल', grp: 'carbs', col: '#F59E0B' },
      { id: 'dal', ico: '🥣', en: 'Dal / Paneer', hi: 'दाल / पनीर', grp: 'protein', col: '#EF4444' },
      { id: 'palak', ico: '🥬', en: 'Palak & Fruit', hi: 'पालक व फल', grp: 'vit', col: '#10B981' },
      { id: 'ghee', ico: '🥜', en: 'Ghee / Nuts', hi: 'घी / मूंगफली', grp: 'fat', col: '#8B5CF6' }
    ];
    var on = { roti: true, dal: true, palak: false, ghee: false };
    var row = h('div', { class: 'seg', style: 'margin-bottom:10px' });
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(row); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      row.innerHTML = ''; viz.innerHTML = ''; steps.innerHTML = '';
      items.forEach(function (it) {
        row.appendChild(h('button', { class: 'chip' + (on[it.id] ? ' on' : ''), type: 'button', onclick: function () { on[it.id] = !on[it.id]; draw(); } }, it.ico + ' ' + T(it.en, it.hi)));
      });
      var count = items.filter(function (it) { return on[it.id]; }).length;
      var svg = s('svg', { viewBox: '0 0 360 130', class: 'cd-svg', role: 'img', 'aria-label': 'Balanced Indian Thali' });
      // Steel thali circle
      svg.appendChild(s('circle', { cx: 180, cy: 65, r: 56, fill: '#E2E8F0', stroke: '#94A3B8', 'stroke-width': 4 }));
      svg.appendChild(s('circle', { cx: 180, cy: 65, r: 48, fill: '#F8FAFC' }));
      var pos = { roti: [152, 80], dal: [204, 48], palak: [156, 48], ghee: [208, 82] };
      items.forEach(function (it) {
        if (!on[it.id]) return;
        var p = pos[it.id];
        svg.appendChild(s('circle', { cx: p[0], cy: p[1], r: 18, fill: it.col, opacity: 0.22, stroke: it.col, 'stroke-width': 2 }));
        svg.appendChild(s('text', { x: p[0], y: p[1] + 6, 'text-anchor': 'middle', 'font-size': 18 }, it.ico));
      });
      viz.appendChild(svg);
      var msg = count === 4 ? T('🌟 Perfect Balanced Indian Thali! Energy + Muscles + Immunity + Brain Fuel!', '🌟 एकदम संतुलित भारतीय थाली! ऊर्जा + मांसपेशियाँ + सुरक्षा + दिमाग़ की शक्ति!')
        : T('Selected ' + count + ' of 4 nutrient groups — tap the missing foods above to balance your thali!', '4 में से ' + count + ' पोषक समूह चुने — संतुलित थाली के लिए बाकी भोजन चुनें!');
      steps.appendChild(h('div', { class: 'cd-step' + (count === 4 ? ' ans' : '') }, msg));
    }
    draw();
  };

  /* 6. Magnets, Poles & Attraction (Class 4-6) */
  LAB['magnets-poles'] = function (box) {
    var flip = false;
    var objs = [
      { ico: '🔩', en: 'Iron Nail', hi: 'लोहे की कील', mag: true },
      { ico: '✏️', en: 'Wood Pencil', hi: 'लकड़ी पेंसिल', mag: false },
      { ico: '🥄', en: 'Steel Spoon', hi: 'स्टील चम्मच', mag: true },
      { ico: '🪙', en: 'Copper Coin', hi: 'ताँबे का सिक्का', mag: false }
    ];
    var pick = 0;
    var topRow = h('div', { class: 'seg', style: 'margin-bottom:10px' });
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(topRow); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      topRow.innerHTML = ''; viz.innerHTML = ''; steps.innerHTML = '';
      topRow.appendChild(h('button', { class: 'chip on', type: 'button', onclick: function () { flip = !flip; draw(); } },
        flip ? T('🧲 Poles: N ↔ N (Like — REPEL!)', '🧲 ध्रुव: N ↔ N (समान — प्रतिकर्षण!)') : T('🧲 Poles: S ↔ N (Opposite — ATTRACT!)', '🧲 ध्रुव: S ↔ N (विपरीत — आकर्षण!)')));
      objs.forEach(function (o, i) {
        topRow.appendChild(h('button', { class: 'chip' + (pick === i ? ' on' : ''), type: 'button', onclick: function () { pick = i; draw(); } }, o.ico + ' ' + T(o.en, o.hi)));
      });
      var svg = s('svg', { viewBox: '0 0 360 110', class: 'cd-svg', role: 'img', 'aria-label': 'Bar magnets' });
      var gap = flip ? 46 : 6;
      var x1 = 180 - gap / 2 - 92, x2 = 180 + gap / 2;
      // Magnet 1: N left, S right
      svg.appendChild(s('rect', { x: x1, y: 34, width: 46, height: 36, rx: 4, fill: '#EF4444' }));
      svg.appendChild(s('rect', { x: x1 + 46, y: 34, width: 46, height: 36, rx: 4, fill: '#2563EB' }));
      svg.appendChild(s('text', { x: x1 + 23, y: 57, 'text-anchor': 'middle', fill: '#fff', 'font-size': 14, 'font-weight': 900 }, 'N'));
      svg.appendChild(s('text', { x: x1 + 69, y: 57, 'text-anchor': 'middle', fill: '#fff', 'font-size': 14, 'font-weight': 900 }, 'S'));
      // Magnet 2
      var lCol = flip ? '#2563EB' : '#EF4444', rCol = flip ? '#EF4444' : '#2563EB';
      svg.appendChild(s('rect', { x: x2, y: 34, width: 46, height: 36, rx: 4, fill: lCol }));
      svg.appendChild(s('rect', { x: x2 + 46, y: 34, width: 46, height: 36, rx: 4, fill: rCol }));
      svg.appendChild(s('text', { x: x2 + 23, y: 57, 'text-anchor': 'middle', fill: '#fff', 'font-size': 14, 'font-weight': 900 }, flip ? 'S' : 'N'));
      svg.appendChild(s('text', { x: x2 + 69, y: 57, 'text-anchor': 'middle', fill: '#fff', 'font-size': 14, 'font-weight': 900 }, flip ? 'N' : 'S'));
      svg.appendChild(s('text', { x: 180, y: 96, 'text-anchor': 'middle', fill: flip ? '#DC2626' : '#059669', 'font-size': 12, 'font-weight': 900 },
        flip ? T('⬅ PUSHING APART (S faces S — Repel!) ➡', '⬅ दूर धकेल रहे हैं (S के सामने S — प्रतिकर्षण!) ➡')
             : T('➡ SNAP TOGETHER (S faces N — Attract!) ⬅', '➡ चिपक रहे हैं (S के सामने N — आकर्षण!) ⬅')));
      viz.appendChild(svg);
      var ob = objs[pick];
      steps.appendChild(h('div', { class: 'cd-step ans' }, ob.ico + ' ' + T(ob.en, ob.hi) + ': ' + (ob.mag
        ? T('MAGNETIC — sticks strongly to a magnet!', 'चुंबकीय — चुंबक से कसकर चिपकता है!')
        : T('NON-MAGNETIC — magnet cannot pull it.', 'अचुंबकीय — चुंबक इसे नहीं खींचता।'))));
    }
    draw();
  };

  /* 7. Simple Machines & Levers (Class 5) */
  LAB['simple-machines'] = function (box) {
    var ful = 30; // % from left (load at left, effort at right)
    var load = 60;
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Fulcrum Position (closer to rock = easier!)', 'आलंब की स्थिति (पत्थर के पास = आसान!)'), 20, 70, ful, 5, '%', function (v) { ful = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var fx = 40 + (ful / 100) * 280;
      var loadArm = ful, effArm = 100 - ful;
      var effNeeded = (load * loadArm) / effArm;
      var svg = s('svg', { viewBox: '0 0 360 120', class: 'cd-svg', role: 'img', 'aria-label': 'Lever simulator' });
      // Ground
      svg.appendChild(s('line', { x1: 20, y1: 102, x2: 340, y2: 102, stroke: '#94A3B8', 'stroke-width': 3 }));
      // Fulcrum triangle
      svg.appendChild(s('polygon', { points: (fx - 14) + ',102 ' + fx + ',74 ' + (fx + 14) + ',102', fill: '#F59E0B' }));
      // Lever beam
      svg.appendChild(s('line', { x1: 40, y1: 72, x2: 320, y2: 72, stroke: '#0F172A', 'stroke-width': 6, 'stroke-linecap': 'round' }));
      // Heavy Rock on left
      svg.appendChild(s('circle', { cx: 56, cy: 52, r: 19, fill: '#64748B' }));
      svg.appendChild(s('text', { x: 56, y: 56, 'text-anchor': 'middle', fill: '#fff', 'font-size': 11, 'font-weight': 900 }, load + 'N'));
      // Effort arrow on right
      svg.appendChild(s('line', { x1: 308, y1: 34, x2: 308, y2: 64, stroke: '#10B981', 'stroke-width': 4 }));
      svg.appendChild(s('polygon', { points: '300,58 308,70 316,58', fill: '#10B981' }));
      svg.appendChild(s('text', { x: 308, y: 26, 'text-anchor': 'middle', fill: '#059669', 'font-size': 12, 'font-weight': 900 }, effNeeded.toFixed(0) + 'N'));
      viz.appendChild(svg);
      steps.appendChild(h('div', { class: 'cd-step ans' }, T('Push needed to lift 60 N rock: ', '60 N पत्थर उठाने का बल: ') + effNeeded.toFixed(1) + ' N  (' + T('Advantage: ', 'यांत्रिक लाभ: ') + (effArm / loadArm).toFixed(1) + '×)'));
    }
    draw();
  };

  /* 8. Solar System Explorer (Class 5-6) */
  LAB['solar-system'] = function (box) {
    var planets = [
      { n: 'Mercury', hi: 'बुध', col: '#94A3B8', r: 7, fact: { en: 'Smallest & fastest planet — 1 year is just 88 Earth days!', hi: 'सबसे छोटा और तेज़ ग्रह — 1 साल सिर्फ़ 88 दिन का!' } },
      { n: 'Venus', hi: 'शुक्र', col: '#F59E0B', r: 10, fact: { en: 'Hottest planet (~465°C) due to thick CO₂ clouds!', hi: 'घने CO₂ बादलों के कारण सबसे गर्म ग्रह (~465°C)!' } },
      { n: 'Earth', hi: 'पृथ्वी', col: '#0EA5E9', r: 11, fact: { en: 'Our blue home — liquid water, oxygen & 1 Moon!', hi: 'हमारा नीला घर — तरल पानी, ऑक्सीजन और 1 चाँद!' } },
      { n: 'Mars', hi: 'मंगल', col: '#EF4444', r: 9, fact: { en: 'The Red Planet! ISRO Mangalyaan orbited Mars in 2014.', hi: 'लाल ग्रह! ISRO का मंगलयान 2014 में यहाँ पहुँचा।' } },
      { n: 'Jupiter', hi: 'बृहस्पति', col: '#D97706', r: 18, fact: { en: 'Giant of the Solar System — over 1,300 Earths fit inside!', hi: 'सौरमंडल का सबसे बड़ा ग्रह — 1,300 से अधिक पृथ्वी समा सकती हैं!' } },
      { n: 'Saturn', hi: 'शनि', col: '#EAB308', r: 15, ring: true, fact: { en: 'Famous for its bright icy rings — lighter than water!', hi: 'चमकदार बर्फीले छल्लों के लिए प्रसिद्ध!' } },
      { n: 'Uranus', hi: 'अरुण', col: '#38BDF8', r: 12, fact: { en: 'Ice giant that rolls sideways on its tilted axis!', hi: 'बर्फीला ग्रह जो झुकी धुरी पर लुढ़कता है!' } },
      { n: 'Neptune', hi: 'वरुण', col: '#2563EB', r: 12, fact: { en: 'Farthest windy blue ice giant — 1 year = 165 Earth years!', hi: 'सबसे दूर का नीला बर्फीला ग्रह — 1 साल = 165 पृथ्वी वर्ष!' } }
    ];
    var pick = 2;
    var row = h('div', { class: 'seg', style: 'margin-bottom:10px' });
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(row); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      row.innerHTML = ''; viz.innerHTML = ''; steps.innerHTML = '';
      planets.forEach(function (p, i) {
        row.appendChild(h('button', { class: 'chip' + (pick === i ? ' on' : ''), type: 'button', onclick: function () { pick = i; draw(); } }, T(p.n, p.hi)));
      });
      var svg = s('svg', { viewBox: '0 0 360 120', class: 'cd-svg', role: 'img', 'aria-label': 'Solar System' });
      svg.appendChild(s('rect', { x: 0, y: 0, width: 360, height: 120, rx: 14, fill: '#090D16' }));
      // Sun edge on left
      svg.appendChild(s('circle', { cx: 10, cy: 60, r: 34, fill: '#FACC15' }));
      var xs = [64, 94, 126, 158, 198, 246, 290, 330];
      planets.forEach(function (p, i) {
        var cx = xs[i], cy = 60;
        if (pick === i) svg.appendChild(s('circle', { cx: cx, cy: cy, r: p.r + 6, fill: 'none', stroke: '#38BDF8', 'stroke-width': 2 }));
        if (p.ring) svg.appendChild(s('ellipse', { cx: cx, cy: cy, rx: p.r + 9, ry: 5, fill: 'none', stroke: '#FDE047', 'stroke-width': 2.5 }));
        svg.appendChild(s('circle', { cx: cx, cy: cy, r: p.r, fill: p.col }));
      });
      var sel = planets[pick];
      svg.appendChild(s('text', { x: 180, y: 108, 'text-anchor': 'middle', fill: '#E2E8F0', 'font-size': 12, 'font-weight': 900 }, '#' + (pick + 1) + '  ' + T(sel.n, sel.hi)));
      viz.appendChild(svg);
      steps.appendChild(h('div', { class: 'cd-step ans' }, '🪐 ' + T(sel.n, sel.hi) + ': ' + L(sel.fact)));
    }
    draw();
  };

  /* 9. States of Matter & Temperature (Class 6-9) */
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

  /* 10. Light & Laws of Reflection — Realistic Silvered Mirror, Semicircular Protractor & Laser Torch */
  LAB['light-reflection'] = function (box) {
    var ang = 40;
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Incident Angle (∠i)', 'आपतन कोण (∠i)'), 10, 75, ang, 5, '°', function (v) { ang = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var rad = ang * Math.PI / 180, len = 112, cx = 190, cy = 136;
      var x1 = cx - Math.sin(rad) * len, y1 = cy - Math.cos(rad) * len;
      var x2 = cx + Math.sin(rad) * len, y2 = cy - Math.cos(rad) * len;
      var svg = s('svg', { viewBox: '0 0 380 166', class: 'cd-svg', role: 'img', 'aria-label': 'Reflection ' + ang + ' deg' });
      // Semicircular Protractor
      svg.appendChild(s('path', { d: 'M98 ' + cy + ' A92 92 0 0 1 282 ' + cy + ' Z', fill: 'rgba(14,165,233,0.07)', stroke: '#94A3B8', 'stroke-width': 1.5 }));
      for (var d = 15; d <= 75; d += 15) {
        var dr = d * Math.PI / 180;
        svg.appendChild(s('line', { x1: (cx - Math.sin(dr) * 84).toFixed(1), y1: (cy - Math.cos(dr) * 84).toFixed(1), x2: (cx - Math.sin(dr) * 92).toFixed(1), y2: (cy - Math.cos(dr) * 92).toFixed(1), stroke: '#94A3B8', 'stroke-width': 1.5 }));
        svg.appendChild(s('line', { x1: (cx + Math.sin(dr) * 84).toFixed(1), y1: (cy - Math.cos(dr) * 84).toFixed(1), x2: (cx + Math.sin(dr) * 92).toFixed(1), y2: (cy - Math.cos(dr) * 92).toFixed(1), stroke: '#94A3B8', 'stroke-width': 1.5 }));
      }
      // Silvered mirror + hatched backing
      svg.appendChild(s('rect', { x: 40, y: cy, width: 300, height: 8, fill: '#CBD5E1', stroke: '#475569', 'stroke-width': 1.5 }));
      for (var hx = 48; hx <= 332; hx += 14) {
        svg.appendChild(s('line', { x1: hx, y1: cy + 8, x2: hx - 8, y2: cy + 18, stroke: '#64748B', 'stroke-width': 1.5 }));
      }
      // Normal line
      svg.appendChild(s('line', { x1: cx, y1: 18, x2: cx, y2: cy, stroke: 'currentColor', 'stroke-width': 2, 'stroke-dasharray': '5 4', opacity: 0.55 }));
      // Incident & reflected laser beams + torch head
      svg.appendChild(s('line', { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: cx, y2: cy, stroke: '#F59E0B', 'stroke-width': 4, 'stroke-linecap': 'round' }));
      svg.appendChild(s('circle', { cx: x1.toFixed(1), cy: y1.toFixed(1), r: 8, fill: '#334155', stroke: '#F59E0B', 'stroke-width': 2.5 }));
      svg.appendChild(s('line', { x1: cx, y1: cy, x2: x2.toFixed(1), y2: y2.toFixed(1), stroke: '#0EA5E9', 'stroke-width': 4, 'stroke-linecap': 'round' }));
      svg.appendChild(s('circle', { cx: cx, cy: cy, r: 4.5, fill: '#FACC15' }));
      svg.appendChild(s('text', { x: cx - 44, y: cy - 42, fill: '#D97706', 'font-size': 12, 'font-weight': 900 }, '∠i=' + ang + '°'));
      svg.appendChild(s('text', { x: cx + 10, y: cy - 42, fill: '#0284C7', 'font-size': 12, 'font-weight': 900 }, '∠r=' + ang + '°'));
      svg.appendChild(s('text', { x: cx + 6, y: 24, fill: 'currentColor', 'font-size': 10, 'font-weight': 800, opacity: 0.75 }, T('Normal (90°)', 'अभिलंब (90°)')));
      viz.appendChild(svg);
      steps.appendChild(h('div', { class: 'cd-step' }, T('Angle with mirror surface = 90° − ' + ang + '° = ' + (90 - ang) + '°', 'दर्पण की सतह से कोण = 90° − ' + ang + '° = ' + (90 - ang) + '°')));
      steps.appendChild(h('div', { class: 'cd-step ans' }, '∠i = ' + ang + '°   =   ∠r = ' + ang + '°   (' + T('Total bend = ', 'कुल कोण = ') + (2 * ang) + '°)'));
    }
    draw();
  };

  /* 11. Electric Circuits & Ohm's Law — Realistic Battery, Filament Bulb, Hinged Knife Switch & Live Analog Ammeter Dial */
  LAB['electric-circuits'] = function (box) {
    var st = { v: 12, r: 4, on: true };
    var swBtn = h('button', { class: 'chip on', type: 'button', style: 'margin-bottom:10px', onclick: function () {
      st.on = !st.on; swBtn.classList.toggle('on', st.on);
      swBtn.textContent = st.on ? T('🔌 Switch: CLOSED (ON)', '🔌 स्विच: बंद (चालू)') : T('🔌 Switch: OPEN (OFF)', '🔌 स्विच: खुला (बंद)');
      draw();
    } }, T('🔌 Switch: CLOSED (ON)', '🔌 स्विच: बंद (चालू)'));
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Battery Voltage (V)', 'बैटरी वोल्टेज (V)'), 3, 24, st.v, 3, 'V', function (v) { st.v = v; draw(); }));
    ctrls.appendChild(slider(T('Bulb Resistance (R)', 'प्रतिरोध (R)'), 2, 12, st.r, 1, 'Ω', function (v) { st.r = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(swBtn); box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var cur = st.on ? (st.v / st.r) : 0;
      var glow = Math.min(1, cur / 4);
      var svg = s('svg', { viewBox: '0 0 380 156', class: 'cd-svg', role: 'img', 'aria-label': 'Interactive electric circuit with ammeter' });
      // Copper loop wire
      svg.appendChild(s('rect', { x: 64, y: 34, width: 252, height: 90, rx: 14, fill: 'none', stroke: st.on ? '#D97706' : '#94A3B8', 'stroke-width': 4 }));
      // Electron flow beads when closed
      if (st.on) {
        [[115,34],[265,34],[115,124],[265,124]].forEach(function (e) {
          svg.appendChild(s('circle', { cx: e[0], cy: e[1], r: 4, fill: '#38BDF8', stroke: '#0284C7', 'stroke-width': 1 }));
        });
      }
      // Realistic Battery Cell on left
      svg.appendChild(s('rect', { x: 46, y: 54, width: 36, height: 48, rx: 6, fill: '#1E293B', stroke: '#0F172A', 'stroke-width': 2 }));
      svg.appendChild(s('rect', { x: 56, y: 48, width: 16, height: 6, rx: 2, fill: '#F59E0B' }));
      svg.appendChild(s('text', { x: 64, y: 74, 'text-anchor': 'middle', fill: '#FACC15', 'font-size': 11, 'font-weight': 900 }, '+' + st.v + 'V'));
      svg.appendChild(s('text', { x: 64, y: 94, 'text-anchor': 'middle', fill: '#94A3B8', 'font-size': 10, 'font-weight': 900 }, '−'));
      // Analog Ammeter Gauge at top center
      svg.appendChild(s('circle', { cx: 190, cy: 34, r: 24, fill: '#F8FAFC', stroke: '#0D9488', 'stroke-width': 3 }));
      var needleAng = (-140 + Math.min(1, cur / 6) * 100) * Math.PI / 180;
      svg.appendChild(s('line', { x1: 190, y1: 42, x2: (190 + Math.cos(needleAng) * 16).toFixed(1), y2: (42 + Math.sin(needleAng) * 16).toFixed(1), stroke: '#EF4444', 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
      svg.appendChild(s('text', { x: 190, y: 53, 'text-anchor': 'middle', fill: '#0F172A', 'font-size': 8.5, 'font-weight': 900 }, cur.toFixed(1) + 'A'));
      // Realistic Glass Bulb + Filament on right
      if (st.on) svg.appendChild(s('circle', { cx: 316, cy: 76, r: 24 + glow * 16, fill: '#FACC15', opacity: (0.2 + glow * 0.5).toFixed(2) }));
      svg.appendChild(s('circle', { cx: 316, cy: 74, r: 20, fill: st.on ? '#FEF08A' : '#E2E8F0', stroke: '#D97706', 'stroke-width': 2 }));
      svg.appendChild(s('path', { d: 'M309 84 L312 72 L316 78 L320 72 L323 84', fill: 'none', stroke: st.on ? '#EA580C' : '#64748B', 'stroke-width': 2 }));
      svg.appendChild(s('rect', { x: 306, y: 92, width: 20, height: 10, rx: 3, fill: '#64748B' }));
      svg.appendChild(s('text', { x: 316, y: 118, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': 10, 'font-weight': 900 }, st.r + 'Ω'));
      // Hinged Knife Switch at bottom
      svg.appendChild(s('rect', { x: 164, y: 116, width: 52, height: 16, fill: 'var(--bg, #fff)' }));
      svg.appendChild(s('circle', { cx: 168, cy: 124, r: 4, fill: '#334155' }));
      svg.appendChild(s('circle', { cx: 212, cy: 124, r: 4, fill: '#334155' }));
      svg.appendChild(s('line', { x1: 168, y1: 124, x2: st.on ? 212 : 206, y2: st.on ? 124 : 104, stroke: st.on ? '#10B981' : '#EF4444', 'stroke-width': 4, 'stroke-linecap': 'round' }));
      viz.appendChild(svg);
      steps.appendChild(h('div', { class: 'cd-step' }, st.on ? ('I = V / R = ' + st.v + 'V / ' + st.r + 'Ω') : T('Switch is OPEN — air gap breaks the circuit!', 'स्विच खुला है — हवा का अंतराल धारा रोक देता है!')));
      steps.appendChild(h('div', { class: 'cd-step ans' }, T('Ammeter Reading I = ', 'एमीटर पाठ्यांक I = ') + cur.toFixed(2) + ' A   ·   ' + T('Bulb Power P = ', 'बल्ब शक्ति P = ') + (st.v * cur).toFixed(1) + ' W'));
    }
    draw();
  };

  /* 12. Photosynthesis */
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
      svg.appendChild(s('circle', { cx: 64, cy: 34, r: 14 + st.sun * 0.1, fill: '#FACC15', opacity: (0.25 + st.sun * 0.0075).toFixed(2) }));
      svg.appendChild(s('ellipse', { cx: 180, cy: 68, rx: 68, ry: 28, fill: rate > 15 ? '#10B981' : '#94A3B8' }));
      svg.appendChild(s('line', { x1: 112, y1: 68, x2: 248, y2: 68, stroke: '#065F46', 'stroke-width': 2.5 }));
      var nBub = Math.round(rate / 18);
      for (var i = 0; i < nBub; i++) {
        svg.appendChild(s('circle', { cx: 266 + (i % 3) * 24, cy: 86 - i * 13, r: 7, fill: '#38BDF8', opacity: 0.85 }));
        svg.appendChild(s('text', { x: 266 + (i % 3) * 24, y: 89 - i * 13, 'text-anchor': 'middle', fill: '#fff', 'font-size': 7, 'font-weight': 900 }, 'O₂'));
      }
      svg.appendChild(s('text', { x: 180, y: 112, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': 11, 'font-weight': 800 }, '6CO₂ + 6H₂O  +  ☀️  →  C₆H₁₂O₆ + 6O₂'));
      viz.appendChild(svg);
      steps.appendChild(h('div', { class: 'cd-step ans' }, T('Oxygen & Glucose Output: ', 'ऑक्सीजन और ग्लूकोज़ उत्पादन: ') + rate + '%'));
    }
    draw();
  };

  /* 13. Acids, Bases & pH Scale — Realistic Glass Lab Beaker, Dipped Litmus Strip & Indian Kitchen Samples */
  LAB['acids-bases-ph'] = function (box) {
    var ph = 7;
    var samples = [
      { n: '🍋 Nimbu', p: 2 }, { n: '🥣 Curd', p: 4 }, { n: '🥛 Milk', p: 6 },
      { n: '💧 Water', p: 7 }, { n: '🧁 Baking Soda', p: 9 }, { n: '🧼 Soap', p: 12 }
    ];
    var sRow = h('div', { class: 'seg', style: 'margin-bottom:8px' });
    var ctrls = h('div', { class: 'cd-ctrls' });
    var pSlider = slider(T('pH Value', 'pH मान'), 1, 14, ph, 1, '', function (v) { ph = v; draw(); });
    ctrls.appendChild(pSlider);
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(sRow); box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      sRow.innerHTML = ''; viz.innerHTML = ''; steps.innerHTML = '';
      samples.forEach(function (sp) {
        sRow.appendChild(h('button', { class: 'chip' + (ph === sp.p ? ' on' : ''), type: 'button', onclick: function () {
          ph = sp.p;
          var inp = pSlider.querySelector('input'), valEl = pSlider.querySelector('.cd-val');
          if (inp) inp.value = String(ph); if (valEl) valEl.textContent = String(ph);
          draw();
        } }, sp.n));
      });
      var cols = ['#DC2626','#EF4444','#F97316','#FB923C','#FACC15','#A3E635','#22C55E','#14B8A6','#0EA5E9','#3B82F6','#6366F1','#8B5CF6','#7C3AED','#6D28D9'];
      var col = cols[ph - 1];
      var svg = s('svg', { viewBox: '0 0 380 154', class: 'cd-svg', role: 'img', 'aria-label': 'pH beaker ' + ph });
      // Glass Lab Beaker on left
      svg.appendChild(s('rect', { x: 36, y: 66, width: 78, height: 64, rx: 6, fill: col, opacity: 0.72 }));
      svg.appendChild(s('path', { d: 'M32 32 L32 126 Q32 134 40 134 L110 134 Q118 134 118 126 L118 32', fill: 'none', stroke: '#475569', 'stroke-width': 3.5 }));
      // Dipped Litmus Paper Strip
      svg.appendChild(s('rect', { x: 68, y: 18, width: 14, height: 52, rx: 2, fill: '#F8FAFC', stroke: '#94A3B8', 'stroke-width': 1.2 }));
      svg.appendChild(s('rect', { x: 68, y: 66, width: 14, height: 34, rx: 2, fill: ph < 7 ? '#DC2626' : ph > 7 ? '#2563EB' : '#A855F7' }));
      svg.appendChild(s('text', { x: 75, y: 148, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': 10, 'font-weight': 900 }, T('Litmus + Beaker', 'लिटमस + बीकर')));
      // 1-14 pH bar on right
      for (var i = 0; i < 14; i++) {
        svg.appendChild(s('rect', { x: 142 + i * 16, y: 40, width: 14, height: 32, rx: 3, fill: cols[i], stroke: (i + 1 === ph) ? '#0F172A' : 'none', 'stroke-width': 2.5 }));
        svg.appendChild(s('text', { x: 149 + i * 16, y: 60, 'text-anchor': 'middle', fill: '#fff', 'font-size': 8.5, 'font-weight': 900 }, String(i + 1)));
      }
      var mx = 149 + (ph - 1) * 16;
      svg.appendChild(s('polygon', { points: mx + ',76 ' + (mx - 6) + ',88 ' + (mx + 6) + ',88', fill: col }));
      svg.appendChild(s('text', { x: 254, y: 112, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': 13, 'font-weight': 900 }, 'pH ' + ph + '  ·  ' + (ph < 7 ? T('ACID', 'अम्ल') : ph === 7 ? T('NEUTRAL', 'उदासीन') : T('BASE', 'क्षारक'))));
      viz.appendChild(svg);
      var lit = ph < 7 ? T('ACIDIC — Blue litmus dips RED! (Rich in H⁺ ions)', 'अम्लीय — नीला लिटमस लाल हो जाता है! (H⁺ आयन)')
        : ph === 7 ? T('NEUTRAL — Pure water, balanced H⁺ & OH⁻ ions', 'उदासीन — शुद्ध पानी, संतुलित H⁺ और OH⁻ आयन')
        : T('BASIC (Alkaline) — Red litmus dips BLUE! (Rich in OH⁻ ions)', 'क्षारीय — लाल लिटमस नीला हो जाता है! (OH⁻ आयन)');
      steps.appendChild(h('div', { class: 'cd-step ans' }, lit));
    }
    draw();
  };

  /* 14. Force, Friction & Motion — Switchable Real Surfaces (Ice, Wood, Rough Road) + Wheeled Trolley + Speedometer */
  LAB['force-motion'] = function (box) {
    var st = { push: 30, fric: 10, mass: 5, surf: 'wood' };
    var surfs = [
      { id: 'ice', ico: '🧊', en: 'Ice (Low Friction)', hi: 'बर्फ़ (कम घर्षण)', f: 2, col: '#BAE6FD' },
      { id: 'wood', ico: '🪵', en: 'Wood Floor', hi: 'लकड़ी फ़र्श', f: 10, col: '#FDE68A' },
      { id: 'road', ico: '🛣️', en: 'Rough Road', hi: 'खुरदरी सड़क', f: 22, col: '#CBD5E1' }
    ];
    var sRow = h('div', { class: 'seg', style: 'margin-bottom:8px' });
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Push Force', 'धक्का बल'), 0, 50, st.push, 5, 'N', function (v) { st.push = v; draw(); }));
    ctrls.appendChild(slider(T('Trolley Mass (m)', 'द्रव्यमान (m)'), 1, 10, st.mass, 1, 'kg', function (v) { st.mass = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(sRow); box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      sRow.innerHTML = ''; viz.innerHTML = ''; steps.innerHTML = '';
      surfs.forEach(function (sf) {
        sRow.appendChild(h('button', { class: 'chip' + (st.surf === sf.id ? ' on' : ''), type: 'button', onclick: function () { st.surf = sf.id; st.fric = sf.f; draw(); } }, sf.ico + ' ' + T(sf.en, sf.hi)));
      });
      var curS = surfs.filter(function (x) { return x.id === st.surf; })[0];
      var net = Math.max(0, st.push - st.fric), acc = net / st.mass;
      var svg = s('svg', { viewBox: '0 0 380 132', class: 'cd-svg', role: 'img', 'aria-label': 'Force and motion lab' });
      // Surface ground strip
      svg.appendChild(s('rect', { x: 14, y: 98, width: 352, height: 18, rx: 6, fill: curS.col, stroke: '#64748B', 'stroke-width': 1.5 }));
      // Wheeled Lab Trolley
      svg.appendChild(s('rect', { x: 148, y: 42, width: 76, height: 46, rx: 10, fill: '#0D9488', stroke: '#0F766E', 'stroke-width': 2 }));
      svg.appendChild(s('circle', { cx: 164, cy: 92, r: 8, fill: '#334155', stroke: '#94A3B8', 'stroke-width': 2 }));
      svg.appendChild(s('circle', { cx: 208, cy: 92, r: 8, fill: '#334155', stroke: '#94A3B8', 'stroke-width': 2 }));
      svg.appendChild(s('text', { x: 186, y: 70, 'text-anchor': 'middle', fill: '#fff', 'font-size': 13, 'font-weight': 900 }, st.mass + ' kg'));
      if (st.push > 0) {
        var pw = 24 + st.push * 1.4;
        svg.appendChild(s('line', { x1: 228, y1: 66, x2: 228 + pw, y2: 66, stroke: '#10B981', 'stroke-width': 4.5 }));
        svg.appendChild(s('polygon', { points: (224 + pw) + ',58 ' + (236 + pw) + ',66 ' + (224 + pw) + ',74', fill: '#10B981' }));
        svg.appendChild(s('text', { x: 234, y: 52, fill: '#059669', 'font-size': 11, 'font-weight': 900 }, 'Push ' + st.push + 'N'));
      }
      if (st.fric > 0) {
        var fw = 20 + st.fric * 1.6;
        svg.appendChild(s('line', { x1: 144, y1: 66, x2: 144 - fw, y2: 66, stroke: '#EF4444', 'stroke-width': 4.5 }));
        svg.appendChild(s('polygon', { points: (148 - fw) + ',58 ' + (136 - fw) + ',66 ' + (148 - fw) + ',74', fill: '#EF4444' }));
        svg.appendChild(s('text', { x: 40, y: 52, fill: '#DC2626', 'font-size': 11, 'font-weight': 900 }, 'Friction ' + st.fric + 'N'));
      }
      svg.appendChild(s('text', { x: 190, y: 111, 'text-anchor': 'middle', fill: '#334155', 'font-size': 10, 'font-weight': 800 }, curS.ico + ' ' + T(curS.en, curS.hi)));
      viz.appendChild(svg);
      steps.appendChild(h('div', { class: 'cd-step' }, 'F_net = ' + st.push + 'N − ' + st.fric + 'N = ' + net + ' N'));
      steps.appendChild(h('div', { class: 'cd-step ans' }, net > 0
        ? T('Trolley accelerates!  a = F/m = ', 'ट्रॉली त्वरित होती है!  a = F/m = ') + acc.toFixed(2) + ' m/s²'
        : T('Friction holds Trolley still (0 m/s²) — push harder or switch to Ice!', 'घर्षण ने ट्रॉली को रोक दिया (0 m/s²) — अधिक धक्का दें या बर्फ़ चुनें!')));
    }
    draw();
  };

  /* 15. Human Digestive System — Realistic Clickable Anatomical Organ Diagram */
  LAB['human-digestion'] = function (box) {
    var organs = [
      { id: 'mouth', ico: '👄', en: 'Mouth (Saliva)', hi: 'मुँह (लार)', desc: { en: 'Teeth chew roti; salivary amylase begins breaking starch into simple sugars.', hi: 'दाँत रोटी चबाते हैं; लार (एमाइलेज़) स्टार्च को शर्करा में तोड़ती है।' } },
      { id: 'stomach', ico: '🫃', en: 'Stomach (HCl & Pepsin)', hi: 'आमाशय (HCl व पेप्सिन)', desc: { en: 'J-shaped muscular bag! Acid kills germs and Pepsin breaks proteins into smaller pieces.', hi: 'J-आकार की थैली! अम्ल कीटाणु मारता है और पेप्सिन प्रोटीन तोड़ता है।' } },
      { id: 'small', ico: '🌀', en: 'Small Intestine (Villi)', hi: 'छोटी आँत (विलाई)', desc: { en: '~6m coiled tube! Completes digestion and absorbs almost all nutrients into blood.', hi: 'लगभग 6m लंबी! पाचन पूरा कर पोषक तत्व रक्त में अवशोषित करती है।' } },
      { id: 'large', ico: '💧', en: 'Large Intestine', hi: 'बड़ी आँत', desc: { en: 'Frames the abdomen and reclaims remaining water and salts before waste exits.', hi: 'बचे हुए पानी और लवणों को वापस सोख लेती है।' } }
    ];
    var pick = 1;
    var row = h('div', { class: 'seg', style: 'margin-bottom:10px' });
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(row); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      row.innerHTML = ''; viz.innerHTML = ''; steps.innerHTML = '';
      organs.forEach(function (o, i) {
        row.appendChild(h('button', { class: 'chip' + (pick === i ? ' on' : ''), type: 'button', onclick: function () { pick = i; draw(); } }, o.ico + ' ' + T(o.en, o.hi)));
      });
      var svg = s('svg', { viewBox: '0 0 380 185', class: 'cd-svg', role: 'img', 'aria-label': 'Interactive human digestive anatomy' });
      // Torso outline
      svg.appendChild(s('path', { d: 'M146 14 Q190 4 234 14 L256 64 L250 176 L130 176 L124 64 Z', fill: 'rgba(148,163,184,0.12)', stroke: '#94A3B8', 'stroke-width': 2 }));
      // Mouth + Oesophagus (clickable 0)
      var mG = s('g', { style: 'cursor:pointer' }); mG.addEventListener('click', function () { pick = 0; draw(); });
      mG.appendChild(s('ellipse', { cx: 190, cy: 26, rx: 14, ry: 8, fill: pick === 0 ? '#10B981' : '#F472B6', stroke: '#BE185D', 'stroke-width': 2 }));
      mG.appendChild(s('line', { x1: 190, y1: 34, x2: 190, y2: 68, stroke: pick === 0 ? '#10B981' : '#FB7185', 'stroke-width': 8, 'stroke-linecap': 'round' }));
      svg.appendChild(mG);
      // Liver silhouette (accent)
      svg.appendChild(s('path', { d: 'M152 68 Q170 60 186 72 Q170 86 150 82 Z', fill: '#B45309', opacity: 0.55 }));
      // J-shaped Stomach (clickable 1)
      var sG = s('g', { style: 'cursor:pointer' }); sG.addEventListener('click', function () { pick = 1; draw(); });
      sG.appendChild(s('path', { d: 'M190 66 Q224 64 224 90 Q222 112 192 106 Q180 100 186 86 Z', fill: pick === 1 ? '#10B981' : '#F59E0B', stroke: pick === 1 ? '#047857' : '#D97706', 'stroke-width': 2.5 }));
      svg.appendChild(sG);
      // Large Intestine outer frame (clickable 3)
      var lG = s('g', { style: 'cursor:pointer' }); lG.addEventListener('click', function () { pick = 3; draw(); });
      lG.appendChild(s('rect', { x: 148, y: 112, width: 84, height: 52, rx: 14, fill: 'none', stroke: pick === 3 ? '#10B981' : '#0EA5E9', 'stroke-width': 10 }));
      svg.appendChild(lG);
      // Coiled Small Intestine inside (clickable 2)
      var smG = s('g', { style: 'cursor:pointer' }); smG.addEventListener('click', function () { pick = 2; draw(); });
      smG.appendChild(s('path', { d: 'M162 124 Q190 118 218 126 Q190 134 162 138 Q190 146 218 150 Q190 158 168 154', fill: 'none', stroke: pick === 2 ? '#10B981' : '#EC4899', 'stroke-width': 7, 'stroke-linecap': 'round' }));
      svg.appendChild(smG);
      // Callout labels
      svg.appendChild(s('text', { x: 266, y: 30, fill: 'currentColor', 'font-size': 10.5, 'font-weight': 800 }, '← ' + T('Mouth', 'मुँह')));
      svg.appendChild(s('text', { x: 266, y: 92, fill: 'currentColor', 'font-size': 10.5, 'font-weight': 800 }, '← ' + T('Stomach', 'आमाशय')));
      svg.appendChild(s('text', { x: 266, y: 142, fill: 'currentColor', 'font-size': 10.5, 'font-weight': 800 }, '← ' + T('Intestines', 'आँतें')));
      svg.appendChild(s('text', { x: 14, y: 24, fill: 'currentColor', 'font-size': 10.5, 'font-weight': 900 }, T('👆 Tap any organ!', '👆 किसी भी अंग पर टैप करें!')));
      viz.appendChild(svg);
      var sel = organs[pick];
      steps.appendChild(h('div', { class: 'cd-step ans' }, sel.ico + ' ' + T(sel.en, sel.hi) + ': ' + L(sel.desc)));
    }
    draw();
  };

  /* 16. Atoms, Shells & Valency — Expanded Z=1 (H) to Z=18 (Ar) with 3 Shells (K, L, M) & Proton/Neutron Nucleus */
  LAB['atoms-molecules'] = function (box) {
    var els = [
      null,
      ['H','Hydrogen','हाइड्रोजन',0], ['He','Helium','हीलियम',2], ['Li','Lithium','लिथियम',4], ['Be','Beryllium','बेरिलियम',5], ['B','Boron','बोरॉन',6],
      ['C','Carbon','कार्बन',6], ['N','Nitrogen','नाइट्रोजन',7], ['O','Oxygen','ऑक्सीजन',8], ['F','Fluorine','फ़्लोरीन',10], ['Ne','Neon','नियॉन',10],
      ['Na','Sodium','सोडियम',12], ['Mg','Magnesium','मैग्नीशियम',12], ['Al','Aluminium','एल्युमिनियम',14], ['Si','Silicon','सिलिकॉन',14], ['P','Phosphorus','फ़ॉस्फ़ोरस',16],
      ['S','Sulfur','गंधक',16], ['Cl','Chlorine','क्लोरीन',18], ['Ar','Argon','आर्गन',22]
    ];
    var z = 6;
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Atomic Number (Z = 1 to 18)', 'परमाणु संख्या (Z = 1 से 18)'), 1, 18, z, 1, '', function (v) { z = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var k = Math.min(2, z), l = Math.min(8, Math.max(0, z - 2)), m = Math.max(0, z - 10);
      var outer = m > 0 ? m : (l > 0 ? l : k);
      var val = z <= 2 ? (2 - z) : (outer <= 4 ? outer : 8 - outer);
      var info = els[z];
      var svg = s('svg', { viewBox: '0 0 380 166', class: 'cd-svg', role: 'img', 'aria-label': info[1] + ' Bohr model' });
      var cx = 190, cy = 83;
      svg.appendChild(s('circle', { cx: cx, cy: cy, r: 30, fill: 'none', stroke: '#94A3B8', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }));
      if (l > 0) svg.appendChild(s('circle', { cx: cx, cy: cy, r: 52, fill: 'none', stroke: '#94A3B8', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }));
      if (m > 0) svg.appendChild(s('circle', { cx: cx, cy: cy, r: 74, fill: 'none', stroke: '#94A3B8', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }));
      svg.appendChild(s('circle', { cx: cx, cy: cy, r: 19, fill: '#0D9488', stroke: '#5EEAD4', 'stroke-width': 2 }));
      svg.appendChild(s('text', { x: cx, y: cy + 5, 'text-anchor': 'middle', fill: '#fff', 'font-size': 13, 'font-weight': 900 }, info[0]));
      function ring(cnt, rad, col) {
        for (var i = 0; i < cnt; i++) {
          var a = -Math.PI / 2 + i * (2 * Math.PI / cnt);
          svg.appendChild(s('circle', { cx: (cx + Math.cos(a) * rad).toFixed(1), cy: (cy + Math.sin(a) * rad).toFixed(1), r: 5, fill: col, stroke: '#fff', 'stroke-width': 1 }));
        }
      }
      ring(k, 30, '#F59E0B'); ring(l, 52, '#0EA5E9'); ring(m, 74, '#10B981');
      svg.appendChild(s('text', { x: 16, y: 24, fill: 'currentColor', 'font-size': 10.5, 'font-weight': 800 }, 'p⁺ = ' + z + '   n⁰ = ' + info[3]));
      svg.appendChild(s('text', { x: 16, y: 40, fill: 'currentColor', 'font-size': 10.5, 'font-weight': 800 }, 'e⁻ = ' + z));
      viz.appendChild(svg);
      var cfg = m > 0 ? (k + ', ' + l + ', ' + m) : (l > 0 ? (k + ', ' + l) : String(k));
      steps.appendChild(h('div', { class: 'cd-step' }, info[0] + ' (' + T(info[1], info[2]) + ')  ·  ' + T('Shells (K, L, M): ', 'कोश (K, L, M): ') + cfg));
      steps.appendChild(h('div', { class: 'cd-step ans' }, T('Valency = ', 'संयोजकता = ') + val + (val === 0 ? T('  (Stable Noble Gas!)', '  (स्थायी अक्रिय गैस!)') : '')));
    }
    draw();
  };

  /* ===================== HELPER: CLASS PICKER STRIP ===================== */
  function classStrip(activeCls) {
    var grid = h('div', { class: 'sci-cls-strip', role: 'navigation', 'aria-label': T('Science Classes 1 to 10', 'विज्ञान कक्षा 1 से 10') });
    for (var c = 1; c <= 10; c++) {
      grid.appendChild(h('a', {
        class: 'sci-cls-pill' + (activeCls === c ? ' on' : ''),
        href: '/science/class' + c
      }, T('Class ' + c, 'कक्षा ' + c)));
    }
    return grid;
  }

  /* ===================== 1. SCIENCE HOME (/science/) =====================
     Same two-step picker as Maths (2026-12-06): "Choose your stage" -> "Which class are you in?" -> class page.
     All labs stay one tap away in a closed list at the bottom, so young kids see one clear choice at a time. */
  var SCI_STAGES = [
    { id: 'primary', e: '🌱', pico: 'c4', classes: [1, 2, 3, 4, 5], name: ['Primary', 'प्राथमिक'], range: ['Classes 1–5', 'कक्षा 1–5'], desc: ['EVS · Tap-and-discover labs', 'पर्यावरण · छूकर सीखने वाली लैब्स'] },
    { id: 'middle', e: '🧭', pico: 'c1', classes: [6, 7, 8], name: ['Middle', 'माध्यमिक'], range: ['Classes 6–8', 'कक्षा 6–8'], desc: ['NCERT Curiosity · Chapters, labs & quizzes', 'NCERT जिज्ञासा · अध्याय, लैब्स और क्विज़'] },
    { id: 'secondary', e: '🔬', pico: 'c5', classes: [9, 10], name: ['Secondary', 'सेकेंडरी'], range: ['Classes 9–10', 'कक्षा 9–10'], desc: ['NCERT Science · Chapters, labs & quizzes', 'NCERT विज्ञान · अध्याय, लैब्स और क्विज़'] }
  ];
  function TA(p) { return T(p[0], p[1]); }

  function renderHub(el) {
    var st = A.st(), step = 0, pickStage = null;
    var wrap = h('div', { class: 'onb-wrap' });
    el.appendChild(wrap);
    function draw() {
      wrap.innerHTML = '';
      var dots = h('div', { class: 'onb-dots', 'aria-hidden': 'true' });
      for (var i = 0; i < 2; i++) dots.appendChild(h('i', { class: i < step ? 'done' : i === step ? 'on' : '' }));
      wrap.appendChild(h('div', { class: 'onb-top' },
        step > 0 ? h('button', { class: 'iconbtn', type: 'button', 'aria-label': T('Back', 'पीछे'), onclick: function () { step = 0; draw(); } }, '‹') : h('span', { style: 'width:44px;flex:none' }),
        dots,
        h('span', { style: 'width:44px;flex:none' })));
      var cards = h('div', { class: 'mstage-cards' });
      if (step === 0) {
        wrap.appendChild(h('div', { class: 'onb-head' },
          h('h1', null, T('Choose your stage', 'अपना स्तर चुनें')),
          h('p', null, T('Tap your stage to pick your class.', 'अपनी कक्षा चुनने के लिए अपना स्तर दबाएँ।'))));
        if (st.cls >= 1 && st.cls <= 10) {
          cards.appendChild(h('a', { class: 'mstage-card on', href: '/science/class' + st.cls, style: 'text-decoration:none' },
            h('span', { class: 'pico c2', 'aria-hidden': 'true' }, '▶'),
            h('span', { class: 'grow' },
              h('b', null, T('Continue Class ' + st.cls + ' Science', 'कक्षा ' + st.cls + ' विज्ञान जारी रखें')),
              h('span', { class: 'd' }, T('Your class chapters and labs', 'तुम्हारी कक्षा के अध्याय और लैब्स'))),
            h('span', { class: 'muted', 'aria-hidden': 'true' }, '›')));
        }
        SCI_STAGES.forEach(function (sg) {
          cards.appendChild(h('button', { class: 'mstage-card', type: 'button', onclick: function () { pickStage = sg; step = 1; draw(); } },
            h('span', { class: 'pico ' + sg.pico, 'aria-hidden': 'true' }, sg.e),
            h('span', { class: 'grow' }, h('b', null, TA(sg.name) + ' · ' + TA(sg.range)), h('span', { class: 'd' }, TA(sg.desc))),
            h('span', { class: 'muted', 'aria-hidden': 'true' }, '›')));
        });
        wrap.appendChild(cards);
        wrap.appendChild(allLabs());
      } else {
        wrap.appendChild(h('div', { class: 'onb-head' },
          h('h1', null, T('Which class are you in?', 'तुम किस कक्षा में हो?')),
          h('p', null, pickStage.e + ' ' + TA(pickStage.name) + ' · ' + TA(pickStage.desc))));
        var grid = h('div', { class: 'onb-clsgrid', role: 'group', 'aria-label': T('Class', 'कक्षा') });
        pickStage.classes.forEach(function (n) {
          grid.appendChild(h('a', { class: 'onb-clsbtn' + (st.cls === n ? ' on' : ''), href: '/science/class' + n, style: 'text-decoration:none' }, T('Class ' + n, 'कक्षा ' + n)));
        });
        wrap.appendChild(grid);
      }
    }
    draw();
  }

  /* All 16 labs in one closed list (for grown-ups / browsing), so they do not crowd the first screen. */
  function allLabs() {
    var all = topics();
    var list = h('div', { class: 'list', style: 'margin-top:10px' }, all.map(function (tp) {
      return h('a', { class: 'item', href: topicUrl(tp) },
        h('span', { class: 'badge cls' }, T('Class ' + tp.cls, 'कक्षा ' + tp.cls)),
        h('div', { class: 'grow' }, h('div', { class: 't' }, tp.icon + ' ' + L(tp.title))),
        h('span', { class: 'muted', 'aria-hidden': 'true' }, '›'));
    }));
    return h('details', { class: 'card sci-all-labs' },
      h('summary', null, '🧪 ' + T('See all ' + all.length + ' science labs', 'सभी ' + all.length + ' विज्ञान लैब्स देखें')),
      list);
  }

  /* ===================== 2. CLASS PAGE (/science/class<N>/) =====================
     Replicates Pillalu Maths' signature Home design in Science's Emerald/Teal palette:
     - Bold Gradient Hero (.mhero.sci-mhero) + Change-class pill + NCERT PDF links
     - Big Primary CTA Card (.mcta) for the next chapter
     - Today's Science Progress Ring (.today + .tring)
     - Earlier-class Foundations Bridge Card (.tfound + .tfnode)
     - Iconic Duolingo/Pillalu Winding 3D Stepping-Stone Path (MB.shell.path)
     - Next Class Progress Card (.tnext) */
  function renderClass(el, clsNum) {
    var meta = classesMeta()[String(clsNum)];
    if (!meta) { renderHub(el); return; }
    var chapters = meta.chapters || [];
    var pathItems = chapters.map(function (ch) {
      var labTp = ch.lab ? byId(ch.lab) : null;
      var gid = 'c' + clsNum + '_ch' + ch.n;
      return {
        id: gid,
        n: ch.n,
        e: ch.e,
        t: ch.t,
        best: labTp ? bestOf(labTp.id) : bestOf(gid),
        labTp: labTp,
        pdf: ch.pdf || null,
        url: labTp ? topicUrl(labTp, clsNum) : ('/science/class' + clsNum + '/ch' + ch.n)
      };
    });
    var doneCount = pathItems.filter(function (x) { return x.best >= 2; }).length;
    var nextItem = pathItems.filter(function (x) { return x.best < 2; })[0] || pathItems[0];
    var pct = pathItems.length ? Math.round((doneCount / pathItems.length) * 100) : 0;

    // Clean top breadcrumb for easy navigation
    el.appendChild(h('div', { class: 'cd-nav' },
      h('a', { class: 'btn sm', href: '/science' }, '← ' + T('All Science Classes', 'सभी विज्ञान कक्षाएँ')),
      h('a', { class: 'btn sm', href: '/science/books' }, '📖 ' + T('NCERT Books', 'NCERT किताबें')),
      h('a', { class: 'btn sm', href: '/' }, '🏠 ' + T('Home', 'होम'))));

    // 1. Bold Gradient Class Hero Banner (matches Maths .mhero)
    el.appendChild(h('div', { class: 'card mhero sci-mhero' },
      h('div', { class: 'mhero-top' },
        h('div', { class: 'grow' },
          h('span', { class: 'mbadge' }, '🔬 ' + L(meta.book)),
          h('h1', null, T('Class ' + clsNum + ' Science', 'कक्षा ' + clsNum + ' विज्ञान')),
          h('p', { class: 'mhero-sub' }, T(
            doneCount + ' of ' + pathItems.length + ' chapters mastered · Touch, experiment & bridge NCERT ideas',
            pathItems.length + ' में से ' + doneCount + ' अध्याय पूरे · छूकर प्रयोग करें और NCERT नींव जोड़ें'
          ))),
        h('a', { class: 'btn sm mswitch', href: '/science' }, T('Change class', 'कक्षा बदलें'))),
      h('div', { class: 'row wrap', style: 'gap:8px;margin-top:12px' },
        meta.ncertPdf ? h('a', { class: 'btn sm mswitch', href: meta.ncertPdf, target: '_blank', rel: 'noopener' }, '📄 ' + T('Ch 1 PDF ↗', 'अध्याय 1 PDF ↗')) : null,
        meta.ncertUrl ? h('a', { class: 'btn sm mswitch', href: meta.ncertUrl, target: '_blank', rel: 'noopener' }, '📖 ' + T('NCERT Book ↗', 'NCERT किताब ↗')) : null,
        h('a', { class: 'btn sm mswitch', href: '/maths/class' + clsNum }, '📐 ' + T('Class ' + clsNum + ' Maths', 'कक्षा ' + clsNum + ' गणित')))));

    // 2. Big Primary CTA Card (matches Maths .mcta — ALWAYS starts at first unmastered chapter, Ch 1 for new learners!)
    if (nextItem) {
      el.appendChild(h('div', { class: 'card mcta' },
        h('span', { class: 'mcta-e', 'aria-hidden': 'true' }, nextItem.e),
        h('div', { class: 'grow' },
          h('b', null, T('Up next · Chapter ' + nextItem.n, 'अगला · अध्याय ' + nextItem.n)),
          h('div', { class: 'muted small' }, L(nextItem.t))),
        h('a', { class: 'btn pri', href: nextItem.url }, (nextItem.best ? T('Continue', 'जारी रखें') : T('Start', 'शुरू')) + ' →')));
    }

    // 3. Today's Science Progress Ring Card (matches Maths .today + .tring)
    var ring = h('div', { class: 'tring', role: 'img', 'aria-label': pct + '%' },
      s('svg', { viewBox: '0 0 36 36', 'aria-hidden': 'true' },
        s('circle', { cx: 18, cy: 18, r: 15.5, fill: 'none', stroke: '#D1FAE5', 'stroke-width': 4 }),
        pct ? s('circle', { cx: 18, cy: 18, r: 15.5, fill: 'none', stroke: '#10B981', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-dasharray': ((pct / 100) * 97.4).toFixed(1) + ' 97.4', transform: 'rotate(-90 18 18)' }) : null),
      h('b', null, String(doneCount)), h('small', null, '/' + pathItems.length));
    el.appendChild(h('div', { class: 'card today' },
      h('div', { class: 'today-top' },
        h('div', { class: 'grow' },
          h('b', null, '🧪 ' + T('Class ' + clsNum + ' Science Journey', 'कक्षा ' + clsNum + ' विज्ञान यात्रा')),
          h('span', { class: 'muted small' }, T('Earn 2+ stars in each lab to light up the golden path!', 'सुनहरा रास्ता रोशन करने के लिए हर लैब में 2+ तारे जीतें!'))),
        ring)));

    // 4. Foundations Bridge Card (earlier-class science prerequisites, matches Maths .tfound)
    var seenF = {}, foundList = [];
    pathItems.forEach(function (it) {
      if (!it.labTp || !Array.isArray(it.labTp.bridge)) return;
      it.labTp.bridge.forEach(function (b) {
        if (b.cls < clsNum && b.linkId && !seenF[b.linkId]) {
          var bt = byId(b.linkId);
          if (bt) { seenF[b.linkId] = 1; foundList.push(bt); }
        }
      });
    });
    if (foundList.length) {
      var fRow = h('div', { class: 'tfrow' });
      foundList.slice(0, 4).forEach(function (bt) {
        fRow.appendChild(h('a', { class: 'tfnode', href: topicUrl(bt, bt.cls) },
          h('span', { class: 'e', 'aria-hidden': 'true' }, bt.icon),
          h('span', { class: 't' }, L(bt.title)),
          h('span', { class: 'muted small' }, T('Class ' + bt.cls, 'कक्षा ' + bt.cls)),
          starsEl(bestOf(bt.id))));
      });
      el.appendChild(h('div', { class: 'card tfound' },
        h('h2', null, '🧱 ' + T('Your Science Foundations', 'तुम्हारी विज्ञान नींव')),
        h('p', { class: 'muted small' }, T('Earlier-class ideas that Class ' + clsNum + ' Science is built on. Strengthen them anytime.', 'पिछली कक्षाओं के विचार जिन पर कक्षा ' + clsNum + ' का विज्ञान टिका है।')),
        fRow));
    }

    // 5. Iconic Winding 3D Stepping-Stone Path (every chapter opens its Pillalu explanation/lab page!)
    el.appendChild(h('h2', { class: 'mgroup' }, '🗺️ ' + T('Official NCERT Chapter Path — Tap a Stepping Stone', 'आधिकारिक NCERT अध्याय पथ — किसी भी पत्थर पर टैप करें')));
    if (MB.shell && MB.shell.path) {
      MB.shell.path(el, pathItems, nextItem ? nextItem.id : null, function (it) {
        var st = A.st();
        st.lastUsed = { subj: 'science', cls: clsNum, url: it.url, title: T('Ch ' + it.n + ': ', 'अध्याय ' + it.n + ': ') + L(it.t) };
        if (!st.cls) st.cls = clsNum;
        st.demo = false;
        A.save();
        A.go(it.url);
      }, 0, null);
    }

    // 6. Next Class Card (matches Maths .tnext) + Class 1-10 Quick Jump
    if (clsNum < 10) {
      var openNext = pct >= 80;
      el.appendChild(h('div', { class: 'card tnext' + (openNext ? ' open' : '') },
        h('h2', null, (openNext ? '🔓 ' : '🚀 ') + T('Next up: Class ' + (clsNum + 1) + ' Science', 'आगे: कक्षा ' + (clsNum + 1) + ' विज्ञान')),
        h('p', { class: 'muted small' }, T(doneCount + ' of ' + pathItems.length + ' chapters have 2+ stars so far — or peek ahead anytime!', 'अभी तक ' + pathItems.length + ' में से ' + doneCount + ' अध्यायों में 2+ तारे — या कभी भी आगे देखें!')),
        h('div', { class: 'tbar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pct }, h('i', { style: 'width:' + pct + '%' })),
        h('a', { class: 'btn pri block', href: '/science/class' + (clsNum + 1) }, T('Explore Class ' + (clsNum + 1) + ' Science →', 'कक्षा ' + (clsNum + 1) + ' विज्ञान देखें →'))));
    }

    el.appendChild(h('div', { class: 'card', style: 'margin-top:14px' },
      h('b', { class: 'small muted' }, '🎒 ' + T('Jump to any Science Class (1–10)', 'किसी भी विज्ञान कक्षा में जाएँ (1–10)')),
      classStrip(clsNum)));
  }

  /* ===================== 3. DEDICATED TOPIC & VIRTUAL LAB PAGE (/science/class<N>/<slug>/) ===================== */
  function renderTopic(el, tp, clsCtx) {
    var cNum = clsCtx || tp.cls || 6;
    var br = BRANCH[tp.branch] || BRANCH.all;
    var stObj = A.st();
    if (stObj) {
      stObj.lastUsed = { subj: 'science', cls: cNum, url: topicUrl(tp, cNum), title: L(tp.title) };
      stObj.demo = false;
      A.save();
    }

    // Top Back + Breadcrumb bar
    el.appendChild(h('div', { class: 'cd-nav' },
      h('a', { class: 'btn sm', href: '/science/class' + cNum }, '← ' + T('Class ' + cNum + ' Science', 'कक्षा ' + cNum + ' विज्ञान')),
      h('a', { class: 'btn sm', href: '/science' }, '🔬 ' + T('All Science', 'सभी विज्ञान')),
      h('a', { class: 'btn sm', href: '/' }, '🏠 Pillalu')));

    // Hero
    el.appendChild(h('div', { class: 'card sci-hero' },
      h('span', { class: 'badge sci-badge' }, tp.icon + ' ' + tp.ncert + ' · ' + br.ico + ' ' + T(br.en, br.hi)),
      h('h1', null, L(tp.title)),
      h('p', { class: 'muted' }, L(tp.sub))));

    // 1. Clickable 3-Class Bridge Strip
    var bCard = h('div', { class: 'card sci-bridge-card' },
      h('h2', { style: 'margin-top:0' }, '🌉 ' + T('Concept Bridge Across Classes', 'कक्षाओं के बीच कॉन्सेप्ट पुल')),
      h('p', { class: 'muted small' }, T('Stuck? Tap an earlier class step to strengthen your foundation first.', 'अटक रहे हो? पहले पिछली कक्षा का पुल मज़बूत करो।')));
    var bRow = h('div', { class: 'sci-bridge-chain' });
    (tp.bridge || []).forEach(function (step, idx) {
      var target = step.linkId ? ('/science/class' + step.cls + '/' + step.linkId) : ('/science/class' + step.cls);
      var isCurrent = step.cls === cNum && !step.linkId;
      bRow.appendChild(h('a', { class: 'sci-bstep' + (isCurrent ? ' cur' : ''), href: target },
        h('span', { class: 'badge cls' }, T('Class ' + step.cls, 'कक्षा ' + step.cls)),
        h('span', null, L(step.label))));
      if (idx < tp.bridge.length - 1) bRow.appendChild(h('span', { class: 'sci-barrow', 'aria-hidden': 'true' }, '→'));
    });
    bCard.appendChild(bRow);
    el.appendChild(bCard);

    // 2. Live Interactive Virtual SVG Lab
    var labCard = h('div', { class: 'card cd-lab' },
      h('h2', { style: 'margin-top:0' }, '🧪 ' + T('Interactive Virtual Lab — Touch & Experiment!', 'इंटरैक्टिव वर्चुअल लैब — छूकर प्रयोग करें!')));
    if (LAB[tp.id]) LAB[tp.id](labCard);
    el.appendChild(labCard);

    // 3. Everyday India Hook + Spot the Myth (2-column on desktop)
    var infoGrid = h('div', { class: 'sci-info-grid' });
    if (tp.india) {
      infoGrid.appendChild(h('div', { class: 'card note' },
        h('h3', { style: 'margin-top:0' }, '🇮🇳 ' + T('See It Around You in India', 'भारत में अपने आस-पास देखें')),
        h('p', null, L(tp.india))));
    }
    if (tp.myth) {
      infoGrid.appendChild(h('div', { class: 'card sci-myth' },
        h('h3', { style: 'margin-top:0' }, '💡 ' + T('Spot the Myth!', 'भ्रम बनाम सच!')),
        h('p', null, L(tp.myth))));
    }
    el.appendChild(infoGrid);

    // 4. 3-Question Star-Saving Mini-Quiz
    var qCard = h('div', { class: 'card' },
      h('div', { class: 'row', style: 'justify-content:space-between;align-items:center' },
        h('h2', { style: 'margin:0' }, '⚡ ' + T('Quick 3-Question Check', 'त्वरित 3-सवाल जाँच')),
        starsEl(bestOf(tp.id))));
    var qWrap = h('div', { style: 'margin-top:12px' });
    var answered = {}, score = 0;
    (tp.quiz || []).forEach(function (q, qi) {
      var qBox = h('div', { class: 'sci-q' }, h('p', { class: 't' }, h('span', null, (qi + 1) + '. '), L(q.q)));
      var opts = h('div', { class: 'opts' });
      var fb = h('p', { class: 'muted small', style: 'margin:6px 0 0' });
      q.opts.forEach(function (opt, oi) {
        opts.appendChild(h('button', { class: 'jopt sci-jopt', type: 'button', onclick: function (e) {
          if (answered[qi]) return;
          answered[qi] = 1;
          var ok = oi === q.a;
          if (ok) score++;
          e.currentTarget.classList.add(ok ? 'right' : 'wrong');
          fb.textContent = (ok ? '✓ ' : '✗ ') + L(q.why);
          fb.style.color = ok ? '#059669' : '#B45309';
          if (Object.keys(answered).length === tp.quiz.length) {
            var m = sciMap();
            if ((m[tp.id] || 0) < score) { m[tp.id] = score; A.save(); }
            qWrap.appendChild(h('div', { class: 'cd-step ans', style: 'margin-top:12px' },
              '⭐ ' + T('You earned ' + score + ' / ' + tp.quiz.length + ' stars! Saved on this device.', 'तुमने ' + score + ' / ' + tp.quiz.length + ' तारे जीते! प्रगति सेव हो गई।')));
          }
        } }, L(opt)));
      });
      qBox.appendChild(opts); qBox.appendChild(fb); qWrap.appendChild(qBox);
    });
    qCard.appendChild(qWrap);
    el.appendChild(qCard);

    // Bottom navigation to next lab
    var all = topics(), idx = all.indexOf(tp);
    var nextTp = all[(idx + 1) % all.length];
    el.appendChild(h('div', { class: 'row wrap', style: 'margin-top:14px;gap:8px;justify-content:space-between' },
      h('a', { class: 'btn sm', href: '/science/class' + cNum }, '← ' + T('Back to Class ' + cNum, 'वापस कक्षा ' + cNum)),
      h('button', {
        class: 'btn sm', type: 'button',
        onclick: function () {
          if (MB.delight) MB.delight.openCertificate({
            achievement: 'Class ' + cNum + ' Science Lab: ' + L(tp.title),
            detail: 'Completed interactive virtual lab on Pillalu Science',
            stars: Math.max(1, bestOf(tp.id) || 3),
            subject: 'science'
          });
        }
      }, '🏆 ' + T('Certificate of Merit', 'प्रमाण-पत्र')),
      nextTp ? h('a', { class: 'btn sm pri', href: topicUrl(nextTp) }, T('Next Lab: ', 'अगली लैब: ') + nextTp.icon + ' ' + L(nextTp.title) + ' →') : null));
  }

  /* ===================== 4. NCERT SCIENCE BOOKS HUB (/science/books) ===================== */
  function renderBooks(el) {
    var cm = classesMeta();
    el.appendChild(h('div', { class: 'card sci-hero' },
      h('div', { class: 'sci-crumb' },
        h('a', { href: '/' }, '🏠 Pillalu'),
        h('span', null, '›'),
        h('a', { href: '/science' }, T('Science', 'विज्ञान')),
        h('span', null, '›'),
        h('span', null, T('NCERT Science Books', 'NCERT विज्ञान किताबें'))),
      h('span', { class: 'badge sci-badge' }, '📚 ' + T('Official NCERT Science & EVS Textbooks · Classes 1–10', 'आधिकारिक NCERT विज्ञान और पर्यावरण किताबें · कक्षा 1–10')),
      h('h1', null, T('NCERT Science Textbooks & Interactive Labs', 'NCERT विज्ञान किताबें और इंटरैक्टिव लैब्स')),
      h('p', { class: 'muted' }, T(
        'Open official NCERT Science & EVS textbooks (Our Wondrous World, Curiosity & NCERT Science) directly on ncert.nic.in — paired with Pillalu interactive diagrams for every class.',
        'ncert.nic.in पर आधिकारिक NCERT विज्ञान और पर्यावरण किताबें सीधे खोलें — हर कक्षा के लिए पिल्ललु के इंटरैक्टिव डायग्राम लैब्स के साथ।'
      ))));

    var list = h('div', { class: 'sci-books-grid', style: 'margin-top:14px' });
    for (var c = 1; c <= 10; c++) {
      var m = cm[String(c)];
      if (!m) continue;
      var actions = h('div', { class: 'sci-book-actions' },
        h('a', { class: 'btn sm', href: '/science/class' + c }, '🧪 ' + T('Class ' + c + ' Labs', 'कक्षा ' + c + ' लैब्स')));
      if (m.ncertPdf) actions.appendChild(h('a', { class: 'btn sm sci-btn', href: m.ncertPdf, target: '_blank', rel: 'noopener' }, '📄 ' + T('Ch 1 PDF ↗', 'अध्याय 1 PDF ↗')));
      if (m.ncertUrl) actions.appendChild(h('a', { class: 'btn sm', href: m.ncertUrl, target: '_blank', rel: 'noopener' }, '📖 ' + T('All Chapters ↗', 'सभी अध्याय ↗')));
      list.appendChild(h('div', { class: 'card sci-book-card' },
        h('div', { class: 'sci-book-top' },
          h('span', { class: 'badge cls' }, T('Class ' + c, 'कक्षा ' + c)),
          h('span', { class: 'muted small' }, m.ncertPdf ? T('Official NCERT PDF', 'आधिकारिक NCERT PDF') : T('Integrated EVS', 'एकीकृत पर्यावरण'))),
        h('h3', { class: 'sci-book-title' }, L(m.book)),
        h('p', { class: 'muted small sci-book-sub' }, m.ncertNote ? L(m.ncertNote) : (m.chapters.length + ' ' + T('mapped chapters with live interactive diagrams', 'अध्याय लाइव इंटरैक्टिव डायग्राम के साथ'))),
        actions));
    }
    el.appendChild(list);
  }

  /* ===================== 3b. DEDICATED CHAPTER EXPLANATION & PREP PAGE (/science/class<N>/ch<K>) ===================== */
  function renderChapterGuide(el, clsNum, chNum) {
    var meta = classesMeta()[String(clsNum)];
    if (!meta) { renderHub(el); return; }
    var chs = meta.chapters || [];
    var ch = chs.filter(function (x) { return x.n === chNum; })[0];
    if (!ch) { renderClass(el, clsNum); return; }
    if (ch.lab && byId(ch.lab)) { renderTopic(el, byId(ch.lab), clsNum); return; }

    var gid = 'c' + clsNum + '_ch' + chNum;
    var g = (sciData().guides && sciData().guides[gid]) || null;
    var stObj = A.st();
    if (stObj) {
      stObj.lastUsed = { subj: 'science', cls: clsNum, url: '/science/class' + clsNum + '/ch' + chNum, title: T('Ch ' + chNum + ': ', 'अध्याय ' + chNum + ': ') + L(ch.t) };
      stObj.demo = false;
      A.save();
    }

    // Top Navigation Bar
    el.appendChild(h('div', { class: 'cd-nav' },
      h('a', { class: 'btn sm', href: '/science/class' + clsNum }, '← ' + T('Class ' + clsNum + ' Science', 'कक्षा ' + clsNum + ' विज्ञान')),
      h('a', { class: 'btn sm', href: '/science/books' }, '📖 ' + T('NCERT Books', 'NCERT किताबें')),
      h('a', { class: 'btn sm', href: '/' }, '🏠 ' + T('Home', 'होम'))));

    // Hero with Explanation + Official Chapter PDF button
    el.appendChild(h('div', { class: 'card sci-hero' },
      h('span', { class: 'badge sci-badge' }, ch.e + ' ' + T('Class ' + clsNum + ' · Chapter ' + chNum, 'कक्षा ' + clsNum + ' · अध्याय ' + chNum) + ' · ' + L(meta.book)),
      h('h1', null, L(ch.t)),
      g ? h('p', { class: 'muted' }, L(g.big)) : null,
      ch.pdf ? h('div', { class: 'row wrap', style: 'gap:8px;margin-top:10px' },
        h('a', { class: 'btn sm sci-btn', href: 'https://ncert.nic.in/textbook/pdf/' + ch.pdf + '.pdf', target: '_blank', rel: 'noopener' }, '📄 ' + T('Read Official NCERT Ch ' + chNum + ' PDF ↗', 'आधिकारिक NCERT अध्याय ' + chNum + ' PDF पढ़ें ↗'))) : null));

    // Key Concepts & Interactive Revision Checklist
    if (g && Array.isArray(g.pts) && g.pts.length) {
      var chkList = h('div', { style: 'display:flex;flex-direction:column;gap:8px;margin-top:10px' });
      g.pts.forEach(function (pt, idx) {
        var btn = h('button', {
          class: 'item', type: 'button', style: 'text-align:left;align-items:flex-start',
          onclick: function () {
            var on = btn.classList.toggle('done');
            btn.querySelector('.mchn').textContent = on ? '✓' : String(idx + 1);
          }
        },
          h('span', { class: 'mchn', style: 'flex:none' }, String(idx + 1)),
          h('div', { class: 'grow' }, h('div', { class: 't', style: 'font-weight:700' }, L(pt))));
        chkList.appendChild(btn);
      });
      el.appendChild(h('div', { class: 'card', style: 'margin-top:14px' },
        h('h2', { style: 'margin-top:0' }, '🎯 ' + T('Key Concepts & Exam Prep (Tap as you understand!)', 'मुख्य बातें और परीक्षा तैयारी (समझने पर टैप करें!)')),
        chkList));
    }

    // Real-Life Indian Connection
    if (g && g.india) {
      el.appendChild(h('div', { class: 'card note', style: 'margin-top:14px' },
        h('h3', { style: 'margin-top:0' }, '🇮🇳 ' + T('See It Around You in India', 'भारत में अपने आस-पास देखें')),
        h('p', null, L(g.india))));
    }

    // Quick 2-Question Concept Check (saves 3 stars on full score so path lights up gold!)
    if (g && Array.isArray(g.quiz) && g.quiz.length) {
      var qCard = h('div', { class: 'card', style: 'margin-top:14px' },
        h('div', { class: 'row', style: 'justify-content:space-between;align-items:center' },
          h('h2', { style: 'margin:0' }, '⚡ ' + T('Quick Preparation Check', 'त्वरित तैयारी जाँच')),
          starsEl(bestOf(gid))));
      var qWrap = h('div', { style: 'margin-top:12px' });
      var answered = {}, score = 0;
      g.quiz.forEach(function (q, qi) {
        var qBox = h('div', { class: 'sci-q' }, h('p', { class: 't' }, h('span', null, (qi + 1) + '. '), L(q.q)));
        var opts = h('div', { class: 'opts' });
        var fb = h('p', { class: 'muted small', style: 'margin:6px 0 0' });
        q.opts.forEach(function (opt, oi) {
          opts.appendChild(h('button', { class: 'jopt sci-jopt', type: 'button', onclick: function (e) {
            if (answered[qi]) return;
            answered[qi] = 1;
            var ok = oi === q.a;
            if (ok) score++;
            e.currentTarget.classList.add(ok ? 'right' : 'wrong');
            fb.textContent = (ok ? '✓ ' : '✗ ') + L(q.why);
            fb.style.color = ok ? '#059669' : '#B45309';
            if (Object.keys(answered).length === g.quiz.length) {
              var stars = score === g.quiz.length ? 3 : score >= 1 ? 2 : 1;
              var m = sciMap();
              if ((m[gid] || 0) < stars) { m[gid] = stars; A.save(); }
              qWrap.appendChild(h('div', { class: 'cd-step ans', style: 'margin-top:12px' },
                '⭐ ' + T('Awesome! ' + score + ' / ' + g.quiz.length + ' correct (' + stars + ' stars saved on this device!)', 'शाबाश! ' + score + ' / ' + g.quiz.length + ' सही (' + stars + ' तारे सेव हो गए!)')));
            }
          } }, L(opt)));
        });
        qBox.appendChild(opts); qBox.appendChild(fb); qWrap.appendChild(qBox);
      });
      qCard.appendChild(qWrap);
      el.appendChild(qCard);
    }

    // Bottom Navigation -> Next Chapter in order!
    var nextCh = chs.filter(function (x) { return x.n === chNum + 1; })[0];
    var nextUrl = nextCh ? (nextCh.lab && byId(nextCh.lab) ? topicUrl(byId(nextCh.lab), clsNum) : ('/science/class' + clsNum + '/ch' + nextCh.n)) : null;
    el.appendChild(h('div', { class: 'row wrap', style: 'margin-top:14px;gap:8px;justify-content:space-between' },
      h('a', { class: 'btn sm', href: '/science/class' + clsNum }, '← ' + T('Back to Class ' + clsNum, 'वापस कक्षा ' + clsNum)),
      nextCh ? h('a', { class: 'btn sm pri', href: nextUrl }, T('Next: Ch ' + nextCh.n + ' · ', 'अगला: अध्याय ' + nextCh.n + ' · ') + L(nextCh.t) + ' →') : null));
  }

  /* ===================== ROUTER ENTRY: VIEWS.science ===================== */
  V.science = function (el, args) {
    args = args || [];
    var a0 = args[0] || '', a1 = args[1] || '';
    if (a0 === 'books') { renderBooks(el); return; }
    var mCls = /^class([1-9]|10)$/i.exec(a0);
    if (mCls) {
      var clsNum = parseInt(mCls[1], 10);
      if (a1) {
        var mCh = /^ch(\d+)$/i.exec(a1);
        if (mCh) { renderChapterGuide(el, clsNum, parseInt(mCh[1], 10)); return; }
        var tp1 = byId(a1);
        if (tp1) { renderTopic(el, tp1, clsNum); return; }
      }
      renderClass(el, clsNum);
      return;
    }
    if (a0) {
      var tp0 = byId(a0);
      if (tp0) { renderTopic(el, tp0, tp0.cls); return; }
    }
    renderHub(el);
  };
})();
