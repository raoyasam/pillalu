/* MathBridge widgets: drag/stretch interactions + the "3 ways" explainers. All inline SVG. */
(function () {
  'use strict';
  var MB = window.MB, h = MB.h, s = MB.s, t = MB.t, L = MB.L, fx = MB.fx, clamp = MB.clamp;
  var INK = '#1F2340';
  var FILL = ['#FFB020', 'url(#pat-teal)', 'url(#pat-pink)', 'url(#pat-over)'];
  var COL = ['#E08A00', '#0E8CA0', '#C23A63'];

  /* shared <defs> (patterns keep colours distinguishable without relying on colour alone) */
  MB.defs = function () {
    if (document.getElementById('mb-defs')) return;
    var svg = s('svg', { id: 'mb-defs', width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute;width:0;height:0' },
      s('defs', null,
        s('pattern', { id: 'pat-teal', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
          s('rect', { width: 8, height: 8, fill: '#19B6C8' }), s('rect', { width: 3, height: 8, fill: '#0E8CA0' })),
        s('pattern', { id: 'pat-pink', width: 8, height: 8, patternUnits: 'userSpaceOnUse' },
          s('rect', { width: 8, height: 8, fill: '#E4577F' }), s('circle', { cx: 4, cy: 4, r: 1.7, fill: '#FFD3E0' })),
        s('pattern', { id: 'pat-over', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
          s('rect', { width: 8, height: 8, fill: '#6C4DE0' }), s('rect', { width: 2.6, height: 8, fill: '#fff', opacity: 0.55 }), s('rect', { width: 8, height: 2.6, fill: '#fff', opacity: 0.55 })),
        s('marker', { id: 'arrow', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' },
          s('path', { d: 'M0 0L10 5L0 10z', fill: INK }))));
    document.body.appendChild(svg);
  };

  function svgText(x, y, str, o) {
    o = o || {};
    return s('text', { x: x, y: y, 'font-size': o.size || 11, 'text-anchor': o.anchor || 'start', 'font-weight': o.weight || 700, fill: o.fill || INK, class: o.cls || 'svg-lab' }, str);
  }

  /* ---------- a fraction bar ---------- */
  MB.drawBar = function (svg, o) {
    var id = MB.uid('clip');
    var g = s('g', { opacity: o.dim ? 0.45 : null });
    g.appendChild(s('clipPath', { id: id }, s('rect', { x: o.x, y: o.y, width: o.w, height: o.h, rx: 8 })));
    var inner = s('g', { 'clip-path': 'url(#' + id + ')' });
    inner.appendChild(s('rect', { x: o.x, y: o.y, width: o.w, height: o.h, fill: '#fff' }));
    var cell = o.w / o.parts, acc = 0;
    (o.segs || []).forEach(function (sg) {
      if (sg.n > 0) { inner.appendChild(s('rect', { x: o.x + acc * cell, y: o.y, width: sg.n * cell, height: o.h, fill: FILL[sg.c || 0] })); acc += sg.n; }
    });
    var cuts = o.cuts;
    if (!cuts) { cuts = []; for (var i = 1; i < o.parts; i++) cuts.push(i / o.parts); }
    cuts.forEach(function (p, i) {
      var thick = o.every && !o.cuts && (i + 1) % o.every === 0;
      inner.appendChild(s('line', { x1: o.x + o.w * p, x2: o.x + o.w * p, y1: o.y, y2: o.y + o.h, stroke: INK, 'stroke-width': thick ? 3.2 : (o.every ? 1.1 : 1.6), 'stroke-opacity': thick ? 1 : 0.75 }));
    });
    g.appendChild(inner);
    g.appendChild(s('rect', { x: o.x, y: o.y, width: o.w, height: o.h, rx: 8, fill: 'none', stroke: INK, 'stroke-width': 2.5 }));
    svg.appendChild(g);
    return g;
  };

  /* ---------- the 2D "field" grid (area model) ---------- */
  MB.drawGrid = function (svg, o) {
    var cw = o.w / o.q, ch = o.h / o.s;
    var id = MB.uid('clip');
    var g = s('g', null);
    g.appendChild(s('clipPath', { id: id }, s('rect', { x: o.x, y: o.y, width: o.w, height: o.h, rx: 8 })));
    var inner = s('g', { 'clip-path': 'url(#' + id + ')' });
    inner.appendChild(s('rect', { x: o.x, y: o.y, width: o.w, height: o.h, fill: '#fff' }));
    for (var i = 0; i < o.q; i++) for (var j = 0; j < o.s; j++) {
      var a = i < o.p, d = j < o.r, f = null;
      if (a && d) f = FILL[3]; else if (a) f = FILL[0]; else if (d) f = FILL[1];
      if (f) inner.appendChild(s('rect', { x: o.x + i * cw, y: o.y + j * ch, width: cw + 0.5, height: ch + 0.5, fill: f, opacity: (o.fade && !(a && d)) ? 0.25 : 1 }));
    }
    if (o.qLines !== false) for (var c = 1; c < o.q; c++) inner.appendChild(s('line', { x1: o.x + c * cw, x2: o.x + c * cw, y1: o.y, y2: o.y + o.h, stroke: INK, 'stroke-width': 1.2, 'stroke-opacity': 0.7 }));
    if (o.sLines !== false) for (var k = 1; k < o.s; k++) inner.appendChild(s('line', { y1: o.y + k * ch, y2: o.y + k * ch, x1: o.x, x2: o.x + o.w, stroke: INK, 'stroke-width': 1.2, 'stroke-opacity': 0.7 }));
    g.appendChild(inner);
    g.appendChild(s('rect', { x: o.x, y: o.y, width: o.w, height: o.h, rx: 8, fill: 'none', stroke: INK, 'stroke-width': 2.5 }));
    svg.appendChild(g);
    return g;
  };

  /* pointer helper: tap OR drag; cb(p, isDown) with p = {vx, vy} in viewBox units */
  MB.pointerPick = function (svg, cb) {
    var dragging = false;
    function pos(e) {
      var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
      return { vx: (e.clientX - r.left) * vb.width / r.width + vb.x, vy: (e.clientY - r.top) * vb.height / r.height + vb.y };
    }
    svg.addEventListener('pointerdown', function (e) {
      dragging = true;
      try { svg.setPointerCapture(e.pointerId); } catch (x) {}
      cb(pos(e), true);
    });
    svg.addEventListener('pointermove', function (e) { if (dragging) cb(pos(e), false); });
    function end() { dragging = false; }
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', end);
  };

  /* ---------- slider with big -/+ buttons ---------- */
  MB.slider = function (o) {
    var out = h('div', { class: 'sl-out' });
    var inp = h('input', { type: 'range', min: o.min, max: o.max, step: 1, value: o.value, 'aria-label': o.aria || t('w.aria.slider') });
    var minus = h('button', { class: 'sl-btn', type: 'button', 'aria-label': t('w.less') }, '−');
    var plus = h('button', { class: 'sl-btn', type: 'button', 'aria-label': t('w.more') }, '+');
    var el = h('div', { class: 'slider' }, out, h('div', { class: 'sl-row' }, minus, inp, plus));
    function show(v) { MB.html(out, o.label(v)); }
    function set(v) { v = clamp(v, +inp.min, +inp.max); inp.value = v; show(v); o.onInput(v); }
    inp.addEventListener('input', function () { set(+inp.value); });
    minus.addEventListener('click', function () { set(+inp.value - 1); });
    plus.addEventListener('click', function () { set(+inp.value + 1); });
    el.setValue = function (v) { inp.value = v; show(+inp.value); };
    el.setDisabled = function (d) { inp.disabled = d; minus.disabled = d; plus.disabled = d; };
    show(o.value);
    return el;
  };

  /* compact "label [-] 4 [+]" control for a number that always has a value (used by the grid lesson, two side by side) */
  MB.numstep = function (o) {
    var val = o.value;
    var out = h('div', { class: 'st-val' }, String(val));
    function set(v) { val = clamp(v, o.min, o.max); out.textContent = val; o.onChange(val); }
    var minus = h('button', { class: 'st-btn', type: 'button', 'aria-label': o.label + ': ' + t('w.less'), onclick: function () { set(val - 1); } }, '−');
    var plus = h('button', { class: 'st-btn', type: 'button', 'aria-label': o.label + ': ' + t('w.more'), onclick: function () { set(val + 1); } }, '+');
    var el = h('div', { class: 'stepper' }, h('div', { class: 'st-lab' }, o.label), h('div', { class: 'st-row' }, minus, out, plus));
    el.setValue = function (v) { val = v; out.textContent = v; };
    el.setDisabled = function (d) { minus.disabled = d; plus.disabled = d; };
    return el;
  };

  /* number stepper that starts as "?" — supports tap-to-type and +5/-5 jumps for larger answers (B-068) */
  MB.stepper = function (o) {
    var val = null, mn = o.min == null ? 0 : o.min, mx = o.max == null ? 99 : o.max;
    var inp = h('input', { type: 'text', inputmode: 'numeric', pattern: '[0-9]*', class: 'st-val st-inp', value: '', placeholder: '?', 'aria-label': o.label || t('w.number') });
    function set(v) {
      val = clamp(v, mn, mx);
      inp.value = String(val);
      o.onChange(val);
    }
    inp.addEventListener('input', function () {
      var clean = inp.value.replace(/[^0-9]/g, '').slice(0, 3);
      if (clean !== inp.value) inp.value = clean;
      if (clean === '') { val = null; return; }
      val = clamp(parseInt(clean, 10), mn, mx);
      o.onChange(val);
    });
    var minus = h('button', { class: 'st-btn', type: 'button', 'aria-label': t('w.less'), onclick: function () { set(val == null ? (o.start || 1) : val - 1); } }, '−');
    var plus = h('button', { class: 'st-btn', type: 'button', 'aria-label': t('w.more'), onclick: function () { set(val == null ? (o.start || 1) : val + 1); } }, '+');
    var rowKids = [minus, inp, plus];
    var m5 = null, p5 = null;
    if (o.jump) {
      m5 = h('button', { class: 'st-btn st-jump', type: 'button', 'aria-label': '−5', onclick: function () { set(val == null ? (o.start || 5) : val - 5); } }, '−5');
      p5 = h('button', { class: 'st-btn st-jump', type: 'button', 'aria-label': '+5', onclick: function () { set(val == null ? (o.start || 5) : val + 5); } }, '+5');
      rowKids = [m5, minus, inp, plus, p5];
    }
    var row = h.apply(null, ['div', { class: 'st-row' }].concat(rowKids));
    var el = h('div', { class: 'stepper' }, h('div', { class: 'st-lab' }, o.label), row);
    el.setDisabled = function (d) { minus.disabled = d; plus.disabled = d; inp.disabled = d; if (m5) m5.disabled = d; if (p5) p5.disabled = d; };
    return el;
  };

  /* ================= "3 ways" explainers: {el, frames, render(step)} ================= */
  var viz = (MB.viz = {});

  function vsvg(hgt) { return s('svg', { viewBox: '0 0 320 ' + (hgt || 190), class: 'viz', role: 'img', 'aria-hidden': 'true' }); }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }

  viz.pie = function (cfg) {
    var svg = vsvg(190), cx = 160, cy = 95, r = 80;
    function pt(i) { var a = -Math.PI / 2 + 2 * Math.PI * i / cfg.d; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
    return {
      el: svg, frames: 4,
      render: function (step) {
        clear(svg);
        svg.appendChild(s('circle', { cx: cx, cy: cy, r: r, fill: '#fff' }));
        if (step >= 2) for (var i = 0; i < cfg.n; i++) {
          var a = pt(i), b = pt(i + 1);
          svg.appendChild(s('path', { d: 'M' + cx + ' ' + cy + ' L' + a[0] + ' ' + a[1] + ' A' + r + ' ' + r + ' 0 0 1 ' + b[0] + ' ' + b[1] + ' Z', fill: FILL[0], class: 'pop' }));
        }
        if (step >= 1) for (var j = 0; j < cfg.d; j++) { var p = pt(j); svg.appendChild(s('line', { x1: cx, y1: cy, x2: p[0], y2: p[1], stroke: INK, 'stroke-width': 2 })); }
        svg.appendChild(s('circle', { cx: cx, cy: cy, r: r, fill: 'none', stroke: INK, 'stroke-width': 3 }));
        if (step >= 3) svg.appendChild(svgText(cx, 186, cfg.n + '/' + cfg.d, { size: 15, anchor: 'middle' }));
      }
    };
  };

  /* number line(s) with optional hops */
  function drawLine(svg, y, d, o) {
    var X0 = 20, W = 280;
    svg.appendChild(s('line', { x1: X0 - 6, x2: X0 + W + 6, y1: y, y2: y, stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' }));
    for (var i = 0; i <= d; i++) {
      var x = X0 + W * i / d, big = (i === 0 || i === d);
      if (!o.ticks && !big) continue;
      svg.appendChild(s('line', { x1: x, x2: x, y1: y - (big ? 9 : 6), y2: y + (big ? 9 : 6), stroke: INK, 'stroke-width': big ? 3 : 2 }));
      var lab = i === 0 ? '0' : (i === d ? '1' : i + '/' + d);
      if (big || d <= 8) svg.appendChild(svgText(x, y + 24, lab, { size: big ? 12 : 10, anchor: 'middle', weight: big ? 800 : 600 }));
    }
  }

  viz.numberline = function (cfg) {
    var lines = cfg.lines, two = lines.length > 1;
    var svg = vsvg(two ? 200 : 150), X0 = 20, W = 280;
    var ys = two ? [62, 150] : [95];
    var events = [];
    lines.forEach(function (ln, li) {
      if (ln.hops) ln.hops.forEach(function (hp, hi) { events.push({ li: li, hop: hp, hi: hi }); });
      else if (ln.dot != null) events.push({ li: li, dot: ln.dot });
    });
    var frames = 2 + events.length + (cfg.link ? 1 : 0);
    function px(n, d) { return X0 + W * n / d; }
    return {
      el: svg, frames: frames,
      render: function (step) {
        clear(svg);
        lines.forEach(function (ln, li) { drawLine(svg, ys[li], ln.d, { ticks: step >= 1 }); });
        var shown = Math.max(0, step - 1);
        for (var k = 0; k < events.length && k < shown; k++) {
          var ev = events[k], ln = lines[ev.li], y = ys[ev.li];
          if (ev.hop) {
            var xa = px(ev.hop.a, ln.d), xb = px(ev.hop.b, ln.d), c = COL[ev.hi % 3];
            svg.appendChild(s('path', { d: 'M' + xa + ' ' + (y - 8) + ' Q' + (xa + xb) / 2 + ' ' + (y - 50) + ' ' + xb + ' ' + (y - 10), stroke: c, 'stroke-width': 3.5, fill: 'none', 'marker-end': 'url(#arrow)', class: 'pop' }));
            if (ev.hop.label) svg.appendChild(svgText((xa + xb) / 2, y - 40, ev.hop.label, { size: 13, anchor: 'middle', fill: c, weight: 800 }));
            svg.appendChild(s('circle', { cx: xb, cy: y, r: 6.5, fill: c, stroke: INK, 'stroke-width': 1.5, class: 'pop' }));
            if (ev.hop.end) svg.appendChild(svgText(xb, y + 42, ev.hop.end, { size: 15, anchor: 'middle', weight: 800, fill: '#4B3FD8' }));
          } else {
            var xd = px(ev.dot, ln.d);
            svg.appendChild(s('circle', { cx: xd, cy: y, r: 8, fill: FILL[0], stroke: INK, 'stroke-width': 2, class: 'pop' }));
            if (ln.label) svg.appendChild(svgText(xd, y - 18, ln.label, { size: 14, anchor: 'middle', weight: 800 }));
          }
        }
        if (cfg.link && step === frames - 1) {
          var xl = px(lines[0].dot, lines[0].d);
          svg.appendChild(s('line', { x1: xl, x2: xl, y1: ys[0] - 2, y2: ys[1] + 2, stroke: '#E4577F', 'stroke-width': 3, 'stroke-dasharray': '6 4', class: 'pop' }));
        }
      }
    };
  };

  viz.set = function (cfg) {
    var svg = vsvg(190), per = cfg.total / cfg.groups, gap = 8;
    var bw = (280 - gap * (cfg.groups - 1)) / cfg.groups;
    return {
      el: svg, frames: 4,
      render: function (step) {
        clear(svg);
        for (var g = 0; g < cfg.groups; g++) {
          var x = 20 + g * (bw + gap), lit = step >= 2 && g < cfg.take;
          if (step >= 1) svg.appendChild(s('rect', { x: x, y: 30, width: bw, height: 120, rx: 10, fill: lit ? '#FFE3A3' : '#fff', stroke: INK, 'stroke-width': 2.2, 'stroke-dasharray': lit ? null : '6 4', class: step === 1 || (lit && step === 2) ? 'pop' : null }));
          var cols = 2, rows = Math.ceil(per / cols);
          for (var i = 0; i < per; i++) {
            var cx = x + bw / 2 + (cols === 1 ? 0 : (i % cols === 0 ? -13 : 13)), cy = 90 - (rows - 1) * 13 + Math.floor(i / cols) * 26;
            svg.appendChild(s('circle', { cx: cx, cy: cy, r: 10, fill: lit ? FILL[0] : '#D9B8F2', stroke: INK, 'stroke-width': 1.6 }));
          }
        }
        if (step >= 3) svg.appendChild(svgText(160, 176, (cfg.take * per) + ' / ' + cfg.total, { size: 15, anchor: 'middle' }));
      }
    };
  };

  viz.barseq = function (cfg) {
    var maxRows = 0;
    cfg.frames.forEach(function (f) { maxRows = Math.max(maxRows, f.rows.length); });
    var hgt = 20 + maxRows * 66, svg = vsvg(hgt);
    return {
      el: svg, frames: cfg.frames.length,
      render: function (step) {
        clear(svg);
        var f = cfg.frames[step];
        f.rows.forEach(function (row, i) {
          var y = 26 + i * 66;
          svg.appendChild(svgText(10, y - 7, L(row.label), { size: 12 }));
          MB.drawBar(svg, { x: 10, y: y, w: 300, h: 38, parts: row.parts, segs: row.segs, every: row.every });
        });
        if (f.mark != null) svg.appendChild(s('line', { x1: 10 + 300 * f.mark, x2: 10 + 300 * f.mark, y1: 14, y2: 26 + (f.rows.length - 1) * 66 + 42, stroke: '#E4577F', 'stroke-width': 3, 'stroke-dasharray': '6 4', class: 'pop' }));
      }
    };
  };

  viz.gridviz = function (cfg) {
    var svg = vsvg(200);
    return {
      el: svg, frames: 4,
      render: function (step) {
        clear(svg);
        MB.drawGrid(svg, { x: 80, y: 16, w: 160, h: 168, q: cfg.q, s: cfg.s, p: step >= 1 ? cfg.p : 0, r: step >= 2 ? cfg.r : 0, qLines: step >= 1, sLines: step >= 2, fade: step >= 3 });
        if (step >= 3) svg.appendChild(svgText(160, 197, cfg.p * cfg.r + ' / ' + cfg.q * cfg.s, { size: 14, anchor: 'middle' }));
      }
    };
  };

  viz.symsteps = function (cfg) {
    var lines = cfg['lines_' + MB.lang] || cfg.lines;
    var el = h('div', { class: 'symsteps' });
    return {
      el: el, frames: lines.length,
      render: function (step) {
        el.innerHTML = '';
        lines.forEach(function (ln, i) {
          if (i <= step) el.appendChild(MB.hx('div', { class: 'symline' + (i === step ? ' pop' : '') }, ln));
        });
      }
    };
  };

  /* little static pictures for probe questions */
  MB.pic = function (spec) {
    if (spec.kind === 'numberline') {
      var v = viz.numberline({ lines: [{ d: spec.d, dot: spec.dot }] });
      v.render(v.frames - 1); v.el.setAttribute('class', 'pic'); return v.el;
    }
    var svg = s('svg', { viewBox: '0 0 320 66', class: 'pic', role: 'img', 'aria-hidden': 'true' });
    MB.drawBar(svg, { x: 10, y: 10, w: 300, h: 46, parts: spec.d, segs: [{ n: spec.n, c: 0 }] });
    return svg;
  };
  MB.optPic = function (spec) {
    var svg = s('svg', { viewBox: '0 0 140 50', class: 'optpic', role: 'img', 'aria-hidden': 'true' });
    MB.drawBar(svg, { x: 6, y: 6, w: 128, h: 38, parts: 1, segs: [], cuts: spec.cuts });
    return svg;
  };

  /* tiny icons for the 3-ways tabs and the "which did you like" buttons */
  MB.icon = function (kind) {
    var svg = s('svg', { viewBox: '0 0 48 34', class: 'micon', 'aria-hidden': 'true' });
    var add = function (n) { svg.appendChild(n); };
    if (kind === 'pie') {
      add(s('circle', { cx: 24, cy: 17, r: 14, fill: '#fff', stroke: INK, 'stroke-width': 2.5 }));
      add(s('path', { d: 'M24 17 L24 3 A14 14 0 0 1 38 17 Z', fill: FILL[0], stroke: INK, 'stroke-width': 2 }));
    } else if (kind === 'numberline') {
      add(s('line', { x1: 4, x2: 44, y1: 22, y2: 22, stroke: INK, 'stroke-width': 3 }));
      [4, 14, 24, 34, 44].forEach(function (x) { add(s('line', { x1: x, x2: x, y1: 17, y2: 27, stroke: INK, 'stroke-width': 2 })); });
      add(s('path', { d: 'M4 14 Q19 -2 34 13', stroke: COL[0], 'stroke-width': 3, fill: 'none' }));
    } else if (kind === 'set') {
      [[12, 10], [24, 10], [36, 10], [12, 24], [24, 24], [36, 24]].forEach(function (p, i) { add(s('circle', { cx: p[0], cy: p[1], r: 5.5, fill: i < 3 ? FILL[0] : '#D9B8F2', stroke: INK, 'stroke-width': 1.5 })); });
    } else if (kind === 'barseq') {
      add(s('rect', { x: 4, y: 6, width: 40, height: 9, rx: 3, fill: FILL[0], stroke: INK, 'stroke-width': 2 }));
      add(s('rect', { x: 4, y: 20, width: 40, height: 9, rx: 3, fill: '#fff', stroke: INK, 'stroke-width': 2 }));
      add(s('line', { x1: 24, x2: 24, y1: 20, y2: 29, stroke: INK, 'stroke-width': 2 }));
    } else if (kind === 'gridviz') {
      add(s('rect', { x: 9, y: 2, width: 30, height: 30, fill: '#fff', stroke: INK, 'stroke-width': 2.5 }));
      add(s('rect', { x: 9, y: 2, width: 20, height: 30, fill: FILL[0], opacity: 0.9 }));
      add(s('rect', { x: 9, y: 2, width: 30, height: 15, fill: FILL[1], opacity: 0.7 }));
      add(s('rect', { x: 9, y: 2, width: 20, height: 15, fill: FILL[3] }));
    } else {
      /* clean stepped-lines icon (never a fraction like "2/3" in non-fraction lessons, B-075) */
      add(s('line', { x1: 8, x2: 40, y1: 9, y2: 9, stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' }));
      add(s('line', { x1: 8, x2: 32, y1: 17, y2: 17, stroke: COL[0], 'stroke-width': 3, 'stroke-linecap': 'round' }));
      add(s('line', { x1: 8, x2: 36, y1: 25, y2: 25, stroke: COL[1], 'stroke-width': 3, 'stroke-linecap': 'round' }));
    }
    return svg;
  };

  /* =============================== interactive widgets =============================== */
  var W = (MB.W = {});

  function hintText(cfg, kind, vars) {
    var hh = cfg.hints && cfg.hints[kind];
    return MB.subst(hh ? L(hh) : t('w.hint.' + kind), vars);
  }
  function promptBox(cfg, vars) { return MB.hx('div', { class: 'wprompt' }, MB.subst(L(cfg.prompt), vars)); }
  /* the fixed lesson footer covers the bottom of the screen: keep the row under a message clear of it */
  MB.reveal = function (el) { try { el.scrollIntoView({ block: 'nearest' }); } catch (e) {} };
  function setMsg(el, kind, text) { el.className = 'msg ' + (kind || ''); MB.html(el, text || ''); if (kind) MB.reveal(el.nextElementSibling || el); }
  /* singular text for a count of 1 ("1 piece", not "1 pieces"): key + '1' when it exists */
  function tn(key, n, vars) { return t(n === 1 && MB.ui[key + '1'] ? key + '1' : key, vars); }
  /* the lesson footer owns the only Next: a task with several parts borrows it for "Next task" (a replayed stage keeps its own button) */
  function offerNext(ctx, btn, label, fn) { if (ctx.replay) btn.hidden = false; else ctx.offer(label, fn); }

  /* ---- bars: cut a ribbon with a slider, colour by dragging; optional reference bar and tasks ---- */
  W.bars = function (box, cfg, ctx) {
    var tasks = cfg.tasks || null, ti = 0, attempts = 0, solved = false, wonky = false, wonkyUsed = false, seen = {};
    var parts = cfg.start || 2, shaded = 0, hasRef = !!cfg.refMode;
    var by = hasRef ? 104 : 24, vbH = hasRef ? 166 : 88;
    var svg = s('svg', { viewBox: '0 0 320 ' + vbH, class: 'bar-svg', role: 'img' });
    var cap = h('div', { class: 'cap' }), msg = h('div', { class: 'msg', role: 'status' });
    var promptEl = h('div'), taskHead = h('div', { class: 'taskhead' });
    var slider = MB.slider({ min: cfg.min || 1, max: cfg.max || 8, value: parts, aria: t('w.aria.pieces'),
      label: function (v) { return tn('w.cutInto', v, { n: v }); },
      onInput: function (v) { parts = v; if (shaded > parts) shaded = parts; draw(); } });
    var wonkyBtn = cfg.wonky ? h('button', { class: 'btn ghost sm', type: 'button', onclick: function () { wonky = !wonky; if (wonky) wonkyUsed = true; wonkyBtn.textContent = t(wonky ? 'w.cutEven' : 'w.cutUneven'); draw(); } }, t('w.cutUneven')) : null;
    var checkBtn = tasks ? h('button', { class: 'btn pri', type: 'button', onclick: check }, t('w.check')) : null;
    var nextBtn = h('button', { class: 'btn ok', type: 'button', hidden: true, onclick: nextTask }, t('w.nextTask'));
    box.appendChild(promptEl); box.appendChild(taskHead);
    box.appendChild(svg); box.appendChild(slider); box.appendChild(cap);
    if (wonkyBtn) box.appendChild(wonkyBtn);
    box.appendChild(msg);
    if (checkBtn) box.appendChild(h('div', { class: 'row' }, checkBtn, nextBtn));

    function task() { return tasks ? tasks[ti] : null; }
    function vars() {
      var tk = task(); if (!tk) return {};
      return { n: tk.n, d: tk.d, p: tk.parts, rn: tk.ref && tk.ref.n, rd: tk.ref && tk.ref.d };
    }
    function pointer(p, isDown) {
      if (wonky || solved) return;
      if (p.vy < by - 14 || p.vy > by + 62) return;
      var idx = clamp(Math.floor((p.vx - 10) / (300 / parts)), 0, parts - 1), m = idx + 1;
      if (isDown && m === shaded) m = idx;
      if (m !== shaded) { shaded = m; draw(); }
    }
    MB.pointerPick(svg, pointer);

    function draw() {
      clear(svg);
      var tk = task();
      if (hasRef) {
        svg.appendChild(svgText(10, 15, t('w.reference') + '  ' + tk.ref.n + '/' + tk.ref.d));
        MB.drawBar(svg, { x: 10, y: 22, w: 300, h: 48, parts: tk.ref.d, segs: [{ n: tk.ref.n, c: 0 }] });
        svg.appendChild(svgText(10, 96, t('w.yours')));
        var lx = 10 + 300 * tk.ref.n / tk.ref.d;
        svg.appendChild(s('line', { x1: lx, x2: lx, y1: 20, y2: by + 52, stroke: '#E4577F', 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }));
      } else svg.appendChild(svgText(10, 16, t('w.yours')));
      var cuts = null;
      if (wonky && parts > 1) {
        var wts = [0.6, 1.8, 0.9, 1.5, 0.5, 1.7, 1, 1.4], tot = 0, acc = 0, i;
        for (i = 0; i < parts; i++) tot += wts[i % 8];
        cuts = [];
        for (i = 0; i < parts - 1; i++) { acc += wts[i % 8]; cuts.push(acc / tot); }
      }
      MB.drawBar(svg, { x: 10, y: by, w: 300, h: 48, parts: parts, segs: wonky ? [] : [{ n: shaded, c: 0 }], cuts: cuts });
      if (wonky) {
        MB.html(cap, '');
        cap.appendChild(h('div', { class: 'msg warn' }, t('w.wonky')));
      } else if (shaded === 0) {
        MB.html(cap, '<div class="muted">' + t('w.tapHint') + '</div>');
      } else {
        MB.html(cap, '<span class="bigfr">{' + shaded + '/' + parts + '}</span> <span class="capt">' + tn('w.coloured', parts, { m: shaded, n: parts }) + '</span>');
      }
      if (!tasks) {
        seen[parts + ':' + shaded + (wonky ? 'w' : '')] = 1;
        var have = Object.keys(seen).length, need = cfg.minActions || 4;
        if (have >= need && (!cfg.wonky || wonkyUsed)) ctx.unlock();
        else if (have < need) ctx.why('why.tries', { a: have, b: need });
        else ctx.why('why.wonky');
      }
    }

    function showTask() {
      var tk = task();
      MB.html(promptEl, ''); promptEl.appendChild(promptBox(cfg, vars()));
      taskHead.textContent = t('w.taskN', { i: ti + 1, n: tasks.length });
      attempts = 0; solved = false; shaded = 0; parts = cfg.start || 2;
      slider.setValue(parts); slider.setDisabled(false);
      setMsg(msg, '', ''); nextBtn.hidden = true; checkBtn.hidden = false; checkBtn.disabled = false;
      ctx.lock('why.check');
      draw();
    }
    function check() {
      var tk = task(), ok = false, why = null;
      if (hasRef) {
        if (shaded * tk.ref.d !== tk.ref.n * parts) why = 'amount';
        else if (parts === tk.ref.d) why = 'same';
        else if (tk.parts && parts !== tk.parts) why = 'parts';
        else ok = true;
      } else {
        if (parts !== tk.d) why = 'parts'; else if (shaded !== tk.n) why = 'shaded'; else ok = true;
      }
      if (ok) {
        ctx.score(attempts === 0); MB.vibrate(20); solved = true; slider.setDisabled(true);
        var eq = hasRef ? ' {' + tk.ref.n + '/' + tk.ref.d + '} = {' + shaded + '/' + parts + '}' : ' {' + shaded + '/' + parts + '}';
        setMsg(msg, 'ok', t('w.great') + eq);
        checkBtn.hidden = true;
        if (ti < tasks.length - 1) offerNext(ctx, nextBtn, t('w.nextTask'), nextTask); else ctx.unlock();
      } else {
        attempts++; MB.vibrate(8);
        setMsg(msg, 'warn', hintText(cfg, why, vars()));
      }
    }
    function nextTask() { ti++; showTask(); }

    if (tasks) showTask();
    else { promptEl.appendChild(promptBox(cfg, {})); draw(); }
  };

  /* ---- cutbars: refine (same amount, smaller pieces) and common (same-size pieces, then add) ---- */
  W.cutbars = function (box, cfg, ctx) {
    if (cfg.mode === 'refine') return refine(box, cfg, ctx);
    return common(box, cfg, ctx);
  };

  function refine(box, cfg, ctx) {
    var bi = 0, k = 1, seen = {};
    var svg = s('svg', { viewBox: '0 0 320 174', class: 'bar-svg', role: 'img' });
    var cap = h('div', { class: 'cap' }), chips = h('div', { class: 'chips' });
    var slider = MB.slider({ min: 1, max: cfg.max || 6, value: 1, aria: t('w.aria.cut'),
      label: function (v) { return t('w.cutEach', { k: v }); },
      onInput: function (v) { k = v; draw(); } });
    var chipEls = cfg.bases.map(function (b, i) {
      var c = MB.hx('button', { class: 'chip', type: 'button', onclick: function () { bi = i; k = 1; slider.setValue(1); draw(); } }, '{' + b.n + '/' + b.d + '}');
      chips.appendChild(c); return c;
    });
    box.appendChild(promptBox(cfg, {}));
    box.appendChild(h('div', { class: 'muted small' }, t('w.pickFraction')));
    box.appendChild(chips); box.appendChild(svg); box.appendChild(slider); box.appendChild(cap);

    function draw() {
      var b = cfg.bases[bi];
      clear(svg);
      chipEls.forEach(function (c, i) { c.className = 'chip' + (i === bi ? ' on' : ''); });
      svg.appendChild(svgText(10, 15, t('w.original') + '  ' + b.n + '/' + b.d));
      MB.drawBar(svg, { x: 10, y: 22, w: 300, h: 46, parts: b.d, segs: [{ n: b.n, c: 0 }] });
      svg.appendChild(svgText(10, 100, t('w.afterCut') + '  ' + (b.n * k) + '/' + (b.d * k)));
      MB.drawBar(svg, { x: 10, y: 108, w: 300, h: 46, parts: b.d * k, segs: [{ n: b.n * k, c: 0 }], every: k > 1 ? k : null });
      var lx = 10 + 300 * b.n / b.d;
      svg.appendChild(s('line', { x1: lx, x2: lx, y1: 20, y2: 156, stroke: '#E4577F', 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }));
      MB.html(cap, '<span class="bigfr">{' + b.n + '/' + b.d + '} = {' + (b.n * k) + '/' + (b.d * k) + '}</span>' + (k > 1 ? ' <span class="capt">' + t('w.sameAmount') + '</span>' : ''));
      if (k > 1) seen[bi + ':' + k] = 1;
      var have = Object.keys(seen).length, need = cfg.minActions || 3;
      if (have >= need) ctx.unlock(); else ctx.why('why.tries', { a: have, b: need });
    }
    draw();
  }

  function common(box, cfg, ctx) {
    var tasks = cfg.tasks || null, ti = 0, attempts = 0, solved = false;
    var N = 1, shaded = 0, seen = {}, found = false, moved = false;
    var svg = s('svg', { viewBox: '0 0 320 198', class: 'bar-svg', role: 'img' });
    var cap = h('div', { class: 'cap' }), list = h('ul', { class: 'fitlist' }), msg = h('div', { class: 'msg', role: 'status' });
    var promptEl = h('div'), taskHead = h('div', { class: 'taskhead' });
    var slider = MB.slider({ min: 1, max: cfg.max || 12, value: 1, aria: t('w.aria.pieces'),
      label: function (v) { return tn('w.samePieces', v, { n: v }); },
      onInput: function (v) { N = v; shaded = 0; moved = true; draw(); } });
    var checkBtn = tasks ? h('button', { class: 'btn pri', type: 'button', onclick: check }, t('w.check')) : null;
    var nextBtn = h('button', { class: 'btn ok', type: 'button', hidden: true, onclick: nextTask }, t('w.nextTask'));
    box.appendChild(promptEl); box.appendChild(taskHead); box.appendChild(svg); box.appendChild(slider);
    box.appendChild(list); box.appendChild(cap); box.appendChild(msg);
    if (checkBtn) box.appendChild(h('div', { class: 'row' }, checkBtn, nextBtn));

    function rows() { return tasks ? tasks[ti].rows : cfg.rows; }
    function valid(r) { return N % r.d === 0; }
    function bothValid() { return rows().every(valid); }
    function total() { return rows().reduce(function (a, r) { return a + r.n * N / r.d; }, 0); }
    var SUMY = 138;

    MB.pointerPick(svg, function (p, isDown) {
      if (!tasks || solved || !bothValid()) return;
      if (p.vy < SUMY - 14 || p.vy > SUMY + 56) return;
      var idx = clamp(Math.floor((p.vx - 10) / (300 / N)), 0, N - 1), m = idx + 1;
      if (isDown && m === shaded) m = idx;
      if (m !== shaded) { shaded = m; draw(); }
    });

    function draw() {
      clear(svg); list.innerHTML = '';
      var rs = rows();
      rs.forEach(function (r, i) {
        var y = 22 + i * 58, ok = valid(r);
        svg.appendChild(svgText(10, y - 6, r.n + '/' + r.d + (cfg.unit || ' m') + (ok && N !== r.d ? '  =  ' + (r.n * N / r.d) + '/' + N : '')));
        if (ok) MB.drawBar(svg, { x: 10, y: y, w: 300, h: 36, parts: N, segs: [{ n: r.n * N / r.d, c: i }], every: N / r.d > 1 ? N / r.d : null });
        else MB.drawBar(svg, { x: 10, y: y, w: 300, h: 36, parts: r.d, segs: [{ n: r.n, c: i }], dim: true });
        // no red cross before the child has touched the slider
        if (moved) list.appendChild(MB.hx('li', { class: ok ? 'ok' : 'no' }, ok ? tn('w.fits', N, { f: '{' + r.n + '/' + r.d + '}', n: N }) : tn('w.nofit', N, { f: '{' + r.n + '/' + r.d + '}', n: N })));
      });
      if (!moved) list.appendChild(h('li', null, t('w.moveSlider')));
      svg.appendChild(svgText(10, SUMY - 6, t('w.total')));
      var bv = bothValid();
      if (bv && !tasks) {
        MB.drawBar(svg, { x: 10, y: SUMY, w: 300, h: 36, parts: N, segs: rs.map(function (r, i) { return { n: r.n * N / r.d, c: i }; }) });
        var a = rs[0].n * N / rs[0].d, b = rs[1].n * N / rs[1].d;
        MB.html(cap, '<span class="bigfr">{' + a + '/' + N + '} + {' + b + '/' + N + '} = {' + (a + b) + '/' + N + '}</span>');
        found = true;
      } else if (bv) {
        MB.drawBar(svg, { x: 10, y: SUMY, w: 300, h: 36, parts: N, segs: [{ n: shaded, c: 2 }] });
        MB.html(cap, '<div class="muted">' + t('w.colourTotal') + '</div>');
      } else {
        svg.appendChild(s('rect', { x: 10, y: SUMY, width: 300, height: 36, rx: 8, fill: '#F4EFE3', stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '6 5' }));
        svg.appendChild(svgText(160, SUMY + 23, t('w.needSame'), { anchor: 'middle', size: 12 }));
        MB.html(cap, '');
      }
      if (!tasks) {
        seen[N] = 1;
        var have = Object.keys(seen).length, need = cfg.minActions || 4;
        if (found && have >= need) ctx.unlock(); else ctx.why('why.tries', { a: Math.min(have, need), b: need });
      }
    }

    function showTask() {
      var rs = rows();
      MB.html(promptEl, ''); promptEl.appendChild(promptBox(cfg, { a: rs[0].n + '/' + rs[0].d, b: rs[1].n + '/' + rs[1].d }));
      taskHead.textContent = t('w.taskN', { i: ti + 1, n: tasks.length });
      N = 1; shaded = 0; attempts = 0; solved = false; moved = false; slider.setValue(1); slider.setDisabled(false);
      setMsg(msg, '', ''); nextBtn.hidden = true; checkBtn.hidden = false;
      ctx.lock('why.check');
      draw();
      /* B-069: keep Check & slider visible above the fixed lesson footer on short 320px/360px phones */
      setTimeout(function () { if (checkBtn && checkBtn.isConnected) MB.reveal(checkBtn); }, 60);
    }
    function nextTask() { ti++; showTask(); }
    function check() {
      if (!bothValid()) { attempts++; setMsg(msg, 'warn', hintText(cfg, 'common', {})); return; }
      if (shaded === total()) {
        ctx.score(attempts === 0); MB.vibrate(20); solved = true; slider.setDisabled(true);
        var rs = rows(), a = rs[0].n * N / rs[0].d, b = rs[1].n * N / rs[1].d;
        setMsg(msg, 'ok', t('w.great') + ' {' + a + '/' + N + '} + {' + b + '/' + N + '} = {' + (a + b) + '/' + N + '}');
        checkBtn.hidden = true;
        if (ti < tasks.length - 1) offerNext(ctx, nextBtn, t('w.nextTask'), nextTask); else ctx.unlock();
      } else { attempts++; setMsg(msg, 'warn', hintText(cfg, 'sum', {})); }
    }

    if (tasks) showTask();
    else { promptEl.appendChild(promptBox(cfg, {})); draw(); }
  }

  /* ---- grid: area model for "a fraction of a fraction" ---- */
  W.grid = function (box, cfg, ctx) {
    var tasks = cfg.tasks || null, ti = 0, attempts = 0, solved = false, seen = {}, everOverlap = false;
    var q = 4, sr = 3, p = 0, r = 0, layer = 'a';
    var svg = s('svg', { viewBox: '0 0 320 284', class: 'grid-svg', role: 'img' });
    var cap = h('div', { class: 'cap' }), msg = h('div', { class: 'msg', role: 'status' });
    var promptEl = h('div'), taskHead = h('div', { class: 'taskhead' });
    var chA = h('button', { class: 'chip layer-a', type: 'button', onclick: function () { layer = 'a'; draw(); } }, t('w.across'));
    var chD = h('button', { class: 'chip layer-d', type: 'button', onclick: function () { layer = 'd'; draw(); } }, t('w.down'));
    // one compact row under the grid and its result line, so the child sees what they change (B-011)
    var sq = MB.numstep({ min: 1, max: 6, value: q, label: t('w.lblAcross'), onChange: function (v) { q = v; p = Math.min(p, q); draw(); } });
    var ss = MB.numstep({ min: 1, max: 6, value: sr, label: t('w.lblDown'), onChange: function (v) { sr = v; r = Math.min(r, sr); draw(); } });
    var checkBtn = tasks ? h('button', { class: 'btn pri', type: 'button', onclick: check }, t('w.check')) : null;
    var nextBtn = h('button', { class: 'btn ok', type: 'button', hidden: true, onclick: nextTask }, t('w.nextTask'));
    box.appendChild(promptEl); box.appendChild(taskHead);
    box.appendChild(h('div', { class: 'chips' }, chA, chD));
    box.appendChild(svg); box.appendChild(cap); box.appendChild(msg); box.appendChild(h('div', { class: 'steppers' }, sq, ss));
    if (checkBtn) box.appendChild(h('div', { class: 'row' }, checkBtn, nextBtn));
    var GX = 40, GY = 22, GS = 240;

    MB.pointerPick(svg, function (pt, isDown) {
      if (solved) return;
      if (pt.vx < GX - 10 || pt.vx > GX + GS + 10 || pt.vy < GY - 10 || pt.vy > GY + GS + 10) return;
      if (layer === 'a') {
        var m = clamp(Math.floor((pt.vx - GX) / (GS / q)), 0, q - 1) + 1;
        if (isDown && m === p) m = m - 1;
        if (m !== p) { p = m; draw(); }
      } else {
        var n = clamp(Math.floor((pt.vy - GY) / (GS / sr)), 0, sr - 1) + 1;
        if (isDown && n === r) n = n - 1;
        if (n !== r) { r = n; draw(); }
      }
    });

    function draw() {
      clear(svg);
      chA.className = 'chip layer-a' + (layer === 'a' ? ' on' : '');
      chD.className = 'chip layer-d' + (layer === 'd' ? ' on' : '');
      MB.drawGrid(svg, { x: GX, y: GY, w: GS, h: GS, q: q, s: sr, p: p, r: r });
      if (p > 0 && r > 0) {
        MB.html(cap, '<span class="bigfr">{' + r + '/' + sr + '} ' + t('w.of') + ' {' + p + '/' + q + '} = {' + (p * r) + '/' + (q * sr) + '}</span>' +
          '<div class="capt">' + t('w.cellsNote', { a: p * r, b: q * sr, p: p, r: r, q: q, s: sr }) + '</div>');
        everOverlap = true;
      } else if (p > 0) MB.html(cap, '<span class="bigfr">{' + p + '/' + q + '}</span> <span class="capt">' + t('w.nowDown') + '</span>');
      else MB.html(cap, '<div class="muted">' + t('w.gridHint') + '</div>');
      if (!tasks) {
        seen[q + ',' + sr + ',' + p + ',' + r] = 1;
        var have = Object.keys(seen).length, need = cfg.minActions || 6;
        if (have >= need && everOverlap) ctx.unlock();
        else if (have < need) ctx.why('why.tries', { a: have, b: need });
        else ctx.why('why.overlap');
      }
    }

    function vars() {
      var tk = tasks[ti];
      return { an: tk.a.n, ad: tk.a.d, bn: tk.b.n, bd: tk.b.d };
    }
    function showTask() {
      MB.html(promptEl, ''); promptEl.appendChild(promptBox(cfg, vars()));
      taskHead.textContent = t('w.taskN', { i: ti + 1, n: tasks.length });
      q = 4; sr = 3; p = 0; r = 0; layer = 'a'; attempts = 0; solved = false;
      sq.setValue(q); ss.setValue(sr); sq.setDisabled(false); ss.setDisabled(false);
      setMsg(msg, '', ''); nextBtn.hidden = true; checkBtn.hidden = false;
      ctx.lock('why.check');
      draw();
    }
    function nextTask() { ti++; showTask(); }
    function check() {
      var tk = tasks[ti];
      if (q !== tk.a.d || p !== tk.a.n) { attempts++; setMsg(msg, 'warn', hintText(cfg, 'across', vars())); return; }
      if (sr !== tk.b.d || r !== tk.b.n) { attempts++; setMsg(msg, 'warn', hintText(cfg, 'down', vars())); return; }
      ctx.score(attempts === 0); MB.vibrate(20); solved = true; sq.setDisabled(true); ss.setDisabled(true);
      setMsg(msg, 'ok', t('w.great') + ' {' + (p * r) + '/' + (q * sr) + '}');
      checkBtn.hidden = true;
      if (ti < tasks.length - 1) offerNext(ctx, nextBtn, t('w.nextTask'), nextTask); else ctx.unlock();
    }

    if (tasks) showTask();
    else { promptEl.appendChild(promptBox(cfg, {})); draw(); }
  };

  /* ---- fill: "write it in symbols" chain of small fill-in-the-blank steps ---- */
  W.fill = function (box, cfg, ctx) {
    var idx = 0, attempts = 0;
    var holder = h('div', { class: 'fill' });
    box.appendChild(holder);

    function show() {
      holder.innerHTML = '';
      var it = cfg.items[idx], vals = it.ans.map(function () { return null; }), solved = false;
      holder.appendChild(h('div', { class: 'taskhead' }, t('w.stepN', { i: idx + 1, n: cfg.items.length })));
      if (it.say) holder.appendChild(MB.hx('p', { class: 'say' }, L(it.say)));
      if (it.pic) holder.appendChild(MB.pic(it.pic));
      var exprEl = h('div', { class: 'expr' });
      exprEl.innerHTML = fx(it.expr).replace(/\?/g, '<span class="blank">?</span>');
      holder.appendChild(exprEl);
      var blanks = exprEl.querySelectorAll('.blank');
      var steppers = h('div', { class: 'steppers' }), stEls = [];
      it.ans.forEach(function (a, bi) {
        var st = MB.stepper({ label: it.labels && it.labels[bi] ? L(it.labels[bi]) : t('w.number'), min: 0, max: 99, start: it.start != null ? it.start : 1, jump: a >= 10,   // never start at (or near) the answer: the first tap must not give it away (Dec 2026)

          onChange: function (v) { vals[bi] = v; blanks[bi].textContent = v; blanks[bi].className = 'blank filled'; } });
        stEls.push(st); steppers.appendChild(st);
      });
      holder.appendChild(steppers);
      var msg = h('div', { class: 'msg', role: 'status' });
      var checkBtn = h('button', { class: 'btn pri', type: 'button' }, t('w.check'));
      var nextBtn = h('button', { class: 'btn ok', type: 'button', hidden: true }, t('w.nextStep'));
      holder.appendChild(msg); holder.appendChild(h('div', { class: 'row' }, checkBtn, nextBtn));
      attempts = 0;
      ctx.lock('why.fill');
      checkBtn.addEventListener('click', function () {
        var ok = vals.every(function (v, i) { return v === it.ans[i]; });
        if (ok) {
          ctx.score(attempts === 0); MB.vibrate(20); solved = true;
          setMsg(msg, 'ok', t('w.great'));
          checkBtn.hidden = true; stEls.forEach(function (e) { e.setDisabled(true); });
          if (idx < cfg.items.length - 1) offerNext(ctx, nextBtn, t('w.nextStep'), goNext);
          else {
            if (cfg.note) holder.appendChild(MB.hx('div', { class: 'note' }, L(cfg.note)));
            ctx.unlock();
          }
        } else {
          attempts++; MB.vibrate(8);
          setMsg(msg, 'warn', it.hint ? L(it.hint) : t('w.tryAgain'));
        }
      });
      nextBtn.addEventListener('click', goNext);
    }
    function goNext() { idx++; show(); }
    show();
  };

  /* ---- methods: three ways to see the same idea, stepped one tap at a time ---- */
  W.methods = function (box, cfg, ctx) {
    var items = cfg.items, cur = 0, step = 0, done = {};
    var vizs = items.map(function (it) { return viz[it.viz.kind](it.viz); });
    var tabs = h('div', { class: 'tabs3', role: 'tablist' });
    var stage = h('div', { class: 'vizbox' }), capEl = h('div', { class: 'vizcap', 'aria-live': 'polite' });
    var btn = h('button', { class: 'btn pri', type: 'button', onclick: advance });
    var allBtn = h('button', { class: 'btn', type: 'button', onclick: function () {
      var v = vizs[cur];
      step = v.frames - 1;
      done[cur] = true;
      render();
    } }, MB.lang === 'hi' ? 'सब दिखाओ' : 'Show all');
    var tabEls = items.map(function (it, i) {
      var b = h('button', { class: 'tab3', type: 'button', role: 'tab', onclick: function () { cur = i; step = 0; render(); } }, MB.icon(it.viz.kind), h('span', null, L(it.name)));
      tabs.appendChild(b); return b;
    });
    box.appendChild(h('div', { class: 'wprompt' }, t('w.threeWays')));
    box.appendChild(tabs); box.appendChild(stage); box.appendChild(capEl); box.appendChild(h('div', { class: 'row' }, btn, allBtn));

    function render() {
      var v = vizs[cur], it = items[cur];
      stage.innerHTML = ''; stage.appendChild(v.el);
      v.render(step);
      var cp = it.captions && it.captions[step];
      MB.html(capEl, cp ? L(cp) : '');
      var last = step >= v.frames - 1;
      if (last) done[cur] = true;
      allBtn.hidden = last;
      tabEls.forEach(function (b, i) {
        b.className = 'tab3' + (i === cur ? ' on' : '') + (done[i] ? ' done' : '');
        b.setAttribute('aria-selected', i === cur ? 'true' : 'false');
      });
      var allDone = items.every(function (x, i) { return done[i]; });
      if (allDone) ctx.unlock();
      else ctx.why('why.ways', { a: items.filter(function (x, i) { return done[i]; }).length, b: items.length });
      if (!last) btn.textContent = t('w.nextStepArrow');
      else if (cur < items.length - 1) btn.textContent = t('w.nextWay');
      else btn.textContent = t('w.replay');
    }
    function advance() {
      var v = vizs[cur];
      if (step < v.frames - 1) step++;
      else if (cur < items.length - 1) { cur++; step = 0; }
      else step = 0;
      render();
    }
    render();
  };
})();
