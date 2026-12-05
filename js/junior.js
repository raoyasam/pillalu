/* MathBridge Junior: picture-first maths games for Classes 1 to 5, with sound effects, animations and "bridges"
   that link each idea to the one before it and the one after it. No reading voice (owner decision, 27 Nov 2026).
   Loaded after roles.js. Everything runs on the phone: sounds are made with Web Audio (no files), and progress is saved in the same local state as the rest
   of the app (state.junior). No network, no third-party code. Plain ES5. */
(function () {
  'use strict';
  var MB = window.MB, A = MB.app, h = MB.h, s = MB.s, L = MB.L, V = A.VIEWS;
  function T(en, hi) { return { en: en, hi: hi }; }
  function R(n) { return Math.floor(Math.random() * n); }
  function ri(a, b) { return a + R(b - a + 1); }
  function pick(a) { return a[R(a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R(i + 1), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fmt(n) { return n >= 10000 ? Number(n).toLocaleString('en-IN') : String(n); }
  function txt(o) { return L(o); }

  /* ================= saved progress ================= */
  function J() {
    var st = A.st(), j = st.junior;
    if (!j || typeof j !== 'object' || Array.isArray(j)) j = st.junior = {};
    if (!j.p || typeof j.p !== 'object' || Array.isArray(j.p)) j.p = {};
    if (typeof j.sound !== 'boolean') j.sound = true;
    if (typeof j.story !== 'boolean') j.story = true;   // open the story before a game the child has never seen
    if (!j.seen || typeof j.seen !== 'object' || Array.isArray(j.seen)) j.seen = {};
    if (j.p.c3_money) {   // Dec 2026: "Shopping and change" became part of NCERT Ch 12 "Give and take" (c3_addsub); keep the better stars
      var o = j.p.c3_money, n = j.p.c3_addsub || { b: 0, n: 0 };
      n.b = Math.max(n.b || 0, o.b || 0); n.n = (n.n || 0) + (o.n || 0); if (!n.at) n.at = o.at; j.p.c3_addsub = n; delete j.p.c3_money;
    }
    return j;
  }
  function best(id) { var e = J().p[id]; return e && e.b >= 0 && e.b <= 3 ? Math.floor(e.b) : 0; }
  function isJunior() { var c = A.st().cls; return A.st().role === 'student' && c >= 1 && c <= 5; }

  /* ================= sound (Web Audio, made on the fly, no files) ================= */
  var ac = null;
  // iPhone/iPad: web sounds are muted by the silent switch unless the page asks for "playback" audio (Safari 16.4+)
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  function actx() {
    if (!J().sound) return null;
    if (!ac) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { ac = new C(); } catch (e) { return null; } }
    if (ac.state !== 'running' && ac.resume) { try { var pr = ac.resume(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} }
    return ac;
  }
  /* Phones only allow sound after a tap, and the audio must be started inside that tap. Every tap or key press
     (re)starts it with a silent sample, so sound also comes back after a phone call or switching apps. */
  function unlockAudio() {
    var c = actx(); if (!c) return;
    try { var b = c.createBuffer(1, 1, 22050), src = c.createBufferSource(); src.buffer = b; src.connect(c.destination); src.start(0); } catch (e) {}
  }
  ['touchend', 'pointerup', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, unlockAudio, { capture: true, passive: true }); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && ac && ac.state !== 'running' && ac.resume) { try { ac.resume().catch(function () {}); } catch (e) {} } });
  function tone(f, t0, dur, type, vol) {
    var c = actx(); if (!c) return;
    try {
      var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.18, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) {}
  }
  /* a pitch slide (for the soft "bonk" of a wrong answer and the "boing" of a hop) */
  function glide(f1, f2, t0, dur, type, vol) {
    var c = actx(); if (!c) return;
    try {
      var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
      o.type = type || 'sine'; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) {}
  }
  /* a soft airy "whoosh" made from filtered noise (new question sliding in) */
  var noiseBuf = null;
  function whoosh(vol) {
    var c = actx(); if (!c) return;
    try {
      if (!noiseBuf) { noiseBuf = c.createBuffer(1, Math.floor(c.sampleRate * 0.4), c.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      var src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
      src.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = 1.2;
      f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2400, t + 0.3);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.06, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      src.connect(f); f.connect(g); g.connect(c.destination); src.start(t); src.stop(t + 0.4);
    } catch (e) {}
  }
  var SFX = {
    tap: function () { tone(700, 0, 0.07, 'triangle', 0.12); },
    pop: function () { tone(520, 0, 0.06, 'sine', 0.14); tone(880, 0.04, 0.07, 'sine', 0.1); },
    /* counting tick: each tap one step higher, so counting sounds like climbing a ladder */
    tick: function (n) { var f = 392 * Math.pow(2, Math.min(n || 0, 24) / 12); tone(f, 0, 0.09, 'triangle', 0.14); tone(f * 2, 0.02, 0.06, 'sine', 0.05); },
    sparkle: function () { for (var i = 0; i < 7; i++) tone(1600 + Math.random() * 1800, i * 0.045, 0.12, 'sine', 0.05); tone(2093, 0.3, 0.35, 'sine', 0.05); },
    good: function () { tone(523, 0, 0.14, 'triangle'); tone(659, 0.09, 0.14, 'triangle'); tone(784, 0.18, 0.26, 'triangle'); SFX.sparkle(); },
    bad: function () { glide(260, 150, 0, 0.28, 'triangle', 0.13); },
    hint: function () { tone(587, 0, 0.18, 'sine', 0.1); tone(523, 0.16, 0.26, 'sine', 0.09); },
    whoosh: function () { whoosh(0.05); },
    drop: function () { glide(900, 420, 0, 0.12, 'sine', 0.12); },
    hop: function () { glide(300, 700, 0, 0.16, 'sine', 0.12); },
    streak: function (k) { for (var i = 0; i < Math.min(k, 5); i++) tone(784 * Math.pow(2, i * 4 / 12), 0.25 + i * 0.07, 0.14, 'triangle', 0.1); },
    star: function (i) { tone(880 + (i || 0) * 220, 0, 0.18, 'sine', 0.14); tone(1320 + (i || 0) * 220, 0.06, 0.2, 'sine', 0.08); SFX.sparkle(); },
    win: function () { [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) { tone(f, i * 0.11, i === 5 ? 0.5 : 0.16, 'triangle', 0.16); }); setTimeout(SFX.sparkle, 650); }
  };

  /* Recorded voice (js/voice.js, owner decision 28 Nov 2026): js/voice.js decides what plays by itself; generated questions are never spoken. */
  function speak(str, delay, kind) { if (MB.voice) MB.voice.say(str, delay, kind); }


  /* ================= small visual pieces ================= */
  var EM = [['🍎', 'apples', 'सेब'], ['🍊', 'oranges', 'संतरे'], ['🐟', 'fish', 'मछलियाँ', 1], ['⭐', 'stars', 'तारे'], ['🎈', 'balloons', 'गुब्बारे'],
    ['🚗', 'cars', 'गाड़ियाँ', 1], ['🐱', 'cats', 'बिल्लियाँ', 1], ['🌸', 'flowers', 'फूल'], ['🍬', 'sweets', 'टॉफ़ियाँ', 1], ['🐥', 'chicks', 'चूज़े'],
    ['🦋', 'butterflies', 'तितलियाँ', 1], ['🍌', 'bananas', 'केले']];
  function kitne(e) { return e[3] ? 'कितनी' : 'कितने'; }

  function mascot(extra) {
    var pts = [];
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 21 : 46; pts.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (55 + r * Math.sin(a)).toFixed(1)); }
    return s('svg', { viewBox: '0 0 100 100', class: 'jmascot ' + (extra || ''), 'aria-hidden': 'true' },
      s('polygon', { points: pts.join(' '), fill: '#FFC53D', stroke: '#E08A00', 'stroke-width': 4, 'stroke-linejoin': 'round' }),
      s('circle', { cx: 41, cy: 52, r: 5, fill: '#1F2340' }), s('circle', { cx: 59, cy: 52, r: 5, fill: '#1F2340' }),
      s('circle', { cx: 42.5, cy: 50.5, r: 1.6, fill: '#fff' }), s('circle', { cx: 60.5, cy: 50.5, r: 1.6, fill: '#fff' }),
      s('circle', { cx: 34, cy: 61, r: 4, fill: '#F59AB0', opacity: 0.8 }), s('circle', { cx: 66, cy: 61, r: 4, fill: '#F59AB0', opacity: 0.8 }),
      s('path', { d: 'M42 62 Q50 70 58 62', fill: 'none', stroke: '#1F2340', 'stroke-width': 3, 'stroke-linecap': 'round' }));
  }

  /* objects a child can tap to count: each tap numbers it, says the number and pops */
  function objs(e, n, tappable, extraCls) {
    var box = h('div', { class: 'jobjs' + (extraCls ? ' ' + extraCls : '') }), cnt = 0;
    for (var i = 0; i < n; i++) (function (i) {
      var el = tappable
        ? h('button', { class: 'jo', type: 'button', style: 'animation-delay:' + (i * 40) + 'ms', 'aria-label': String(i + 1) }, e)
        : h('span', { class: 'jo', style: 'animation-delay:' + (i * 40) + 'ms', 'aria-hidden': 'true' }, e);
      if (tappable) el.addEventListener('click', function () {
        if (el.getAttribute('data-n')) return;
        cnt++; el.setAttribute('data-n', cnt); el.classList.add('counted'); SFX.tick(cnt);
      });
      box.appendChild(el);
    })(i);
    return box;
  }
  function tenFrame(n) {
    var g = s('svg', { viewBox: '0 0 260 110', class: 'jsvg', role: 'img', 'aria-label': String(n) });
    for (var i = 0; i < 10; i++) {
      var x = 10 + (i % 5) * 50, y = 8 + Math.floor(i / 5) * 50;
      g.appendChild(s('rect', { x: x, y: y, width: 46, height: 46, rx: 6, fill: '#fff', stroke: '#857852', 'stroke-width': 2 }));
      if (i < n) g.appendChild(s('circle', { cx: x + 23, cy: y + 23, r: 16, fill: '#E4577F', class: 'jpopin', style: 'animation-delay:' + i * 60 + 'ms' }));
    }
    return g;
  }
  function blocks(hh, tt, oo) {
    var w = h('div', { class: 'jblocks', 'aria-hidden': 'true' });
    for (var i = 0; i < hh; i++) w.appendChild(h('span', { class: 'bh' }));
    for (i = 0; i < tt; i++) w.appendChild(h('span', { class: 'bt' }));
    var ones = h('span', { class: 'bos' });
    for (i = 0; i < oo; i++) ones.appendChild(h('span', { class: 'bo' }));
    if (oo) w.appendChild(ones);
    return w;
  }
  function dots(rows, cols) {
    var c = cols > 8 ? 20 : 26, g = s('svg', { viewBox: '0 0 ' + (cols * c + 8) + ' ' + (rows * c + 8), class: 'jsvg jdots', role: 'img', 'aria-label': rows + ' × ' + cols });
    for (var r = 0; r < rows; r++) for (var k = 0; k < cols; k++)
      g.appendChild(s('circle', { cx: 4 + c / 2 + k * c, cy: 4 + c / 2 + r * c, r: c * 0.36, fill: r % 2 ? '#19B6C8' : '#4B3FD8', class: 'jpopin', style: 'animation-delay:' + (r * 70) + 'ms' }));
    return g;
  }
  function shapeSVG(kind, color) {
    var g = s('svg', { viewBox: '0 0 100 100', class: 'jshape', 'aria-hidden': 'true' }), f = color || '#19B6C8', st = { fill: f, stroke: '#1F2340', 'stroke-width': 3, 'stroke-linejoin': 'round' };
    function poly(n, rot) { var p = []; for (var i = 0; i < n; i++) { var a = (rot || -Math.PI / 2) + i * 2 * Math.PI / n; p.push((50 + 40 * Math.cos(a)).toFixed(1) + ',' + (52 + 40 * Math.sin(a)).toFixed(1)); } return p.join(' '); }
    var at = {};
    for (var k in st) at[k] = st[k];
    if (kind === 'circle') { at.cx = 50; at.cy = 50; at.r = 40; g.appendChild(s('circle', at)); }
    else if (kind === 'square') { at.x = 14; at.y = 14; at.width = 72; at.height = 72; g.appendChild(s('rect', at)); }
    else if (kind === 'rectangle') { at.x = 6; at.y = 26; at.width = 88; at.height = 50; g.appendChild(s('rect', at)); }
    else if (kind === 'triangle') { at.points = '50,10 92,88 8,88'; g.appendChild(s('polygon', at)); }
    else if (kind === 'pentagon') { at.points = poly(5); g.appendChild(s('polygon', at)); }
    else if (kind === 'hexagon') { at.points = poly(6, 0); g.appendChild(s('polygon', at)); }
    return g;
  }
  var SHAPES = {
    circle: [T('circle', 'गोला'), 0], triangle: [T('triangle', 'त्रिभुज'), 3], square: [T('square', 'वर्ग'), 4],
    rectangle: [T('rectangle', 'आयत'), 4], pentagon: [T('pentagon', 'पंचभुज'), 5], hexagon: [T('hexagon', 'षट्भुज'), 6]
  };
  function clockSVG(hh, mm) {
    var g = s('svg', { viewBox: '0 0 120 120', class: 'jsvg jclock', role: 'img', 'aria-label': hh + ':' + pad(mm) });
    g.appendChild(s('circle', { cx: 60, cy: 60, r: 55, fill: '#fff', stroke: '#1F2340', 'stroke-width': 4 }));
    for (var i = 1; i <= 12; i++) {
      var a = i * Math.PI / 6;
      g.appendChild(s('text', { x: (60 + 43 * Math.sin(a)).toFixed(1), y: (60 - 43 * Math.cos(a) + 4.5).toFixed(1), 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#1F2340' }, String(i)));
    }
    for (i = 0; i < 60; i++) {
      if (i % 5 === 0) continue;
      var b = i * Math.PI / 30;
      g.appendChild(s('line', { x1: (60 + 52 * Math.sin(b)).toFixed(1), y1: (60 - 52 * Math.cos(b)).toFixed(1), x2: (60 + 49 * Math.sin(b)).toFixed(1), y2: (60 - 49 * Math.cos(b)).toFixed(1), stroke: '#857852', 'stroke-width': 1 }));
    }
    function hand(len, ang, w, col) { return s('line', { x1: 60, y1: 60, x2: (60 + len * Math.sin(ang)).toFixed(1), y2: (60 - len * Math.cos(ang)).toFixed(1), stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }); }
    g.appendChild(hand(28, ((hh % 12) + mm / 60) * Math.PI / 6, 6, '#E4577F'));
    g.appendChild(hand(42, mm * Math.PI / 30, 4, '#4B3FD8'));
    g.appendChild(s('circle', { cx: 60, cy: 60, r: 4, fill: '#1F2340' }));
    return g;
  }
  function slicePath(i, n, cx, cy, r) {
    if (n === 1) return 'M' + (cx - r) + ' ' + cy + ' a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0 a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0';
    var a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n;
    return 'M' + cx + ' ' + cy + ' L' + (cx + r * Math.cos(a0)).toFixed(2) + ' ' + (cy + r * Math.sin(a0)).toFixed(2) +
      ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + (cx + r * Math.cos(a1)).toFixed(2) + ' ' + (cy + r * Math.sin(a1)).toFixed(2) + ' Z';
  }
  function roti(n, shaded, onTap) {
    var g = s('svg', { viewBox: '0 0 120 120', class: 'jsvg jroti' + (onTap ? ' tap' : ''), role: onTap ? 'group' : 'img', 'aria-label': shaded + ' / ' + n });
    for (var i = 0; i < n; i++) (function (i) {
      var p = s('path', { d: slicePath(i, n, 60, 60, 54), fill: i < shaded ? '#FFB020' : '#FFF3D6', stroke: '#8A5A00', 'stroke-width': 2.5 });
      if (onTap) { p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button'); p.addEventListener('click', function () { onTap(i, p); }); p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(i, p); } }); }
      g.appendChild(p);
    })(i);
    return g;
  }
  function bar(parts, shaded, equal) {
    var g = s('svg', { viewBox: '0 0 200 60', class: 'jsvg jbar', 'aria-hidden': 'true' }), x = 4;
    var widths = [];
    if (equal) for (var i = 0; i < parts; i++) widths.push(192 / parts);
    else { widths = [120, 72]; }
    widths.forEach(function (w, i) { g.appendChild(s('rect', { x: x, y: 6, width: w, height: 48, fill: i < shaded ? '#19B6C8' : '#fff', stroke: '#1F2340', 'stroke-width': 3 })); x += w; });
    return g;
  }
  function coin(v) {
    var note = v >= 10 && v !== 10 || v === 100;
    var g = s('svg', { viewBox: note ? '0 0 90 50' : '0 0 54 54', class: 'jsvg jcoin' + (note ? ' note' : ''), 'aria-hidden': 'true' });
    if (note) {
      g.appendChild(s('rect', { x: 2, y: 2, width: 86, height: 46, rx: 6, fill: v === 20 ? '#C9E8A6' : v === 50 ? '#B9E4F0' : '#E6C9F0', stroke: '#3B5B2A', 'stroke-width': 2 }));
      g.appendChild(s('text', { x: 45, y: 33, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#1F2340' }, '₹' + v));
    } else {
      g.appendChild(s('circle', { cx: 27, cy: 27, r: 24, fill: v === 10 ? '#E9C46A' : v === 5 ? '#F4D58D' : '#D9D9D9', stroke: '#8A6A1E', 'stroke-width': 3 }));
      g.appendChild(s('text', { x: 27, y: 34, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 800, fill: '#1F2340' }, '₹' + v));
    }
    return g;
  }
  function row() { var r = h('div', { class: 'jrow' }); for (var i = 0; i < arguments.length; i++) if (arguments[i] != null) r.appendChild(typeof arguments[i] === 'string' ? h('span', { class: 'jsign' }, arguments[i]) : arguments[i]); return r; }
  function bigText(str) { return MB.hx('div', { class: 'jbig' }, str); }

  /* numeric answer choices near the answer; the picks never repeat and never go below min */
  function numOpts(ans, spread, min, cnt, extra) {
    cnt = cnt || 4; min = min == null ? 0 : min; spread = Math.max(2, spread);
    var o = [ans], tries = 0;
    (extra || []).forEach(function (v) { if (o.length < cnt && v >= min && o.indexOf(v) < 0) o.push(v); });
    while (o.length < cnt && tries < 80) { tries++; var v = ans + ri(-spread, spread); if (v >= min && o.indexOf(v) < 0) o.push(v); }
    for (var k = 1; o.length < cnt; k++) { if (o.indexOf(ans + k) < 0) o.push(ans + k); }
    return shuffle(o);
  }
  function Q(say, pic, opts, ans, why, more) {
    var q = { say: say, pic: pic, opts: opts, ans: ans, why: why };
    for (var k in (more || {})) q[k] = more[k];
    return q;
  }

  /* ================= question makers (each returns one fresh question) ================= */
  var GEN = {};

  GEN.count = function (lv) {
    var e = pick(EM), n = ri(lv > 1 ? 4 : 1, lv > 1 ? 20 : 10);
    return Q(T('How many ' + e[1] + '? Tap each one to count.', kitne(e) + ' ' + e[2] + ' हैं? हर एक को छूकर गिनो।'), objs(e[0], n, true),
      numOpts(n, 3, 1, 3), n, T('Touch and count each one: there are ' + n + '.', 'एक-एक छूकर गिनो: ' + n + ' हैं।'));
  };

  GEN.compare = function () {
    var e = pick(EM), a = ri(1, 9), b = ri(1, 9); while (b === a) b = ri(1, 9);
    var more = R(2) === 0, ans = more ? (a > b ? 0 : 1) : (a < b ? 0 : 1);
    return Q(more ? T('Which side has more ' + e[1] + '?', 'किस तरफ़ ज़्यादा ' + e[2] + ' हैं?') : T('Which side has fewer ' + e[1] + '?', 'किस तरफ़ कम ' + e[2] + ' हैं?'),
      null, [0, 1], ans, T(a + ' and ' + b + ': ' + Math.max(a, b) + ' is more, ' + Math.min(a, b) + ' is fewer.', a + ' और ' + b + ': ' + Math.max(a, b) + ' ज़्यादा है, ' + Math.min(a, b) + ' कम है।'),
      { show: function (i) { return objs(e[0], i ? b : a, false, 'small'); }, label: function (i) { return String(i ? b : a); }, wide: true });
  };

  GEN.make10 = function () {
    var n = ri(1, 9);
    return Q(T('How many more to make 10?', '10 बनाने के लिए और कितने चाहिए?'), tenFrame(n), numOpts(10 - n, 2, 1, 3), 10 - n,
      T(n + ' and ' + (10 - n) + ' make 10.', n + ' और ' + (10 - n) + ' मिलकर 10 बनते हैं।'));
  };

  GEN.add = function () {
    var e = pick(EM), a = ri(1, 7), b = ri(1, 10 - a), n = a + b;
    return Q(T(a + ' ' + e[1] + ' and ' + b + ' more. How many in all?', a + ' ' + e[2] + ' और ' + b + ' और। कुल ' + kitne(e) + ' हैं?'),
      row(objs(e[0], a, false), '+', objs(e[0], b, false, 'pink')), numOpts(n, 3, 1, 3), n, T(a + ' + ' + b + ' = ' + n, a + ' + ' + b + ' = ' + n));
  };

  GEN.sub = function () {
    var e = pick(EM), a = ri(3, 10), b = ri(1, a - 1), n = a - b, box = objs(e[0], a, false);
    var kids = box.children;
    for (var i = a - b; i < a; i++) kids[i].classList.add('away');
    return Q(T(a + ' ' + e[1] + '. ' + b + ' go away. How many are left?', a + ' ' + e[2] + '। ' + b + (e[3] ? ' चली गईं' : ' चले गए') + '। अब ' + kitne(e) + (e[3] ? ' बचीं?' : ' बचे?')),
      box, numOpts(n, 3, 0, 3), n, T(a + ' − ' + b + ' = ' + n, a + ' − ' + b + ' = ' + n));
  };

  function noCarry(a, b, add) {
    var out = 0, p = 1;
    while (a > 0 || b > 0) { var x = a % 10, y = b % 10; out += (add ? (x + y) % 10 : Math.abs(x - y)) * p; a = Math.floor(a / 10); b = Math.floor(b / 10); p *= 10; }
    return out;
  }
  GEN.addsub = function (dig) {
    var lo = Math.pow(10, dig - 1), max = Math.pow(10, dig) - 1, add = R(2) === 0, a, b, ans;
    if (add) { a = ri(lo, max - lo); b = ri(Math.max(1, Math.floor(lo / 2)), max - a); ans = a + b; }
    else { a = ri(lo * 2 > max ? lo : lo * 2, max); b = ri(Math.max(1, Math.floor(lo / 2)), a - 1); ans = a - b; }
    var bad = [noCarry(a, b, add), ans + 10, ans - 10, ans + 1, ans - 1];
    if (dig >= 3) bad.splice(1, 0, ans + 100, ans - 100);
    bad = bad.filter(function (v) { return v !== ans && v >= 0; });
    var opts = [ans]; bad.forEach(function (v) { if (opts.length < 4 && opts.indexOf(v) < 0) opts.push(v); });
    var col = h('div', { class: 'jcolumn', 'aria-hidden': 'true' }, h('div', null, fmt(a)), h('div', null, (add ? '+ ' : '− ') + fmt(b)), h('div', { class: 'line' }));
    return Q(add ? T('What is ' + fmt(a) + ' + ' + fmt(b) + '?', fmt(a) + ' + ' + fmt(b) + ' कितना होता है?') : T('What is ' + fmt(a) + ' − ' + fmt(b) + '?', fmt(a) + ' − ' + fmt(b) + ' कितना होता है?'),
      col, shuffle(opts), ans,
      add ? T('Ones under ones, tens under tens. Add from the right and carry when a column makes 10 or more: ' + fmt(ans) + '.', 'इकाई के नीचे इकाई, दहाई के नीचे दहाई। दाईं ओर से जोड़ो, 10 या ज़्यादा हो तो हासिल आगे ले जाओ: ' + fmt(ans) + '।')
        : T('Ones under ones, tens under tens. Subtract from the right and borrow when the top digit is smaller: ' + fmt(ans) + '.', 'इकाई के नीचे इकाई, दहाई के नीचे दहाई। दाईं ओर से घटाओ, ऊपर का अंक छोटा हो तो उधार लो: ' + fmt(ans) + '।'),
      { show: fmt, sp: add ? T('What is ' + a + ' plus ' + b + '?', a + ' और ' + b + ' जोड़ो तो कितना होगा?') : T('What is ' + a + ' minus ' + b + '?', a + ' में से ' + b + ' घटाओ तो कितना बचेगा?') });
  };

  GEN.place = function (dig) {
    var hh = dig >= 3 ? ri(1, 9) : 0, tt = ri(1, 9), oo = ri(0, 9), n = hh * 100 + tt * 10 + oo;
    var whyT = dig >= 3 ? T(hh + ' hundreds, ' + tt + ' tens and ' + oo + ' ones make ' + n + '.', hh + ' सैकड़े, ' + tt + ' दहाई और ' + oo + ' इकाई मिलकर ' + n + ' बनते हैं।')
      : T(tt + ' tens and ' + oo + ' ones make ' + n + '.', tt + ' दहाई और ' + oo + ' इकाई मिलकर ' + n + ' बनते हैं।');
    if (R(2) === 0) {
      var sw = oo ? (dig >= 3 ? hh * 100 + oo * 10 + tt : oo * 10 + tt) : n + 1;
      return Q(T('What number do the blocks show?', 'ब्लॉक कौन-सी संख्या दिखा रहे हैं?'), blocks(hh, tt, oo), numOpts(n, 3, 1, 4, [sw, n + 10, n - 10]), n, whyT);
    }
    // build it: small digits so it never needs many taps
    hh = dig >= 3 ? ri(1, 4) : 0; tt = ri(1, 5); oo = ri(0, 5); n = hh * 100 + tt * 10 + oo;
    var cur = { h: 0, t: 0, o: 0 }, wrap = h('div', { class: 'jbuild' }), shown = h('div', { class: 'jbig' }, '0'), pile = h('div');
    function draw() { pile.innerHTML = ''; pile.appendChild(blocks(cur.h, cur.t, cur.o)); shown.textContent = String(cur.h * 100 + cur.t * 10 + cur.o); }
    function ctl(k, label) {
      return h('div', { class: 'jctl' }, h('span', { class: 'lbl' }, label),
        h('button', { class: 'jstep', type: 'button', 'aria-label': '−' + label, onclick: function () { if (cur[k] > 0) { cur[k]--; SFX.tap(); draw(); } } }, '−'),
        h('button', { class: 'jstep', type: 'button', 'aria-label': '+' + label, onclick: function () { if (cur[k] < 9) { cur[k]++; SFX.pop(); draw(); } } }, '+'));
    }
    var ctls = h('div', { class: 'jctls' });
    if (dig >= 3) ctls.appendChild(ctl('h', '100'));
    ctls.appendChild(ctl('t', '10')); ctls.appendChild(ctl('o', '1'));
    wrap.appendChild(shown); wrap.appendChild(pile); wrap.appendChild(ctls); draw();
    var whyB = dig >= 3 ? T(n + ' is ' + hh + ' hundreds, ' + tt + ' tens and ' + oo + ' ones.', n + ' में ' + hh + ' सैकड़े, ' + tt + ' दहाई और ' + oo + ' इकाई हैं।') : T(n + ' is ' + tt + ' tens and ' + oo + ' ones.', n + ' में ' + tt + ' दहाई और ' + oo + ' इकाई हैं।');
    return Q(T('Make ' + n + ' with blocks.', 'ब्लॉक से ' + n + ' बनाओ।'), wrap, null, n, whyB, { val: function () { return cur.h * 100 + cur.t * 10 + cur.o; } });
  };

  GEN.thousands = function () {
    var v = R(3);
    if (v === 0) {
      var d = [], all = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]); d = all.slice(0, 4);
      var n = d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3], pos = R(4), dig = d[pos], val = dig * Math.pow(10, 3 - pos);
      return Q(T('In ' + n + ', what is the value of the digit ' + dig + '?', n + ' में अंक ' + dig + ' का मान क्या है?'), bigText(String(n)),
        shuffle([dig * 1000, dig * 100, dig * 10, dig]), val,
        T('The ' + dig + ' is in the ' + ['thousands', 'hundreds', 'tens', 'ones'][pos] + ' place, so it means ' + val + '.', dig + ' ' + ['हज़ार', 'सैकड़े', 'दहाई', 'इकाई'][pos] + ' के स्थान पर है, इसलिए इसका मान ' + val + ' है।'));
    }
    if (v === 1) {
      var ds = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), seen = {}, list = [];
      while (list.length < 4) { var p = shuffle(ds), m = p[0] * 1000 + p[1] * 100 + p[2] * 10 + p[3]; if (!seen[m]) { seen[m] = 1; list.push(m); } }
      var big = Math.max.apply(null, list);
      return Q(T('Which number is the biggest?', 'सबसे बड़ी संख्या कौन-सी है?'), null, list, big,
        T('Look at the thousands first, then the hundreds: ' + big + ' is the biggest.', 'पहले हज़ार का अंक देखो, फिर सैकड़े का: ' + big + ' सबसे बड़ी है।'));
    }
    var x = ri(1000, 8899), step = pick([10, 100, 1000]), up = R(2) === 0, ans = up ? x + step : x - step;
    return Q(up ? T('What is ' + step + ' more than ' + x + '?', x + ' से ' + step + ' ज़्यादा कितना है?') : T('What is ' + step + ' less than ' + x + '?', x + ' से ' + step + ' कम कितना है?'),
      bigText(String(x)), numOpts(ans, 1, 0, 4, [up ? x - step : x + step, ans + (step === 10 ? 100 : 10), ans - (step === 1000 ? 100 : step * 10)]), ans,
      T((up ? 'Add ' : 'Take away ') + step + ': ' + x + (up ? ' + ' : ' − ') + step + ' = ' + ans + '.', step + (up ? ' जोड़ो: ' : ' घटाओ: ') + x + (up ? ' + ' : ' − ') + step + ' = ' + ans + '।'));
  };

  GEN.groups = function (lv) {
    var a, b, ans;
    if (lv <= 2) {
      var e = pick(EM), g = pick([2, 3, 5]), k = ri(2, 4); ans = g * k;
      if (R(2) === 0) {
        var gw = h('div', { class: 'jgroups' });
        for (var i = 0; i < k; i++) gw.appendChild(objs(e[0], g, false, 'grp'));
        return Q(T(k + ' groups of ' + g + '. How many in all?', k + ' समूह, हर समूह में ' + g + '। कुल ' + kitne(e) + ' हैं?'), gw, numOpts(ans, g, 1, 3), ans,
          T('Count in ' + g + 's: ' + seqText(g, k) + '.', g + '-' + g + ' करके गिनो: ' + seqText(g, k) + '।'));
      }
      return Q(T('Count in ' + g + 's. What comes next?', g + '-' + g + ' करके गिनो। आगे क्या आएगा?'), bigText(seqText(g, k) + ', ?'), numOpts(g * (k + 1), g, 1, 3, [g * (k + 1) + 1]), g * (k + 1),
        T('Each time add ' + g + ': ' + g * k + ' + ' + g + ' = ' + g * (k + 1) + '.', 'हर बार ' + g + ' जोड़ो: ' + g * k + ' + ' + g + ' = ' + g * (k + 1) + '।'));
    }
    if (lv <= 4) {
      var top = lv === 3 ? 5 : 10; a = ri(2, top); b = ri(2, top); ans = a * b;
      var pic = a * b <= 60 ? dots(a, b) : bigText(a + ' × ' + b);
      return Q(T(a + ' rows of ' + b + '. How many in all? (' + a + ' × ' + b + ')', a + ' पंक्तियाँ, हर पंक्ति में ' + b + '। कुल कितने? (' + a + ' × ' + b + ')'), pic,
        numOpts(ans, 4, 1, 4, [ans + b, ans - a, a + b]), ans, T(a + ' × ' + b + ' = ' + ans + '. Count ' + a + ' rows of ' + b + '.', a + ' × ' + b + ' = ' + ans + '। ' + b + ' की ' + a + ' पंक्तियाँ गिनो।'),
        { sp: T(a + ' rows of ' + b + '. How many in all?', a + ' पंक्तियाँ, हर पंक्ति में ' + b + '। कुल कितने?') });
    }
    a = ri(12, 49); b = ri(3, 9); ans = a * b;
    var tn = Math.floor(a / 10) * 10, on = a % 10;
    var model = h('div', { class: 'jarea', 'aria-hidden': 'true' }, h('div', { class: 'p1', style: 'flex:' + tn }, tn + ' × ' + b + ' = ' + tn * b), on ? h('div', { class: 'p2', style: 'flex:' + Math.max(on, 4) }, on + ' × ' + b + ' = ' + on * b) : null);
    return Q(T('What is ' + a + ' × ' + b + '?', a + ' × ' + b + ' कितना होता है?'), model, numOpts(ans, 10, 1, 4, [tn * b + on, ans + b, ans - 10]), ans,
      T('Split ' + a + ' into ' + tn + ' and ' + on + ': ' + tn * b + ' + ' + on * b + ' = ' + ans + '.', a + ' को ' + tn + ' और ' + on + ' में बाँटो: ' + tn * b + ' + ' + on * b + ' = ' + ans + '।'),
      { sp: T('What is ' + a + ' times ' + b + '?', a + ' गुणा ' + b + ' कितना होता है?') });
  };
  function seqText(g, k) { var o = []; for (var i = 1; i <= k; i++) o.push(g * i); return o.join(', '); }

  GEN.share = function (lv) {
    if (lv === 3 && R(2) === 0) {   // halves: which is cut into 2 equal parts?
      var right = ri(0, 2), opts = [0, 1, 2];
      return Q(T('Which one is cut into 2 equal parts (halves)?', 'कौन-सा 2 बराबर हिस्सों (आधे-आधे) में कटा है?'), null, opts, right,
        T('Halves are 2 parts of the same size.', 'आधे-आधे का मतलब है एक जैसे नाप के 2 हिस्से।'),
        { show: function (i) { return i === right ? bar(2, 1, true) : i === (right + 1) % 3 ? bar(2, 1, false) : bar(3, 1, true); }, label: function (i) { return String(i + 1); } });
    }
    var k = ri(2, lv >= 4 ? 5 : 3), e = ri(2, lv >= 4 ? 6 : 4), n = k * e;
    if (lv >= 4 && R(3) === 0) {
      return Q(T('What is ' + n + ' ÷ ' + k + '?', n + ' ÷ ' + k + ' कितना होता है?'), dots(k, e), numOpts(e, 2, 1, 4, [k]), e,
        T(n + ' shared into ' + k + ' equal rows gives ' + e + ' in each (' + k + ' × ' + e + ' = ' + n + ').', n + ' को ' + k + ' बराबर पंक्तियों में बाँटो तो हर एक में ' + e + ' (' + k + ' × ' + e + ' = ' + n + ')।'),
        { sp: T('What is ' + n + ' divided by ' + k + '?', n + ' भाग ' + k + ' कितना होता है?') });
    }
    var left = n, plates = [], pileEl = h('div', { class: 'jobjs pile' }), pw = h('div', { class: 'jplates' }), wrap = h('div', { class: 'jshare' });
    for (var i = 0; i < n; i++) pileEl.appendChild(h('span', { class: 'jo', 'aria-hidden': 'true' }, '🍬'));
    for (i = 0; i < k; i++) { var p = h('div', { class: 'jplate' }); plates.push(p); pw.appendChild(p); }
    var deal = h('button', { class: 'btn sun', type: 'button', onclick: function () {
      if (left < k) return;
      for (var j = 0; j < k; j++) { if (pileEl.lastChild) pileEl.removeChild(pileEl.lastChild); plates[j].appendChild(h('span', { class: 'jo drop', 'aria-hidden': 'true' }, '🍬')); }
      left -= k; SFX.drop();
      if (left < k) { deal.disabled = true; deal.textContent = txt(T('All shared!', 'सब बँट गईं!')); }
    } }, txt(T('Give one to each plate', 'हर प्लेट में एक-एक दो')));
    wrap.appendChild(pileEl); wrap.appendChild(pw); wrap.appendChild(deal);
    return Q(T('Share ' + n + ' sweets equally on ' + k + ' plates. How many on each plate?', n + ' टॉफ़ियाँ ' + k + ' प्लेटों में बराबर बाँटो। हर प्लेट में कितनी?'), wrap, numOpts(e, 2, 1, 3), e,
      T(n + ' ÷ ' + k + ' = ' + e + '. Each plate gets ' + e + '.', n + ' ÷ ' + k + ' = ' + e + '। हर प्लेट में ' + e + '।'));
  };

  GEN.clock = function (lv) {
    var hh = ri(1, 12), mm = lv <= 1 ? pick([0, 30]) : pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
    function lab(x, y) { return x + ':' + pad(y); }
    var want = lab(hh, mm), opts = [want];
    var cand = [];
    if (mm % 5 === 0 && mm > 0) cand.push(lab(mm / 5, (hh % 12) * 5));   // hands swapped
    cand.push(lab(hh % 12 + 1, mm), lab(hh === 1 ? 12 : hh - 1, mm), lab(hh, mm === 30 ? 0 : 30), lab(hh, (mm + 15) % 60), lab(hh % 12 + 1, (mm + 30) % 60));
    cand.forEach(function (c) { if (opts.length < (lv <= 1 ? 3 : 4) && opts.indexOf(c) < 0) opts.push(c); });
    return Q(T('What time does the clock show?', 'घड़ी में कितने बजे हैं?'), clockSVG(hh, mm), shuffle(opts), want,
      T('The short pink hand shows the hour (' + hh + '). The long blue hand shows the minutes (' + mm + ').', 'छोटी गुलाबी सुई घंटा (' + hh + ') बताती है। लंबी नीली सुई मिनट (' + mm + ') बताती है।'));
  };

  GEN.fraction = function (lv) {
    var n = lv >= 5 ? ri(2, 8) : pick([2, 4]), a = ri(1, n - 1), v = R(lv >= 5 ? 3 : 2);
    if (v === 0) {
      var shaded = {}, cnt = 0, g;
      g = roti(n, 0, function (i, p) {
        shaded[i] = !shaded[i]; cnt += shaded[i] ? 1 : -1;
        p.setAttribute('fill', shaded[i] ? '#FFB020' : '#FFF3D6'); SFX.pop();
      });
      return Q(T('Colour {' + a + '/' + n + '} of the roti. Tap the pieces.', 'रोटी का {' + a + '/' + n + '} हिस्सा रंगो। टुकड़ों को छुओ।'), g, null, a,
        T('The roti has ' + n + ' equal pieces. Colour ' + a + ' of them.', 'रोटी के ' + n + ' बराबर टुकड़े हैं। उनमें से ' + a + ' रंगो।'),
        { val: function () { return cnt; }, sp: T('Colour ' + a + ' out of ' + n + ' pieces of the roti.', 'रोटी के ' + n + ' टुकड़ों में से ' + a + ' रंगो।') });
    }
    if (v === 1) {
      var opts = ['{' + a + '/' + n + '}'];
      ['{' + (n - a) + '/' + n + '}', '{' + a + '/' + (n + 1) + '}', '{' + Math.min(a + 1, n) + '/' + n + '}', '{' + n + '/' + a + '}'].forEach(function (o) { if (opts.length < 4 && opts.indexOf(o) < 0) opts.push(o); });
      return Q(T('What part of the roti is coloured?', 'रोटी का कितना हिस्सा रंगा है?'), roti(n, a), shuffle(opts), opts[0],
        T(a + ' of the ' + n + ' equal pieces are coloured: {' + a + '/' + n + '}.', n + ' बराबर टुकड़ों में से ' + a + ' रंगे हैं: {' + a + '/' + n + '}।'));
    }
    var x = ri(2, 8), y = ri(2, 8); while (y === x) y = ri(2, 8);
    var bigger = x < y ? 0 : 1;
    return Q(T('Which is bigger: {1/' + x + '} or {1/' + y + '}?', 'कौन बड़ा है: {1/' + x + '} या {1/' + y + '}?'), null, [0, 1], bigger,
      T('Cutting into fewer pieces makes each piece bigger, so {1/' + Math.min(x, y) + '} is bigger.', 'कम टुकड़े करने पर हर टुकड़ा बड़ा होता है, इसलिए {1/' + Math.min(x, y) + '} बड़ा है।'),
      { show: function (i) { var d = i ? y : x; return h('span', { class: 'jcol' }, bar(d, 1, true), MB.hx('span', { class: 'jfrac' }, '{1/' + d + '}')); }, label: function (i) { return '1/' + (i ? y : x); }, wide: true,
        sp: T('Which is bigger: one out of ' + x + ' or one out of ' + y + '?', 'कौन बड़ा है: ' + x + ' में से एक या ' + y + ' में से एक?') });
  };

  GEN.measure = function (lv) {
    if (lv <= 1) {
      var v = R(3);
      if (v === 2) {
        var round = shuffle(['⚽', '🍊', '🌕', '🍩']).slice(0, 1), notR = shuffle(['📦', '📕', '🎁', '📐']).slice(0, 2), list = shuffle(round.concat(notR));
        return Q(T('Which one is round?', 'कौन-सी चीज़ गोल है?'), null, list, round[0], T('A round thing has no corners and can roll.', 'गोल चीज़ के कोने नहीं होते, वह लुढ़क सकती है।'), { big: true });
      }
      var a = ri(2, 9), b = ri(2, 9); while (Math.abs(a - b) < 2) b = ri(2, 9);
      var tall = v === 1, longer = a > b ? 0 : 1;
      return Q(tall ? T('Which tree is taller?', 'कौन-सा पेड़ ज़्यादा ऊँचा है?') : T('Which pencil is longer?', 'कौन-सी पेंसिल ज़्यादा लंबी है?'), null, [0, 1], longer,
        tall ? T('The taller one goes up higher from the same ground.', 'एक ही ज़मीन से जो ज़्यादा ऊपर जाए, वह ऊँचा है।') : T('Start both at the same line; the one that goes further is longer.', 'दोनों को एक ही लाइन से शुरू करो; जो आगे तक जाए वह लंबी है।'),
        { show: function (i) { return tall ? treeSVG(i ? b : a) : pencilSVG(i ? b : a); }, label: function (i) { return String(i + 1); }, wide: !tall });
    }
    if (lv === 3) {
      var cap = R(3) === 0, pairs = cap ? [['🛁', '🥄'], ['🛁', '☕'], ['🥛', '🥄']] : [['🐘', '🐭'], ['🍉', '🍒'], ['🚌', '🚲'], ['🎃', '🍓']];
      var pr = pick(pairs), heavy = cap || R(2) === 0;
      var want = heavy ? pr[0] : pr[1];
      return Q(cap ? T('Which can hold more water?', 'किसमें ज़्यादा पानी आएगा?') : heavy ? T('Which is heavier?', 'कौन ज़्यादा भारी है?') : T('Which is lighter?', 'कौन ज़्यादा हल्का है?'),
        null, shuffle(pr.slice()), want, cap ? T('The bigger container holds more water.', 'बड़े बर्तन में ज़्यादा पानी आता है।') : T('Think of lifting both: which pulls your hand down more?', 'दोनों को उठाने की सोचो: कौन हाथ को ज़्यादा नीचे खींचेगा?'), { big: true });
    }
    var len = ri(2, 8), st = R(2) === 0 ? 0 : ri(1, 10 - len), end = st + len;
    return Q(T('How long is the pencil, in cm?', 'पेंसिल कितने सेंटीमीटर लंबी है?'), rulerSVG(st, end), numOpts(len, 2, 1, 4, st ? [end] : [len + 1]), len,
      st ? T('It starts at ' + st + ' and ends at ' + end + ': ' + end + ' − ' + st + ' = ' + len + ' cm.', 'यह ' + st + ' से शुरू होकर ' + end + ' पर ख़त्म होती है: ' + end + ' − ' + st + ' = ' + len + ' सेमी।')
        : T('It starts at 0 and ends at ' + len + ', so it is ' + len + ' cm.', 'यह 0 से शुरू होकर ' + len + ' पर ख़त्म होती है, इसलिए ' + len + ' सेमी।'),
      { sp: T('How long is the pencil, in centimetres?', 'पेंसिल कितने सेंटीमीटर लंबी है?') });
  };
  function pencilSVG(n) {
    var w = 20 + n * 20, g = s('svg', { viewBox: '0 0 230 40', class: 'jsvg jpencil', 'aria-hidden': 'true' });
    g.appendChild(s('rect', { x: 4, y: 10, width: w, height: 20, rx: 3, fill: '#FFB020', stroke: '#8A5A00', 'stroke-width': 2 }));
    g.appendChild(s('polygon', { points: (4 + w) + ',10 ' + (4 + w + 16) + ',20 ' + (4 + w) + ',30', fill: '#F4D9B0', stroke: '#8A5A00', 'stroke-width': 2 }));
    return g;
  }
  function treeSVG(n) {
    var ht = 16 + n * 10, g = s('svg', { viewBox: '0 0 80 140', class: 'jsvg jtree', 'aria-hidden': 'true' });
    g.appendChild(s('line', { x1: 0, y1: 136, x2: 80, y2: 136, stroke: '#857852', 'stroke-width': 3 }));
    g.appendChild(s('rect', { x: 35, y: 136 - ht, width: 10, height: ht, fill: '#8A5A00' }));
    g.appendChild(s('circle', { cx: 40, cy: 136 - ht, r: 20, fill: '#2E9E5B' }));
    return g;
  }
  function rulerSVG(a, b) {
    var u = 30, x0 = 15, g = s('svg', { viewBox: '0 0 330 96', class: 'jsvg jruler', role: 'img', 'aria-label': a + ' – ' + b + ' cm' });
    g.appendChild(s('rect', { x: x0 + a * u, y: 14, width: (b - a) * u - 12, height: 22, rx: 3, fill: '#FFB020', stroke: '#8A5A00', 'stroke-width': 2 }));
    g.appendChild(s('polygon', { points: (x0 + b * u - 12) + ',14 ' + (x0 + b * u) + ',25 ' + (x0 + b * u - 12) + ',36', fill: '#F4D9B0', stroke: '#8A5A00', 'stroke-width': 2 }));
    g.appendChild(s('rect', { x: 4, y: 46, width: 322, height: 46, rx: 6, fill: '#FFF3D6', stroke: '#857852', 'stroke-width': 2 }));
    for (var i = 0; i <= 10; i++) {
      g.appendChild(s('line', { x1: x0 + i * u, y1: 46, x2: x0 + i * u, y2: 64, stroke: '#1F2340', 'stroke-width': 2 }));
      g.appendChild(s('text', { x: x0 + i * u, y: 84, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#1F2340' }, String(i)));
      if (i < 10) g.appendChild(s('line', { x1: x0 + i * u + u / 2, y1: 46, x2: x0 + i * u + u / 2, y2: 56, stroke: '#1F2340', 'stroke-width': 1 }));
    }
    return g;
  }

  GEN.shapes = function (lv) {
    var pool = lv <= 2 ? ['circle', 'triangle', 'square', 'rectangle'] : ['circle', 'triangle', 'square', 'rectangle', 'pentagon', 'hexagon'];
    var cols = ['#19B6C8', '#E4577F', '#FFB020', '#4B3FD8', '#2E9E5B', '#C4421C'];
    if (lv >= 3 && R(2) === 0) {
      var k = pick(pool.filter(function (x) { return x !== 'circle'; })), c = SHAPES[k][1];
      return Q(T('How many corners does this ' + SHAPES[k][0].en + ' have?', 'इस ' + SHAPES[k][0].hi + ' के कितने कोने हैं?'), shapeSVG(k, pick(cols)), numOpts(c, 2, 2, 3), c,
        T('Touch each corner and count: ' + c + '.', 'हर कोने को छूकर गिनो: ' + c + '।'));
    }
    var opts = shuffle(pool).slice(0, lv <= 2 ? 3 : 4), want = pick(opts), cc = shuffle(cols);
    return Q(T('Tap the ' + SHAPES[want][0].en + '.', SHAPES[want][0].hi + ' को छुओ।'), null, opts, want,
      T('A ' + SHAPES[want][0].en + (SHAPES[want][1] ? ' has ' + SHAPES[want][1] + ' straight sides.' : ' is perfectly round.'), SHAPES[want][0].hi + (SHAPES[want][1] ? ' की ' + SHAPES[want][1] + ' सीधी भुजाएँ होती हैं।' : ' पूरा गोल होता है।')),
      { show: function (k) { return shapeSVG(k, cc[opts.indexOf(k)]); }, label: function (k) { return txt(SHAPES[k][0]); } });
  };

  GEN.pattern = function (lv) {
    if (lv <= 1 || (lv === 2 && R(2) === 0)) {
      var set = shuffle(['🍎', '🍌', '🍇', '⭐', '🌙', '🔵', '🔴', '🌸']), unit = lv <= 1 ? pick([[0, 1], [0, 0, 1], [0, 1, 1]]) : pick([[0, 1, 2], [0, 0, 1], [0, 1, 1, 2]]);
      var seq = [], len = unit.length * (unit.length > 2 ? 2 : 3);
      for (var i = 0; i <= len; i++) seq.push(set[unit[i % unit.length]]);
      var ans = seq[len], used = []; unit.forEach(function (u) { if (used.indexOf(set[u]) < 0) used.push(set[u]); });
      if (used.length < 3) used.push(set[5]);
      var line = h('div', { class: 'jobjs seq', 'aria-hidden': 'true' });
      seq.slice(0, len).forEach(function (x, j) { line.appendChild(h('span', { class: 'jo', style: 'animation-delay:' + j * 60 + 'ms' }, x)); });
      line.appendChild(h('span', { class: 'jo q' }, '?'));
      return Q(T('What comes next?', 'आगे क्या आएगा?'), line, shuffle(used), ans, T('Say the pattern out loud and keep going.', 'पैटर्न ज़ोर से बोलो और आगे बढ़ो।'), { big: true });
    }
    var st = lv >= 4 ? ri(1, 40) : ri(1, 20), step = lv >= 4 ? pick([3, 4, 5, 25, -10, 'x2']) : pick([2, 5, 10]), arr = [st];
    if (step === -10) arr = [ri(60, 99)];
    for (i = 1; i < 5; i++) arr.push(step === 'x2' ? arr[i - 1] * 2 : arr[i - 1] + step);
    if (step === 'x2') { arr = [ri(1, 5)]; for (i = 1; i < 5; i++) arr.push(arr[i - 1] * 2); }
    var nx = arr.pop(), rule = step === 'x2' ? T('doubles each time', 'हर बार दुगुना होता है') : step < 0 ? T('goes down by 10 each time', 'हर बार 10 कम होता है') : T('goes up by ' + step + ' each time', 'हर बार ' + step + ' बढ़ता है');
    return Q(T('What number comes next?', 'आगे कौन-सी संख्या आएगी?'), bigText(arr.join(', ') + ', ?'), numOpts(nx, 3, 0, 4, [nx + 1, nx - 1]), nx,
      T('The pattern ' + rule.en + ': next is ' + nx + '.', 'पैटर्न ' + rule.hi + ': अगली संख्या ' + nx + ' है।'));
  };

  GEN.money = function (lv) {
    var kinds = lv <= 1 ? [1, 2, 5] : lv === 2 ? [1, 2, 5, 10] : [2, 5, 10, 20, 50];
    if (lv >= 3 && R(2) === 0) {
      var have = pick([20, 50, 100]), cost = ri(3, have - 1);
      return Q(T('You give ₹' + have + ' for a toy that costs ₹' + cost + '. How much change do you get back?', 'तुमने ₹' + cost + ' के खिलौने के लिए ₹' + have + ' दिए। कितने पैसे वापस मिलेंगे?'),
        row(coin(have), '−', h('span', { class: 'jbig' }, '₹' + cost)), numOpts(have - cost, 5, 0, 4, [have - cost + 10, cost]), have - cost,
        T('₹' + have + ' − ₹' + cost + ' = ₹' + (have - cost) + '.', '₹' + have + ' − ₹' + cost + ' = ₹' + (have - cost) + '।'),
        { show: function (v) { return '₹' + v; }, sp: T('You give ' + have + ' rupees for a toy that costs ' + cost + ' rupees. How much change?', 'तुमने ' + cost + ' रुपये के खिलौने के लिए ' + have + ' रुपये दिए। कितने वापस मिलेंगे?') });
    }
    var n = ri(2, lv <= 1 ? 3 : 4), coins = [], sum = 0;
    for (var i = 0; i < n; i++) { var c = pick(kinds); coins.push(c); sum += c; }
    coins.sort(function (a, b) { return b - a; });
    var w = h('div', { class: 'jcoins' }); coins.forEach(function (c, j) { var el = coin(c); el.style.animationDelay = j * 90 + 'ms'; w.appendChild(el); });
    return Q(T('How much money is this?', 'यह कितने रुपये हैं?'), w, numOpts(sum, 3, 1, lv <= 1 ? 3 : 4), sum, T(coins.map(function (c) { return '₹' + c; }).join(' + ') + ' = ₹' + sum, coins.map(function (c) { return '₹' + c; }).join(' + ') + ' = ₹' + sum),
      { show: function (v) { return '₹' + v; } });
  };

  GEN.data = function (lv) {
    var fr = shuffle([['🍎', 'apples', 'सेब'], ['🍊', 'oranges', 'संतरे'], ['🍌', 'bananas', 'केले'], ['🍇', 'grapes', 'अंगूर']]).slice(0, 3);
    var scale = lv >= 5 ? 2 : 1, counts = shuffle(lv <= 2 ? [2, 3, 4, 5, 6] : [2, 3, 4, 5, 6, 7, 8]).slice(0, 3);
    var tbl = h('div', { class: 'jdata' });
    fr.forEach(function (f, i) { tbl.appendChild(h('div', { class: 'r' }, h('span', { class: 'k' }, f[0]), objs(f[0], counts[i], false, 'small'))); });
    if (scale > 1) tbl.appendChild(h('p', { class: 'muted small' }, txt(T('Each picture means 2.', 'हर चित्र = 2।'))));
    var v = R(lv <= 2 ? 2 : 3), i0 = R(3);
    if (v === 0) {
      var ans = counts[i0] * scale;
      return Q(T(scale > 1 ? 'Each picture means 2. How many ' + fr[i0][1] + ' are there?' : 'How many ' + fr[i0][1] + ' are there?', (scale > 1 ? 'हर चित्र = 2। ' : '') + 'कितने ' + fr[i0][2] + ' हैं?'), tbl,
        numOpts(ans, 3, 1, 4, scale > 1 ? [counts[i0]] : []), ans, T(scale > 1 ? counts[i0] + ' pictures × 2 = ' + ans + '.' : 'Count the ' + fr[i0][0] + ' row: ' + ans + '.', scale > 1 ? counts[i0] + ' चित्र × 2 = ' + ans + '।' : fr[i0][0] + ' वाली पंक्ति गिनो: ' + ans + '।'));
    }
    if (v === 1) {
      var mx = counts.indexOf(Math.max.apply(null, counts));
      return Q(T('Which fruit do we have the most of?', 'कौन-सा फल सबसे ज़्यादा है?'), tbl, fr.map(function (f) { return f[0]; }), fr[mx][0],
        T('The longest row has the most: ' + fr[mx][0] + '.', 'सबसे लंबी पंक्ति में सबसे ज़्यादा हैं: ' + fr[mx][0] + '।'), { big: true });
    }
    var i1 = (i0 + 1) % 3, hi = counts[i0] > counts[i1] ? i0 : i1, lo = hi === i0 ? i1 : i0, df = (counts[hi] - counts[lo]) * scale;
    return Q(T('How many more ' + fr[hi][1] + ' than ' + fr[lo][1] + '?', fr[lo][2] + ' से कितने ज़्यादा ' + fr[hi][2] + ' हैं?'), tbl, numOpts(df, 2, 1, 4), df,
      T((counts[hi] * scale) + ' − ' + (counts[lo] * scale) + ' = ' + df + '.', (counts[hi] * scale) + ' − ' + (counts[lo] * scale) + ' = ' + df + '।'));
  };

  GEN.symmetry = function () {
    function grid(cells, mirrorLine) {
      var c = 22, g = s('svg', { viewBox: '0 0 ' + (4 * c + 4) + ' ' + (3 * c + 4), class: 'jsvg jsym', 'aria-hidden': 'true' });
      for (var r = 0; r < 3; r++) for (var k = 0; k < 4; k++) g.appendChild(s('rect', { x: 2 + k * c, y: 2 + r * c, width: c, height: c, fill: cells[r * 4 + k] ? '#4B3FD8' : '#fff', stroke: '#C9C2AE', 'stroke-width': 1 }));
      if (mirrorLine) g.appendChild(s('line', { x1: 2 + 2 * c, y1: 0, x2: 2 + 2 * c, y2: 3 * c + 4, stroke: '#E4577F', 'stroke-width': 2.5, 'stroke-dasharray': '4 3' }));
      return g;
    }
    var left = [];
    do { left = []; for (var i = 0; i < 6; i++) left.push(R(2)); } while (left.reduce(function (a, b) { return a + b; }, 0) < 2);
    function make(flip) {
      var cells = [];
      for (var r = 0; r < 3; r++) { var a = left[r * 2], b = left[r * 2 + 1]; cells.push(a, b, b, a); }
      if (flip != null) cells[flip] = cells[flip] ? 0 : 1;
      return cells;
    }
    var f1 = pick([2, 3, 6, 7, 10, 11]), f2 = pick([2, 3, 6, 7, 10, 11].filter(function (x) { return x !== f1; }));
    var items = [make(null), make(f1), make(f2)], right = 0, order = shuffle([0, 1, 2]);
    return Q(T('Which pattern is the same on both sides of the pink line?', 'कौन-सा पैटर्न गुलाबी लाइन के दोनों तरफ़ एक जैसा है?'), null, order, right,
      T('Fold along the line in your mind: both halves must match like a mirror.', 'मन में लाइन पर मोड़ो: दोनों आधे हिस्से शीशे की तरह मिलने चाहिए।'),
      { show: function (i) { return grid(items[i], true); }, label: function (i) { return String(order.indexOf(i) + 1); } });
  };

  GEN.angle = function () {
    if (R(2) === 0) {
      var kind = R(3), deg = kind === 0 ? 90 : kind === 1 ? ri(25, 65) : ri(115, 155), r = deg * Math.PI / 180;
      var vx = deg > 90 ? 100 : 60, g = s('svg', { viewBox: '0 0 200 130', class: 'jsvg', role: 'img', 'aria-label': deg + '°' });   // wide angles: vertex moves right so the arm stays inside (B-092)
      g.appendChild(s('line', { x1: vx, y1: 115, x2: 190, y2: 115, stroke: '#1F2340', 'stroke-width': 5, 'stroke-linecap': 'round' }));
      g.appendChild(s('line', { x1: vx, y1: 115, x2: (vx + 105 * Math.cos(r)).toFixed(1), y2: (115 - 105 * Math.sin(r)).toFixed(1), stroke: '#4B3FD8', 'stroke-width': 5, 'stroke-linecap': 'round' }));
      g.appendChild(s('path', { d: 'M' + (vx + 26) + ' 115 A26 26 0 0 0 ' + (vx + 26 * Math.cos(r)).toFixed(1) + ' ' + (115 - 26 * Math.sin(r)).toFixed(1), fill: 'none', stroke: '#E4577F', 'stroke-width': 3 }));
      var labels = [T('A right angle (like a book corner)', 'समकोण (किताब के कोने जैसा)'), T('Smaller than a right angle', 'समकोण से छोटा'), T('Bigger than a right angle', 'समकोण से बड़ा')];
      return Q(T('What kind of angle is this?', 'यह कैसा कोण है?'), g, [0, 1, 2], kind, T('Hold a book corner against it: same is a right angle, narrower is smaller, wider is bigger.', 'किताब का कोना इससे मिलाओ: बराबर हो तो समकोण, सँकरा हो तो छोटा, चौड़ा हो तो बड़ा।'),
        { show: function (i) { return txt(labels[i]); }, wide: true });
    }
    var turn = ri(1, 3), dirs = [T('up', 'ऊपर'), T('right', 'दाईं ओर'), T('down', 'नीचे'), T('left', 'बाईं ओर')];
    var names = [null, T('A quarter turn', 'चौथाई चक्कर'), T('A half turn', 'आधा चक्कर'), T('A three-quarter turn', 'तीन-चौथाई चक्कर')];
    var g2 = s('svg', { viewBox: '0 0 120 120', class: 'jsvg', 'aria-hidden': 'true' });
    function arrow(rot, col, op) { var gg = s('g', { transform: 'rotate(' + rot + ' 60 60)', opacity: op }); gg.appendChild(s('line', { x1: 60, y1: 60, x2: 60, y2: 16, stroke: col, 'stroke-width': 6, 'stroke-linecap': 'round' })); gg.appendChild(s('polygon', { points: '60,6 50,22 70,22', fill: col })); return gg; }
    g2.appendChild(s('circle', { cx: 60, cy: 60, r: 50, fill: '#FFF3D6', stroke: '#857852', 'stroke-width': 2, 'stroke-dasharray': '4 4' }));
    g2.appendChild(arrow(0, '#857852', 0.5)); g2.appendChild(arrow(turn * 90, '#E4577F', 1));
    return Q(T('The arrow pointed up and turned clockwise to point ' + dirs[turn].en + '. How much did it turn?', 'तीर ऊपर था और घड़ी की दिशा में घूमकर ' + dirs[turn].hi + ' हो गया। यह कितना घूमा?'), g2, [1, 2, 3], turn,
      T('Each quarter turn moves the arrow to the next side: up, right, down, left.', 'हर चौथाई चक्कर तीर को अगली ओर ले जाता है: ऊपर, दाएँ, नीचे, बाएँ।'), { show: function (i) { return txt(names[i]); }, wide: true });
  };

  GEN.convert = function (kind) {
    var v = R(3), a, b, ans, say, why;
    if (kind === 'time') {
      if (v === 0) { a = ri(1, 5); ans = a * 60; say = T(a + ' minute' + (a > 1 ? 's' : '') + ' = how many seconds?', a + ' मिनट = कितने सेकंड?'); why = T('1 minute = 60 seconds, so ' + a + ' × 60 = ' + ans + '.', '1 मिनट = 60 सेकंड, तो ' + a + ' × 60 = ' + ans + '।'); }
      else if (v === 1) { a = ri(1, 3); b = pick([10, 15, 20, 30, 45]); ans = a * 60 + b; say = T(a + ' min ' + b + ' s = how many seconds?', a + ' मिनट ' + b + ' सेकंड = कितने सेकंड?'); why = T(a + ' × 60 + ' + b + ' = ' + ans + '.', a + ' × 60 + ' + b + ' = ' + ans + '।'); }
      else { ans = ri(2, 5); a = ans * 60; say = T(a + ' seconds = how many minutes?', a + ' सेकंड = कितने मिनट?'); why = T(a + ' ÷ 60 = ' + ans + '.', a + ' ÷ 60 = ' + ans + '।'); }
      return Q(say, h('div', { class: 'jemoji', 'aria-hidden': 'true' }, '⏱️'), numOpts(ans, v === 2 ? 2 : 20, 1, 4, v === 2 ? [] : [ans + 40, a * 100 + (b || 0)]), ans, why);
    }
    var unit = R(2) === 0 ? ['kg', 'g', 'किलोग्राम', 'ग्राम'] : ['L', 'mL', 'लीटर', 'मिलीलीटर'];
    if (v === 0) { a = ri(1, 9); ans = a * 1000; say = T(a + ' ' + unit[0] + ' = how many ' + unit[1] + '?', a + ' ' + unit[2] + ' = कितने ' + unit[3] + '?'); why = T('1 ' + unit[0] + ' = 1000 ' + unit[1] + ', so ' + a + ' × 1000 = ' + ans + '.', '1 ' + unit[2] + ' = 1000 ' + unit[3] + ', तो ' + a + ' × 1000 = ' + ans + '।'); }
    else if (v === 1) { a = ri(1, 5); b = pick([100, 250, 500, 750]); ans = a * 1000 + b; say = T(a + ' ' + unit[0] + ' ' + b + ' ' + unit[1] + ' = how many ' + unit[1] + '?', a + ' ' + unit[2] + ' ' + b + ' ' + unit[3] + ' = कितने ' + unit[3] + '?'); why = T(a + ' × 1000 + ' + b + ' = ' + ans + '.', a + ' × 1000 + ' + b + ' = ' + ans + '।'); }
    else { ans = ri(2, 9); a = ans * 1000; say = T(a + ' ' + unit[1] + ' = how many ' + unit[0] + '?', a + ' ' + unit[3] + ' = कितने ' + unit[2] + '?'); why = T(a + ' ÷ 1000 = ' + ans + '.', a + ' ÷ 1000 = ' + ans + '।'); }
    return Q(say, h('div', { class: 'jemoji', 'aria-hidden': 'true' }, unit[0] === 'kg' ? '⚖️' : '🥛'), numOpts(ans, v === 2 ? 2 : 100, 1, 4, v === 2 ? [ans * 10] : [ans * 10, a * 100 + (b || 0)]), ans, why);
  };

  GEN.area = function (lv) {
    var w = ri(2, 6), ht = ri(2, 4), cut = lv >= 4 && R(2) === 0 && w > 2 && ht > 2, cw = cut ? ri(1, w - 1) : 0, ch = cut ? ri(1, ht - 1) : 0;
    var c = 28, g = s('svg', { viewBox: '0 0 ' + (7 * c + 4) + ' ' + (5 * c + 4), class: 'jsvg jgrid', 'aria-hidden': 'true' }), area = 0;
    for (var r = 0; r < 5; r++) for (var k = 0; k < 7; k++) {
      var on = k < w && r < ht && !(cut && k >= w - cw && r < ch);
      if (on) area++;
      g.appendChild(s('rect', { x: 2 + k * c, y: 2 + r * c, width: c, height: c, fill: on ? '#7FD6C2' : '#fff', stroke: '#C9C2AE', 'stroke-width': 1 }));
    }
    if (lv >= 5 && !cut && R(2) === 0) {
      var per = 2 * (w + ht);
      return Q(T('Each square side is 1 cm. What is the perimeter (the distance all the way round)?', 'हर खाने की भुजा 1 सेमी है। परिमाप (चारों ओर की दूरी) कितनी है?'), g, numOpts(per, 3, 4, 4, [w * ht, w + ht]), per,
        T('Go round: ' + w + ' + ' + ht + ' + ' + w + ' + ' + ht + ' = ' + per + ' cm.', 'चारों ओर चलो: ' + w + ' + ' + ht + ' + ' + w + ' + ' + ht + ' = ' + per + ' सेमी।'), { show: function (v) { return v + ' cm'; } });
    }
    return Q(T('How many squares does the green shape cover?', 'हरा आकार कितने खाने घेरता है?'), g, numOpts(area, 3, 1, 4, [2 * (w + ht)]), area,
      cut ? T('Count the squares row by row: ' + area + '.', 'पंक्ति-दर-पंक्ति खाने गिनो: ' + area + '।') : T(ht + ' rows of ' + w + ': ' + ht + ' × ' + w + ' = ' + area + '.', w + ' की ' + ht + ' पंक्तियाँ: ' + ht + ' × ' + w + ' = ' + area + '।'));
  };

  /* ================= hands-on problems (the child builds or moves something, then taps Check) ================= */
  function stepper(label, get, set, min, max, step, after) {
    return h('div', { class: 'jctl' }, h('span', { class: 'lbl' }, label),
      h('button', { class: 'jstep', type: 'button', 'aria-label': '− ' + label, onclick: function () { var v = get() - step; if (v < min) v = max; set(v); SFX.tap(); after(); } }, '−'),
      h('button', { class: 'jstep', type: 'button', 'aria-label': '+ ' + label, onclick: function () { var v = get() + step; if (v > max) v = min; set(v); SFX.pop(); after(); } }, '+'));
  }

  /* hop along a number line: tap the number where the frog lands */
  GEN.hop = function (lv) {
    // only 7 points of the line are drawn (a window that holds the start and the landing), so each point is a big tap target (J-14)
    var top = lv <= 1 ? 10 : 20, fwd = R(3) !== 0, a, b, ans, W = 6;
    if (fwd) { a = ri(0, top - 2); b = ri(1, Math.min(lv <= 1 ? 5 : W, top - a)); ans = a + b; }
    else { a = ri(3, top); b = ri(1, Math.min(lv <= 1 ? 5 : W, a)); ans = a - b; }
    var lo = ri(Math.max(0, Math.max(a, ans) - W), Math.min(Math.min(a, ans), top - W));
    var u = 300 / W, x0 = 12 - lo * u, chosen = null, g = s('svg', { viewBox: '0 0 324 96', class: 'jsvg jline', role: 'group', 'aria-label': lo + ' – ' + (lo + W) });
    g.appendChild(s('line', { x1: 2, y1: 60, x2: 322, y2: 60, stroke: '#1F2340', 'stroke-width': 3 }));
    var arc = '';
    for (var k = 0; k < b; k++) { var p1 = x0 + (a + (fwd ? k : -k)) * u, p2 = x0 + (a + (fwd ? k + 1 : -k - 1)) * u; arc += 'M' + p1.toFixed(1) + ' 56 Q' + ((p1 + p2) / 2).toFixed(1) + ' ' + (56 - Math.max(14, u * 0.9)).toFixed(1) + ' ' + p2.toFixed(1) + ' 56 '; }
    var hops = s('path', { d: arc, fill: 'none', stroke: '#E4577F', 'stroke-width': 2.5, 'stroke-dasharray': '5 4', class: 'jhops', opacity: 0 });
    g.appendChild(hops);
    g.appendChild(s('text', { x: x0 + a * u, y: 40, 'text-anchor': 'middle', 'font-size': 22 }, '🐸'));
    var marks = {};
    for (var i = lo; i <= lo + W; i++) (function (i) {
      var x = x0 + i * u, grp = s('g', { class: 'jpt', tabindex: 0, role: 'button', 'aria-label': String(i) });
      grp.appendChild(s('rect', { x: x - u / 2, y: 46, width: u, height: 48, fill: 'transparent' }));
      grp.appendChild(s('line', { x1: x, y1: 52, x2: x, y2: 68, stroke: '#1F2340', 'stroke-width': 2 }));
      var c = s('circle', { cx: x, cy: 60, r: 7, fill: '#fff', stroke: '#4B3FD8', 'stroke-width': 2, opacity: 0 });
      grp.appendChild(c);
      grp.appendChild(s('text', { x: x, y: 88, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: '#1F2340' }, String(i)));
      function sel() { if (chosen != null) marks[chosen].setAttribute('opacity', 0); chosen = i; c.setAttribute('opacity', 1); c.setAttribute('fill', '#FFB020'); SFX.hop(); }
      grp.addEventListener('click', sel);
      grp.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel(); } });
      marks[i] = c; g.appendChild(grp);
    })(i);
    return Q(fwd ? T('The frog is on ' + a + '. It hops ' + b + ' forward. Tap where it lands.', 'मेंढक ' + a + ' पर है। वह ' + b + ' कदम आगे कूदता है। जहाँ वह पहुँचे, उसे छुओ।')
      : T('The frog is on ' + a + '. It hops ' + b + ' back. Tap where it lands.', 'मेंढक ' + a + ' पर है। वह ' + b + ' कदम पीछे कूदता है। जहाँ वह पहुँचे, उसे छुओ।'),
      g, null, ans, T(a + (fwd ? ' + ' : ' − ') + b + ' = ' + ans + '. Count each hop on the line.', a + (fwd ? ' + ' : ' − ') + b + ' = ' + ans + '। लाइन पर हर छलाँग गिनो।'),
      { val: function () { return chosen; }, onReveal: function () { hops.setAttribute('opacity', 1); } });
  };

  /* set the clock hands to a time */
  GEN.setclock = function (lv) {
    var hh = ri(1, 12), mm = lv <= 1 ? pick([0, 30]) : pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]), cur = { h: hh === 12 ? 6 : 12, m: 0 };   // never starts already solved (J-15)
    var wrap = h('div', { class: 'jbuild' }), face = h('div', { class: 'jface' }), shown = h('div', { class: 'jbig' });
    function draw() { face.innerHTML = ''; face.appendChild(clockSVG(cur.h, cur.m)); shown.textContent = cur.h + ':' + pad(cur.m); }
    var ctls = h('div', { class: 'jctls' },
      stepper(txt(T('hour', 'घंटा')), function () { return cur.h; }, function (v) { cur.h = v; }, 1, 12, 1, draw),
      stepper(txt(T('minutes', 'मिनट')), function () { return cur.m; }, function (v) { cur.m = v; }, 0, lv <= 1 ? 30 : 55, lv <= 1 ? 30 : 5, draw));
    wrap.appendChild(face); wrap.appendChild(shown); wrap.appendChild(ctls); draw();
    return Q(T('Set the clock to ' + hh + ':' + pad(mm) + '.', 'घड़ी में ' + hh + ':' + pad(mm) + ' बजाओ।'), wrap, null, hh + ':' + pad(mm),
      T('Short pink hand to the hour (' + hh + '), long blue hand to the minutes (' + mm + (mm ? ', that is the ' + mm / 5 + ' on the clock' : ', pointing at 12') + ').', 'छोटी गुलाबी सुई घंटे (' + hh + ') पर, लंबी नीली सुई मिनट (' + mm + (mm ? ', यानी घड़ी का ' + mm / 5 : ', यानी 12 पर') + ') पर।'),
      { val: function () { return cur.h + ':' + pad(cur.m); } });
  };

  /* pay an exact price by tapping coins */
  GEN.pay = function (lv) {
    var kinds = lv <= 1 ? [1, 2, 5] : lv === 2 ? [1, 2, 5, 10] : [1, 2, 5, 10, 20], price = ri(lv <= 1 ? 3 : 8, lv <= 1 ? 15 : lv === 2 ? 40 : 75), tray = [];
    var item = pick([['🍦', 'ice cream', 'आइसक्रीम'], ['🎈', 'balloon', 'गुब्बारा'], ['📒', 'notebook', 'कॉपी'], ['🍫', 'chocolate', 'चॉकलेट'], ['🪁', 'kite', 'पतंग']].filter(function (x) { return x[0] !== '🪁'; }));
    var wrap = h('div', { class: 'jbuild' }), trayEl = h('div', { class: 'jcoins jtray', 'aria-live': 'polite' }), total = h('div', { class: 'jbig' }, '₹0');
    function sum() { return tray.reduce(function (a, b) { return a + b; }, 0); }
    function draw() {
      trayEl.innerHTML = '';
      tray.forEach(function (c, i) { var b = h('button', { class: 'jcbtn', type: 'button', 'aria-label': '− ₹' + c, onclick: function () { tray.splice(i, 1); SFX.tap(); draw(); } }); b.appendChild(coin(c)); trayEl.appendChild(b); });
      total.textContent = '₹' + sum();
    }
    var bank = h('div', { class: 'jcoins jbank' });
    kinds.forEach(function (c) { var b = h('button', { class: 'jcbtn', type: 'button', 'aria-label': '+ ₹' + c, onclick: function () { if (tray.length < 12) { tray.push(c); tray.sort(function (x, y) { return y - x; }); SFX.drop(); draw(); } } }); b.appendChild(coin(c)); bank.appendChild(b); });
    wrap.appendChild(h('div', { class: 'jemoji', 'aria-hidden': 'true' }, item[0]));
    wrap.appendChild(bank); wrap.appendChild(h('p', { class: 'muted small' }, txt(T('Tap coins to pay. Tap a coin in the tray to take it back.', 'पैसे देने के लिए सिक्के छुओ। वापस लेने के लिए नीचे वाले सिक्के को छुओ।'))));
    wrap.appendChild(trayEl); wrap.appendChild(total); draw();
    return Q(T('The ' + item[1] + ' costs ₹' + price + '. Pay exactly ₹' + price + '.', item[2] + ' ₹' + price + ' की है। ठीक ₹' + price + ' दो।'), wrap, null, price,
      T('Start with the biggest coin that fits, then add smaller ones until you reach ₹' + price + '.', 'सबसे बड़े फ़िट होने वाले सिक्के से शुरू करो, फिर छोटे सिक्के जोड़ो जब तक ₹' + price + ' न हो जाए।'),
      { val: sum });
  };

  /* build an array: set the rows and the number in each row */
  GEN.array = function (lv) {
    var r = ri(2, lv <= 3 ? 5 : 8), c = ri(2, lv <= 3 ? 5 : 8), cur = { r: 1, c: 1 };
    var wrap = h('div', { class: 'jbuild' }), pic = h('div', { class: 'jface' }), shown = h('div', { class: 'jbig' });
    function draw() { pic.innerHTML = ''; pic.appendChild(dots(cur.r, cur.c)); shown.textContent = cur.r + ' × ' + cur.c + ' = ' + cur.r * cur.c; }
    wrap.appendChild(pic); wrap.appendChild(shown);
    wrap.appendChild(h('div', { class: 'jctls' },
      stepper(txt(T('rows', 'पंक्तियाँ')), function () { return cur.r; }, function (v) { cur.r = v; }, 1, 10, 1, draw),
      stepper(txt(T('in each', 'हर एक में')), function () { return cur.c; }, function (v) { cur.c = v; }, 1, 10, 1, draw)));
    draw();
    return Q(T('Make ' + r + ' rows with ' + c + ' dots in each row.', r + ' पंक्तियाँ बनाओ, हर पंक्ति में ' + c + ' बिंदु।'), wrap, null, r + 'x' + c,
      T(r + ' rows of ' + c + ' is ' + r + ' × ' + c + ' = ' + r * c + '.', c + ' की ' + r + ' पंक्तियाँ = ' + r + ' × ' + c + ' = ' + r * c + '।'),
      { val: function () { return cur.r + 'x' + cur.c; } });
  };

  /* compare two numbers with <, > or = */
  GEN.sign = function (lv) {
    var max = lv <= 1 ? 20 : lv === 2 ? 99 : lv === 3 ? 999 : 9999, lo = lv <= 1 ? 0 : Math.pow(10, Math.min(lv, 4) - 1), a = ri(lo, max), b;
    var v = R(5);
    if (v === 0) b = a; else if (v <= 2 && a >= 10) b = Number(String(a).split('').reverse().join('')) || a + 1; else b = ri(lo, max);
    var ans = a > b ? '>' : a < b ? '<' : '=';
    var pic = lv <= 1 && a <= 10 && b <= 10 ? row(objs('🍎', a, false, 'small'), '?', objs('🍎', b, false, 'small')) : row(h('span', { class: 'jbig' }, fmt(a)), h('span', { class: 'jbig jq' }, '?'), h('span', { class: 'jbig' }, fmt(b)));
    return Q(T('Which sign goes in the middle?', 'बीच में कौन-सा चिह्न आएगा?'), pic, ['<', '=', '>'], ans,
      T('The open mouth eats the bigger number: ' + fmt(a) + ' ' + ans + ' ' + fmt(b) + '.' + (lv >= 2 ? ' Compare the digits from the left.' : ''), 'खुला मुँह बड़ी संख्या की ओर होता है: ' + fmt(a) + ' ' + ans + ' ' + fmt(b) + '।' + (lv >= 2 ? ' बाईं ओर से अंक मिलाओ।' : '')),
      { label: function (x) { return x === '<' ? txt(T('less than', 'से छोटा')) : x === '>' ? txt(T('greater than', 'से बड़ा')) : txt(T('equal to', 'बराबर')); }, big: true });
  };

  /* the missing number: 7 + ? = 10, ? − 3 = 5, 4 × ? = 20 */
  GEN.missing = function (lv) {
    var a, b, c, str, ans, why;
    if (lv >= 3) { a = ri(2, lv >= 4 ? 10 : 5); b = ri(2, 10); c = a * b; ans = b; str = a + ' × ? = ' + c; why = T(a + ' × ' + b + ' = ' + c + ', so the missing number is ' + b + '.', a + ' × ' + b + ' = ' + c + ', इसलिए छूटी संख्या ' + b + ' है।'); }
    else {
      var top = lv <= 1 ? 10 : 20; c = ri(4, top); a = ri(1, c - 1); b = c - a;
      if (R(2) === 0) { str = a + ' + ? = ' + c; ans = b; why = T('Count on from ' + a + ' to ' + c + ': ' + b + ' more.', a + ' से ' + c + ' तक आगे गिनो: ' + b + ' और।'); }
      else { str = '? − ' + a + ' = ' + b; ans = c; why = T('Undo the take-away: ' + b + ' + ' + a + ' = ' + c + '.', 'घटाने को उलटो: ' + b + ' + ' + a + ' = ' + c + '।'); }
    }
    return Q(T('What number is hiding behind the ?', '? के पीछे कौन-सी संख्या छिपी है?'), bigText(str), numOpts(ans, 3, 0, 4, [ans + 1, ans - 1]), ans, why);
  };

  /* ================= Class 3 toolbox (Dec 2026): a hands-on maker for each NCERT Maths Mela chapter that had no game.
     Each one follows what that chapter asks children to do: tally marks (Ch 1), solid shapes (Ch 2), numbers to 200 (Ch 3),
     Nani Maa's hidden-seeds trick (Ch 4), numbers to 1000 on a line (Ch 9), hand spans and a ruler (Ch 10), symmetric malas (Ch 14). */
  function tallySVG(n) {
    var groups = Math.floor(n / 5), rest = n % 5, w = 14, gw = 4 * w + 22, total = groups + (rest ? 1 : 0);
    var g = s('svg', { viewBox: '0 0 ' + Math.max(60, total * gw + 6) + ' 70', class: 'jsvg jtally', role: 'img', 'aria-label': String(n) });
    for (var k = 0; k < total; k++) {
      var cnt = k < groups ? 4 : rest, x0 = k * gw + 12;
      for (var i = 0; i < cnt; i++) g.appendChild(s('line', { x1: x0 + i * w, y1: 10, x2: x0 + i * w, y2: 60, stroke: '#1F2340', 'stroke-width': 4, 'stroke-linecap': 'round' }));
      if (k < groups) g.appendChild(s('line', { x1: x0 - 8, y1: 52, x2: x0 + 3 * w + 8, y2: 18, stroke: '#E4577F', 'stroke-width': 4, 'stroke-linecap': 'round' }));
    }
    return g;
  }
  GEN.tally = function () {
    var v = R(3), n = ri(6, 23), g5 = Math.floor(n / 5), r5 = n % 5;
    var why = T(g5 + ' bundles of 5 make ' + g5 * 5 + (r5 ? ', and ' + r5 + ' more make ' + n : '') + '. Count the bundles in fives: 5, 10, 15…', g5 + ' गट्ठर (हर एक में 5) = ' + g5 * 5 + (r5 ? ', और ' + r5 + ' मिलाकर ' + n : '') + '। गट्ठरों को 5-5 करके गिनो: 5, 10, 15…');
    if (v === 0) return Q(T('Deba made one mark for each cow that went out. How many cows?', 'देबा ने बाहर गई हर गाय के लिए एक निशान बनाया। कितनी गायें?'), tallySVG(n), numOpts(n, 3, 1, 4, [n + 1, n - 1, g5 * 4 + r5]), n, why);
    if (v === 1) {
      var m = ri(6, 12), item = pick([['🍎', 'apples', 'सेब'], ['🐄', 'cows', 'गायें'], ['🪁', 'kites', 'पतंगें'], ['🌸', 'flowers', 'फूल']]);
      return Q(T('Which tally shows how many ' + item[1] + ' there are?', 'कौन-से निशान बताते हैं कि कितने ' + item[2] + ' हैं?'), objs(item[0], m, false, 'small'), shuffle([m, m + 1, m - 1]), m,
        T('Count them: ' + m + '. Every fifth mark goes across the other four.', 'गिनो: ' + m + '। हर पाँचवाँ निशान बाकी चार के ऊपर से तिरछा जाता है।'),
        { show: function (k) { return tallySVG(k); }, label: function (k) { return String(k); }, wide: true });
    }
    var goal = (g5 + 1) * 5, more = goal - n;
    return Q(T('How many more marks to reach ' + goal + '?', goal + ' तक पहुँचने के लिए और कितने निशान?'), tallySVG(n), numOpts(more, 2, 1, 4, [more + 1, 5]), more,
      T(n + ' + ' + more + ' = ' + goal + '. ' + (r5 ? 'The last bundle needs ' + more + ' more to make 5.' : 'Start a new bundle of 5.'), n + ' + ' + more + ' = ' + goal + '। ' + (r5 ? 'आख़िरी गट्ठर को 5 बनने के लिए ' + more + ' और चाहिए।' : '5 का नया गट्ठर शुरू करो।')));
  };

  var SOLIDS = {
    cube: [T('cube', 'घन'), ['🎲', '🎁'], 1], cuboid: [T('cuboid', 'घनाभ'), ['📦', '📕'], 1],
    cylinder: [T('cylinder', 'बेलन'), ['🥫', '🔋'], 0], cone: [T('cone', 'शंकु'), ['🍦', '🎉'], 0], sphere: [T('sphere', 'गोला'), ['⚽', '🏀', '🍊'], 0]
  };
  GEN.solid = function () {
    var v = R(3), names = Object.keys(SOLIDS);
    if (v === 0) {
      var k = pick(names), opts = shuffle([k].concat(shuffle(names.filter(function (x) { return x !== k; })).slice(0, 3)));
      return Q(T('Jaya is building a toy. What shape is this?', 'जया खिलौना बना रही है। यह किस आकार का है?'), h('div', { class: 'jemoji' }, pick(SOLIDS[k][1])), opts, k,
        T('A ' + SOLIDS[k][0].en + (k === 'sphere' ? ' is round all over, like a ball.' : k === 'cone' ? ' has one round flat face and a point on top.' : k === 'cylinder' ? ' has two round flat faces and a curved side.' : k === 'cube' ? ' has 6 square faces, all the same size.' : ' is like a box: 6 flat faces, some longer than others.'),
          SOLIDS[k][0].hi + (k === 'sphere' ? ' गेंद की तरह पूरा गोल होता है।' : k === 'cone' ? ' की एक गोल सपाट सतह और ऊपर एक नोक होती है।' : k === 'cylinder' ? ' की दो गोल सपाट सतहें और एक घुमावदार किनारा होता है।' : k === 'cube' ? ' की 6 वर्गाकार सतहें होती हैं, सब एक जैसी।' : ' डिब्बे जैसा होता है: 6 सपाट सतहें, कुछ लंबी।')),
        { label: function (x) { return txt(SOLIDS[x][0]); }, wide: true });
    }
    var roll = v === 1, good = roll ? pick(['sphere', 'cylinder']) : pick(['cube', 'cuboid']), bad = shuffle(roll ? ['cube', 'cuboid'] : ['sphere', 'cylinder', 'cone']).slice(0, 2);
    var items = shuffle([good].concat(bad)).map(function (k) { return [k, pick(SOLIDS[k][1])]; }), ansE = items.filter(function (x) { return x[0] === good; })[0][1];
    return Q(roll ? T('Which one can roll?', 'कौन-सी चीज़ लुढ़क सकती है?') : T('Which one has only flat faces?', 'किसकी सारी सतहें सपाट हैं?'), null, items.map(function (x) { return x[1]; }), ansE,
      roll ? T('Things with a curved side can roll. Flat faces only slide.', 'घुमावदार सतह वाली चीज़ें लुढ़कती हैं। सपाट सतहें बस फिसलती हैं।') : T('Boxes and dice have only flat faces, so they can be stacked.', 'डिब्बे और पासे की सारी सतहें सपाट होती हैं, इसलिए वे एक के ऊपर एक रखे जा सकते हैं।'),
      { big: true });
  };

  /* tap a number on a number line: 7 points, labels only at the two ends, so the child has to count the jumps */
  function lineTap(lo, step, want, say, why) {
    var W = 6, u = 300 / W, chosen = null, marks = {}, g = s('svg', { viewBox: '-14 0 352 96', class: 'jsvg jline', role: 'group', 'aria-label': lo + ' – ' + (lo + W * step) });
    g.appendChild(s('line', { x1: 2, y1: 60, x2: 322, y2: 60, stroke: '#1F2340', 'stroke-width': 3 }));
    for (var i = 0; i <= W; i++) (function (i) {
      var val = lo + i * step, x = 12 + i * u, end = i === 0 || i === W, grp = s('g', { class: 'jpt', tabindex: 0, role: 'button', 'aria-label': String(val) });
      grp.appendChild(s('rect', { x: x - u / 2, y: 30, width: u, height: 64, fill: 'transparent' }));
      grp.appendChild(s('line', { x1: x, y1: 50, x2: x, y2: 70, stroke: '#1F2340', 'stroke-width': 2 }));
      var c = s('circle', { cx: x, cy: 60, r: 8, fill: '#FFB020', stroke: '#4B3FD8', 'stroke-width': 2, opacity: 0 });
      grp.appendChild(c);
      grp.appendChild(s('text', { x: x, y: 90, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: end ? '#1F2340' : 'transparent', class: 'jlbl' }, String(val)));
      function sel() { if (chosen != null) marks[chosen].setAttribute('opacity', 0); chosen = val; c.setAttribute('opacity', 1); SFX.hop(); }
      grp.addEventListener('click', sel);
      grp.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel(); } });
      marks[val] = c; g.appendChild(grp);
    })(i);
    return Q(say, g, null, want, why, { val: function () { return chosen; }, onReveal: function () { [].forEach.call(g.querySelectorAll('.jlbl'), function (t) { t.setAttribute('fill', '#5A5E7C'); }); } });
  }
  GEN.n200 = function () {
    var v = R(3);
    if (v === 0) {
      var lo = ri(9, 13) * 10, k = ri(1, 5), want = lo + k * 10;
      return lineTap(lo, 10, want, T('Each jump is 10. Tap where ' + want + ' goes.', 'हर छलाँग 10 की है। ' + want + ' कहाँ आएगा, उसे छुओ।'),
        T('From ' + lo + ', count in tens: ' + [1, 2, 3, 4, 5].slice(0, k).map(function (j) { return lo + j * 10; }).join(', ') + '.', lo + ' से दस-दस करके गिनो: ' + [1, 2, 3, 4, 5].slice(0, k).map(function (j) { return lo + j * 10; }).join(', ') + '।'));
    }
    if (v === 1) {
      var tt = ri(0, 9), oo = ri(0, 9), n = 100 + tt * 10 + oo;
      return Q(T('What number do the bundles show?', 'गट्ठर कौन-सी संख्या दिखाते हैं?'), blocks(1, tt, oo), numOpts(n, 3, 100, 4, [100 + oo * 10 + tt, n + 10, n - 10].filter(function (x) { return x !== n && x <= 199; })), n,
        T('1 hundred, ' + tt + ' tens and ' + oo + ' ones make ' + n + '.', '1 सैकड़ा, ' + tt + ' दहाई और ' + oo + ' इकाई मिलकर ' + n + ' बनते हैं।'));
    }
    var a = ri(101, 198), after = R(2) === 0, ans = after ? a + 1 : a - 1;
    return Q(after ? T('Which number comes just after ' + a + '?', a + ' के ठीक बाद कौन-सी संख्या आती है?') : T('Which number comes just before ' + a + '?', a + ' के ठीक पहले कौन-सी संख्या आती है?'),
      bigText(after ? a + ', ?' : '?, ' + a), numOpts(ans, 2, 100, 4, [after ? a - 1 : a + 1, ans + 10]), ans,
      T((after ? 'One more than ' : 'One less than ') + a + ' is ' + ans + '.', a + (after ? ' से एक ज़्यादा ' : ' से एक कम ') + ans + ' है।'));
  };
  GEN.n1000 = function () {
    var v = R(3);
    if (v === 0) {
      var lo = ri(0, 3) * 100, k = ri(1, 5), want = lo + k * 100;
      return lineTap(lo, 100, want, T('Each jump is 100. Tap where ' + want + ' goes.', 'हर छलाँग 100 की है। ' + want + ' कहाँ आएगा, उसे छुओ।'),
        T('Count in hundreds from ' + lo + ' until you reach ' + want + '.', lo + ' से सौ-सौ करके ' + want + ' तक गिनो।'));
    }
    if (v === 1) {
      var n = ri(101, 989), lower = Math.floor(n / 100) * 100, upper = lower + 100, near = n - lower < upper - n ? lower : upper;
      if (n - lower === 50) n += 1, near = upper;
      return Q(T('Birbal counts about ' + n + ' crows. Is that nearer to ' + lower + ' or ' + upper + '?', 'बीरबल लगभग ' + n + ' कौवे गिनता है। यह ' + lower + ' के पास है या ' + upper + ' के?'), bigText(lower + ' ← ' + n + ' → ' + upper), [lower, upper], near,
        T(n + ' is ' + (n - lower) + ' away from ' + lower + ' and ' + (upper - n) + ' away from ' + upper + '.', n + ', ' + lower + ' से ' + (n - lower) + ' दूर है और ' + upper + ' से ' + (upper - n) + ' दूर।'), { big: true });
    }
    var hh = ri(1, 9), t2 = ri(0, 9), o2 = ri(0, 9), m = hh * 100 + t2 * 10 + o2, ask = pick(['h', 't', 'o']), ans = ask === 'h' ? hh : ask === 't' ? t2 : o2;
    return Q(ask === 'h' ? T('How many hundreds are in ' + m + '?', m + ' में कितने सैकड़े हैं?') : ask === 't' ? T('How many tens (after the hundreds) are in ' + m + '?', m + ' में (सैकड़ों के बाद) कितनी दहाइयाँ हैं?') : T('How many ones are in ' + m + '?', m + ' में कितनी इकाइयाँ हैं?'),
      bigText(String(m)), numOpts(ans, 3, 0, 4, [hh, t2, o2].filter(function (x) { return x !== ans; })), ans,
      T(m + ' = ' + hh + ' hundreds + ' + t2 + ' tens + ' + o2 + ' ones.', m + ' = ' + hh + ' सैकड़े + ' + t2 + ' दहाई + ' + o2 + ' इकाई।'));
  };

  GEN.hidden = function () {
    if (R(3) === 0) {
      var tgt = pick([10, 20]), said = ri(1, tgt - 1);
      return Q(T('Nani Maa says ' + said + '. Say the number that makes ' + tgt + '.', 'नानी माँ ' + said + ' बोलती हैं। वह संख्या बोलो जिससे ' + tgt + ' बने।'), bigText(said + ' + ? = ' + tgt), numOpts(tgt - said, 3, 0, 4, [tgt - said + 1, tgt - said - 1]), tgt - said,
        T(said + ' + ' + (tgt - said) + ' = ' + tgt + '. Count on from ' + said + ' to ' + tgt + '.', said + ' + ' + (tgt - said) + ' = ' + tgt + '। ' + said + ' से ' + tgt + ' तक आगे गिनो।'));
    }
    var total = ri(10, 30), shown = ri(4, total - 2), hid = total - shown;
    var pic = h('div', { class: 'jcol' }, shown <= 12 ? objs('🌰', shown, false, 'small') : bigText(shown + ' 🌰'), h('div', { class: 'jemoji', 'aria-hidden': 'true' }, '🧣 = ?'));
    return Q(T('There were ' + total + ' seeds. ' + shown + ' are on the table. How many are hidden under the handkerchief?', 'कुल ' + total + ' बीज थे। ' + shown + ' मेज़ पर हैं। रूमाल के नीचे कितने छिपे हैं?'), pic, numOpts(hid, 3, 1, 4, [hid + 1, hid - 1, total]), hid,
      T(total + ' − ' + shown + ' = ' + hid + '. Or count on from ' + shown + ' to ' + total + '.', total + ' − ' + shown + ' = ' + hid + '। या ' + shown + ' से ' + total + ' तक आगे गिनो।'));
  };

  GEN.span = function () {
    var v = R(3);
    if (v === 2) return GEN.measure(4);   // a real ruler, sometimes not starting at 0
    if (v === 0) {
      var who = shuffle([['Leena', 'लीना'], ['Adi', 'आदि'], ['Shelly', 'शेली'], ['Ravi', 'रवि']]).slice(0, 2), a = ri(5, 8), b = a + ri(1, 3), longer = who[0];
      return Q(T(who[0][0] + ' measures the table: ' + a + ' hand spans. ' + who[1][0] + ' gets ' + b + ' hand spans. Whose hand span is longer?', who[0][1] + ' ने मेज़ नापी: ' + a + ' बालिश्त। ' + who[1][1] + ' को ' + b + ' बालिश्त मिले। किसकी बालिश्त लंबी है?'),
        h('div', { class: 'jemoji', 'aria-hidden': 'true' }, '✋ 📏'), shuffle([who[0], who[1]]).map(function (x) { return x[0]; }), longer[0],
        T('Same table, fewer spans: each span must be longer. So ' + longer[0] + '’s hand span is longer.', 'मेज़ एक ही है; कम बालिश्त मतलब हर बालिश्त लंबी है। इसलिए ' + longer[1] + ' की बालिश्त लंबी है।'),
        { label: function (x) { return MB.lang === 'hi' ? who.filter(function (w) { return w[0] === x; })[0][1] : x; }, show: function (x) { return MB.lang === 'hi' ? who.filter(function (w) { return w[0] === x; })[0][1] : x; }, wide: true });
    }
    var door = ri(5, 9), win = ri(2, door - 2), diff = door - win;
    return Q(T('The door is ' + door + ' paper strips tall. The window is ' + win + ' strips tall. How many strips taller is the door?', 'दरवाज़ा ' + door + ' काग़ज़ की पट्टियाँ ऊँचा है। खिड़की ' + win + ' पट्टियाँ ऊँची है। दरवाज़ा कितनी पट्टियाँ ज़्यादा ऊँचा है?'),
      h('div', { class: 'jemoji', 'aria-hidden': 'true' }, '🚪 🖼️'), numOpts(diff, 2, 1, 4, [door + win]), diff,
      T(door + ' − ' + win + ' = ' + diff + ' strips.', door + ' − ' + win + ' = ' + diff + ' पट्टियाँ।'));
  };

  /* bead malas from the Surajkund fair: make it the same on both sides of the knot */
  var BEAD = { P: '#E4577F', T: '#19B6C8' };
  function malaSVG(str) {
    var g = s('svg', { viewBox: '0 0 260 48', class: 'jsvg jmalas', role: 'img', 'aria-label': str });
    var sp = 236 / str.length;
    g.appendChild(s('line', { x1: 6, y1: 24, x2: 254, y2: 24, stroke: '#8A6A1E', 'stroke-width': 2 }));
    str.split('').forEach(function (c, i) { g.appendChild(s('circle', { cx: 12 + sp / 2 + i * sp + (i >= str.length / 2 ? 12 : 0), cy: 24, r: 14, fill: BEAD[c], stroke: '#1F2340', 'stroke-width': 2 })); });
    g.appendChild(s('line', { x1: 130, y1: 4, x2: 130, y2: 44, stroke: '#4B3FD8', 'stroke-width': 2, 'stroke-dasharray': '4 3' }));
    return g;
  }
  function rev(x) { return x.split('').reverse().join(''); }
  function randLeft() { var l; do { l = ''; for (var i = 0; i < 3; i++) l += R(2) ? 'P' : 'T'; } while (l === 'PPP' || l === 'TTT'); return l; }   // 3 + 3 beads: all the same size and fits a 320 px phone
  GEN.mala = function () {
    var left = randLeft(), want = rev(left);
    if (R(2) === 0) {
      var good = left + want, bad1 = left + rev(want.slice(1) + want[0]) , bad2 = left + left;
      if (bad1 === good) bad1 = left + (want[0] === 'P' ? 'T' : 'P') + want.slice(1);
      if (bad2 === good) bad2 = left + rev(left).replace(/^./, function (c) { return c === 'P' ? 'T' : 'P'; });
      var items = shuffle([good, bad1, bad2].filter(function (x, i, a) { return a.indexOf(x) === i; }));
      return Q(T('Which mala looks the same on both sides of the blue line?', 'कौन-सी माला नीली लाइन के दोनों तरफ़ एक जैसी दिखती है?'), null, items, good,
        T('Fold it at the line in your mind: each bead must meet a bead of the same colour.', 'मन में लाइन पर मोड़ो: हर मोती को उसी रंग का मोती मिलना चाहिए।'),
        { show: function (x) { return malaSVG(x); }, label: function (x) { return String(items.indexOf(x) + 1); }, wide: true });
    }
    var right = ['T', 'T', 'T']; if (right.join('') === want) right = ['P', 'P', 'P'];
    var wrap = h('div', { class: 'jbuild jmala' }), row1 = h('div', { class: 'jmalarow' });
    function bead(c, tap, i) {
      var dot = h('i', { style: 'background:' + BEAD[c] });
      var b = h(tap ? 'button' : 'span', tap ? { class: 'jbead', type: 'button', 'aria-label': txt(T('bead ', 'मोती ')) + (i + 4), 'aria-pressed': c === 'P' ? 'true' : 'false' } : { class: 'jbead fixed', 'aria-hidden': 'true' }, dot);
      if (tap) b.addEventListener('click', function () { right[i] = right[i] === 'P' ? 'T' : 'P'; dot.style.background = BEAD[right[i]]; b.setAttribute('aria-pressed', right[i] === 'P' ? 'true' : 'false'); SFX.pop(); });
      b.paint = function (k) { dot.style.background = BEAD[k]; b.setAttribute('aria-pressed', k === 'P' ? 'true' : 'false'); };
      return b;
    }
    left.split('').forEach(function (c) { row1.appendChild(bead(c, false)); });
    row1.appendChild(h('span', { class: 'jknot', 'aria-hidden': 'true' }));
    var tapBeads = right.map(function (c, i) { var b = bead(c, true, i); row1.appendChild(b); return b; });
    wrap.appendChild(row1);
    wrap.appendChild(h('p', { class: 'muted small' }, txt(T('Tap a bead on the right to change its colour.', 'दाईं ओर के मोती को छूकर उसका रंग बदलो।'))));
    return Q(T('Colour the right half so the mala is the same on both sides.', 'दाईं आधी माला को रंगो, ताकि माला दोनों तरफ़ एक जैसी हो।'), wrap, null, want,
      T('Mirror it: the bead next to the knot matches the bead on the other side of the knot, and so on outwards.', 'शीशे की तरह: गाँठ के पास वाला मोती गाँठ के दूसरी तरफ़ वाले मोती से मिलता है, फिर बाहर की ओर ऐसे ही।'),
      { val: function () { return right.join(''); }, onReveal: function () { want.split('').forEach(function (c, i) { right[i] = c; tapBeads[i].paint(c); }); } });
  };

  function genFor(tp) { var g = Array.isArray(tp.g) ? pick(tp.g) : tp.g; return GEN[g](tp.lv); }

  /* ================= topics, class by class (NCERT 2026-27 books; `pdf` only where the chapter title clearly matches) ================= */
  var TOPICS = [
    // Class 1: Joyful Mathematics
    { id: 'c1_count', cls: 1, e: '🔢', t: T('How many?', 'कितने?'), g: 'count', lv: 1, pdf: 'aejm105' },
    { id: 'c1_long', cls: 1, e: '📏', t: T('Long, tall and round', 'लंबा, ऊँचा और गोल'), g: 'measure', lv: 1, pdf: 'aejm102' },
    { id: 'c1_more', cls: 1, e: '⚖️', t: T('More or fewer', 'ज़्यादा या कम'), g: ['compare', 'compare', 'sign'], lv: 1 },
    { id: 'c1_make10', cls: 1, e: '🔟', t: T('Making 10', '10 बनाओ'), g: ['make10', 'make10', 'missing'], lv: 1, pdf: 'aejm104' },
    { id: 'c1_add', cls: 1, e: '➕', t: T('Putting together', 'जोड़ना'), g: ['add', 'hop'], lv: 1 },
    { id: 'c1_sub', cls: 1, e: '➖', t: T('Taking away', 'घटाना'), g: ['sub', 'hop'], lv: 1 },
    { id: 'c1_pattern', cls: 1, e: '🔁', t: T('Patterns', 'पैटर्न'), g: 'pattern', lv: 1 },
    { id: 'c1_money', cls: 1, e: '💰', t: T('Coins', 'सिक्के'), g: ['money', 'pay'], lv: 1, pdf: 'aejm112' },
    // Class 2: Joyful Mathematics
    { id: 'c2_count', cls: 2, e: '🔢', t: T('Counting to 20', '20 तक गिनती'), g: 'count', lv: 2 },
    { id: 'c2_place', cls: 2, e: '📦', t: T('Tens and ones', 'दहाई और इकाई'), g: ['place', 'place', 'sign'], lv: 2, pdf: 'bejm103' },
    { id: 'c2_addsub', cls: 2, e: '➕', t: T('Add and subtract', 'जोड़ और घटाव'), g: ['addsub', 'hop', 'missing'], lv: 2 },
    { id: 'c2_shapes', cls: 2, e: '🔺', t: T('Shapes around us', 'हमारे आस-पास के आकार'), g: 'shapes', lv: 2, pdf: 'bejm102' },
    { id: 'c2_groups', cls: 2, e: '👥', t: T('Grouping and sharing', 'समूह बनाना और बाँटना'), g: 'groups', lv: 2, pdf: 'bejm108' },
    { id: 'c2_pattern', cls: 2, e: '🔁', t: T('Patterns', 'पैटर्न'), g: 'pattern', lv: 2 },
    { id: 'c2_money', cls: 2, e: '💰', t: T('Money', 'पैसे'), g: ['money', 'pay'], lv: 2 },
    { id: 'c2_data', cls: 2, e: '📊', t: T('Data handling', 'आँकड़े'), g: 'data', lv: 2, pdf: 'bejm111' },
    // Class 3: Textbook of Mathematics
    // Class 3: Maths Mela, in NCERT chapter order (Dec 2026: every chapter has its own game)
    { id: 'c3_name', cls: 3, e: '🐄', t: T('What’s in a name? (tally marks)', 'नाम में क्या है? (मिलान निशान)'), g: 'tally', lv: 3, pdf: 'cemm101' },
    { id: 'c3_toys', cls: 3, e: '🧸', t: T('Toy joy (solid shapes)', 'खिलौनों का मज़ा (ठोस आकार)'), g: 'solid', lv: 3, pdf: 'cemm102' },
    { id: 'c3_200', cls: 3, e: '💯', t: T('Double century (numbers to 200)', 'दोहरा शतक (200 तक संख्याएँ)'), g: 'n200', lv: 3, pdf: 'cemm103' },
    { id: 'c3_nani', cls: 3, e: '👵', t: T('Vacation with Nani Maa', 'नानी माँ के साथ छुट्टियाँ'), g: ['hidden', 'hidden', 'addsub'], lv: 2, pdf: 'cemm104' },
    { id: 'c3_shapes', cls: 3, e: '🔷', t: T('Fun with shapes', 'आकारों के साथ मज़ा'), g: 'shapes', lv: 3, pdf: 'cemm105' },
    { id: 'c3_place', cls: 3, e: '🏠', t: T('House of hundreds', 'सैकड़ों का घर'), g: ['place', 'place', 'sign'], lv: 3, pdf: 'cemm106' },
    { id: 'c3_times', cls: 3, e: '🎀', t: T('Raksha Bandhan (times)', 'रक्षा बंधन (गुणा)'), g: ['groups', 'array', 'missing'], lv: 3, pdf: 'cemm107' },
    { id: 'c3_share', cls: 3, e: '🍬', t: T('Fair share', 'बराबर बाँटो'), g: 'share', lv: 3, pdf: 'cemm108' },
    { id: 'c3_h2', cls: 3, e: '🐦', t: T('House of hundreds II (to 1000)', 'सैकड़ों का घर II (1000 तक)'), g: 'n1000', lv: 3, pdf: 'cemm109' },
    { id: 'c3_party', cls: 3, e: '✋', t: T('Fun at class party (length)', 'कक्षा की पार्टी (लंबाई)'), g: 'span', lv: 3, pdf: 'cemm110' },
    { id: 'c3_lift', cls: 3, e: '🏋️', t: T('Filling and lifting', 'भरना और उठाना'), g: 'measure', lv: 3, pdf: 'cemm111' },
    { id: 'c3_addsub', cls: 3, e: '🌱', t: T('Give and take', 'लेना और देना'), g: ['addsub', 'addsub', 'money', 'pay'], lv: 3, pdf: 'cemm112' },
    { id: 'c3_time', cls: 3, e: '🕒', t: T('Time goes on', 'समय चलता रहता है'), g: ['clock', 'setclock'], lv: 1, pdf: 'cemm113' },
    { id: 'c3_fair', cls: 3, e: '📿', t: T('The Surajkund fair (symmetry)', 'सूरजकुंड मेला (सममिति)'), g: ['mala', 'mala', 'symmetry'], lv: 3, pdf: 'cemm114' },
    // Class 4: Maths Mela
    { id: 'c4_thou', cls: 4, e: '🔢', t: T('Thousands around us', 'हमारे आस-पास हज़ार'), g: ['thousands', 'thousands', 'sign'], lv: 4, pdf: 'demm104' },
    { id: 'c4_times', cls: 4, e: '✖️', t: T('Equal groups', 'बराबर समूह'), g: ['groups', 'array', 'missing'], lv: 4, pdf: 'demm109' },
    { id: 'c4_share', cls: 4, e: '🍬', t: T('Sharing and dividing', 'बाँटना और भाग'), g: 'share', lv: 4, pdf: 'demm105' },
    { id: 'c4_ruler', cls: 4, e: '📏', t: T('Measuring length', 'लंबाई नापना'), g: 'measure', lv: 4, pdf: 'demm106' },
    { id: 'c4_clock', cls: 4, e: '⏰', t: T('Ticking clocks', 'टिक-टिक घड़ी'), g: ['clock', 'setclock'], lv: 2, pdf: 'demm112' },
    { id: 'c4_frac', cls: 4, e: '🍕', t: T('Halves and quarters', 'आधा और चौथाई'), g: 'fraction', lv: 4 },
    { id: 'c4_sym', cls: 4, e: '🦋', t: T('Fun with symmetry', 'सममिति का मज़ा'), g: 'symmetry', lv: 4, pdf: 'demm111' },
    { id: 'c4_pattern', cls: 4, e: '🔁', t: T('Patterns around us', 'हमारे आस-पास पैटर्न'), g: 'pattern', lv: 4, pdf: 'demm103' },
    { id: 'c4_area', cls: 4, e: '🔲', t: T('Counting squares (area)', 'खाने गिनो (क्षेत्रफल)'), g: 'area', lv: 4 },
    { id: 'c4_data', cls: 4, e: '📊', t: T('Data handling', 'आँकड़े'), g: 'data', lv: 4, pdf: 'demm114' },
    // Class 5: Maths Mela
    { id: 'c5_big', cls: 5, e: '🚆', t: T('Big numbers: add and subtract', 'बड़ी संख्याएँ: जोड़ो-घटाओ'), g: 'addsub', lv: 4, pdf: 'eemm101' },
    { id: 'c5_frac', cls: 5, e: '🍕', t: T('Fractions', 'भिन्न'), g: 'fraction', lv: 5, pdf: 'eemm102' },
    { id: 'c5_angle', cls: 5, e: '📐', t: T('Angles as turns', 'घुमाव से कोण'), g: 'angle', lv: 5, pdf: 'eemm103' },
    { id: 'c5_times', cls: 5, e: '✖️', t: T('Multiplying bigger numbers', 'बड़ी संख्याओं का गुणा'), g: 'groups', lv: 5 },
    { id: 'c5_weight', cls: 5, e: '⚖️', t: T('Weight and capacity', 'भार और धारिता'), g: 'convert', lv: 'wc', pdf: 'eemm108' },
    { id: 'c5_secs', cls: 5, e: '⏱️', t: T('Racing seconds', 'सेकंड की दौड़'), g: 'convert', lv: 'time', pdf: 'eemm112' },
    { id: 'c5_area', cls: 5, e: '🔲', t: T('Area and perimeter', 'क्षेत्रफल और परिमाप'), g: 'area', lv: 5 },
    { id: 'c5_sym', cls: 5, e: '🌺', t: T('Symmetrical designs', 'सममित डिज़ाइन'), g: 'symmetry', lv: 5, pdf: 'eemm110' },
    { id: 'c5_data', cls: 5, e: '📊', t: T('Data through pictures', 'चित्रों से आँकड़े'), g: 'data', lv: 5, pdf: 'eemm115' }
  ];
  var BY = {}; TOPICS.forEach(function (tp) { BY[tp.id] = tp; });

  /* ================= bridges: how the ideas build on each other, from Class 1 to Class 5 =================
     Each chain is an order of ideas where the later one needs the earlier one. A topic's `needs` is the idea just
     before it in its first chain: question 1 of every game is a warm-up from it, and a child who finds a game hard
     is sent back across that bridge first. */
  var CHAINS = [
    { e: '🔢', t: T('Numbers and place value', 'संख्याएँ और स्थानीय मान'), ids: ['c1_count', 'c1_more', 'c2_count', 'c3_name', 'c2_place', 'c3_200', 'c3_place', 'c3_h2', 'c4_thou', 'c5_big'] },
    { e: '➕', t: T('Adding and taking away', 'जोड़ना और घटाना'), ids: ['c1_add', 'c1_sub', 'c1_make10', 'c2_addsub', 'c3_nani', 'c3_addsub', 'c5_big'] },
    { e: '✖️', t: T('Groups, times and sharing', 'समूह, गुणा और बाँटना'), ids: ['c2_groups', 'c3_times', 'c4_times', 'c5_times'] },
    { e: '🍕', t: T('Sharing to fractions', 'बाँटने से भिन्न तक'), ids: ['c3_share', 'c4_share', 'c4_frac', 'c5_frac'] },
    { e: '🔷', t: T('Shapes, symmetry and turns', 'आकार, सममिति और घुमाव'), ids: ['c2_shapes', 'c3_toys', 'c3_shapes', 'c3_fair', 'c4_sym', 'c5_sym', 'c5_angle'] },
    { e: '📏', t: T('Measuring', 'नापना'), ids: ['c1_long', 'c3_party', 'c3_lift', 'c4_ruler', 'c4_area', 'c5_area', 'c5_weight'] },
    { e: '⏰', t: T('Time', 'समय'), ids: ['c3_time', 'c4_clock', 'c5_secs'] },
    { e: '💰', t: T('Money', 'पैसे'), ids: ['c1_money', 'c2_money', 'c3_addsub'] },
    { e: '🔁', t: T('Patterns and data', 'पैटर्न और आँकड़े'), ids: ['c1_pattern', 'c2_pattern', 'c4_pattern', 'c2_data', 'c4_data', 'c5_data'] }
  ];
  CHAINS.forEach(function (ch) {
    ch.ids.forEach(function (id, i) { var tp = BY[id]; if (tp && i > 0 && !tp.needs && BY[ch.ids[i - 1]].cls <= tp.cls) tp.needs = ch.ids[i - 1]; });
  });
  BY.c3_times.needs = 'c2_groups'; BY.c3_share.needs = 'c2_groups'; BY.c2_data.needs = 'c2_count'; 
  BY.c4_share.needs = 'c3_share'; BY.c5_big.needs = 'c3_addsub';
  BY.c1_add.needs = 'c1_count'; BY.c2_groups.needs = 'c2_count'; BY.c2_shapes.needs = 'c1_long'; BY.c1_money.needs = 'c1_count'; BY.c4_clock.needs = 'c3_time';
  function leadsTo(tp) {
    for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].needs === tp.id && TOPICS[i].cls >= tp.cls) return TOPICS[i];
    return null;
  }
  function topicsFor(c) { return TOPICS.filter(function (tp) { return tp.cls === c; }); }
  function nextTopic(c) {
    var list = topicsFor(c), i;
    for (i = 0; i < list.length; i++) if (!best(list[i].id)) return list[i];
    var low = list[0]; for (i = 1; i < list.length; i++) if (best(list[i].id) < best(low.id)) low = list[i];
    return best(low.id) < 3 ? low : null;
  }
  function chapterOf(pdf) {
    var nc = A.D.ncert; if (!pdf || !nc) return null;
    for (var i = 0; i < nc.books.length; i++) for (var k = 0; k < nc.books[i].chapters.length; k++) if (nc.books[i].chapters[k].pdf === pdf) return nc.books[i].chapters[k];
    return null;
  }

  /* ================= words used on the play screens ================= */
  var W = {
    hello: T('Hi {name}! Let’s play maths.', 'नमस्ते {name}! चलो गणित खेलें।'),
    hello0: T('Hi! Let’s play maths.', 'नमस्ते! चलो गणित खेलें।'),
    sub: T('Pick a game. Every game links to the one before and after it. 🌉', 'कोई खेल चुनो। हर खेल पिछले और अगले खेल से जुड़ा है। 🌉'),
    playNext: T('Play', 'खेलो'), allDone: T('You have 3 stars in every game! Play any one again.', 'हर खेल में 3 तारे मिल गए! कोई भी फिर से खेलो।'),
    sound: T('Sounds', 'ध्वनि'), on: T('on', 'चालू'), off: T('off', 'बंद'),
    change: T('Change class', 'कक्षा बदलो'), games: T('Games for Class {n}', 'कक्षा {n} के खेल'),
    listen: T('Hear it again', 'फिर से सुनो'), check: T('Check ✓', 'जाँचो ✓'), next: T('Next ▶', 'आगे ▶'), finish: T('See my stars ▶', 'मेरे तारे देखो ▶'),
    exit: T('Stop the game', 'खेल रोको'), tryAgain: T('Not yet. Try again!', 'अभी नहीं। फिर से कोशिश करो!'), howTo: T('Here is how:', 'ऐसे करते हैं:'),
    praise: [T('Well done!', 'शाबाश!'), T('Super!', 'बहुत बढ़िया!'), T('You got it!', 'सही जवाब!'), T('Brilliant!', 'कमाल है!'), T('Yes! Great thinking.', 'हाँ! बहुत अच्छा सोचा।')],
    end3: T('Amazing! All 5 right the first time.', 'कमाल! पाँचों पहली बार में सही।'), end2: T('Great work! Play again for 3 stars.', 'बहुत बढ़िया! 3 तारों के लिए फिर से खेलो।'),
    end1: T('Good try! Every game makes you stronger.', 'अच्छी कोशिश! हर खेल तुम्हें और मज़बूत बनाता है।'),
    again: T('Play again', 'फिर से खेलो'), nextGame: T('Next game', 'अगला खेल'), map: T('All games', 'सारे खेल'),
    sticker: T('New sticker!', 'नया स्टिकर!'), book: T('In your NCERT book: Chapter {n}, {title}', 'तुम्हारी NCERT किताब में: अध्याय {n}, {title}'),
    stickTitle: T('My stickers', 'मेरे स्टिकर'), stickSub: T('Finish a game to get its sticker. {a} of {b} so far, {s} stars.', 'खेल पूरा करो और स्टिकर पाओ। अब तक {b} में से {a}, {s} तारे।'),
    stickSub1: T('Finish a game to get its sticker. {a} of {b} so far, 1 star.', 'खेल पूरा करो और स्टिकर पाओ। अब तक {b} में से {a}, 1 तारा।'),
    pickFirst: T('Tap your answer on the picture first.', 'पहले चित्र पर अपना जवाब छुओ।'), bridgesBtn: T('Bridges', 'पुल'), warm: T('Warm-up from “{t}” (Class {n})', 'तैयारी: “{t}” से (कक्षा {n})'),
    buildBridge: T('Build the bridge first: {e} {t}', 'पहले पुल बनाओ: {e} {t}'), crossBridge: T('Cross the bridge: {e} {t} (Class {n})', 'पुल पार करो: {e} {t} (कक्षा {n})'),
    brTitle: T('Maths bridges', 'गणित के पुल'), brSub: T('Each idea is built on the one before it. Light up the stars from left to right; your next step glows.', 'हर विचार पिछले विचार पर बना है। बाएँ से दाएँ तारे जगाओ; तुम्हारा अगला कदम चमकता है।'),
    brNext: T('Next step', 'अगला कदम'), brStuck: T('Stuck on a bigger topic? Find the gap', 'किसी बड़े विषय में अटके? कमी ढूँढो'),
    story: T('Story: {t}', 'कहानी: {t}'), bigIdea: T('The big idea', 'मुख्य बात'), inLife: T('In real life', 'असली ज़िंदगी में'), tryHome: T('Try it at home', 'घर पर करके देखो'),
    prev: T('Back', 'पीछे'), letsPlay: T('Let’s play!', 'चलो खेलें!'), noStory: T('The story could not load. Let’s play instead!', 'कहानी नहीं खुली। चलो खेलते हैं!'),
    stTitle: T('Maths stories', 'गणित की कहानियाँ'), stSub: T('A short comic for every idea. Read it, then play the game.', 'हर विचार की एक छोटी कॉमिक। पढ़ो, फिर खेल खेलो।'), read: T('Read', 'पढ़ो'),
    storiesBtn: T('Stories', 'कहानियाँ'), yourTurn: T('Your turn', 'तुम्हारी बारी'), hint: T('Hint', 'संकेत'),
    practiceNote: T('Practice: no stars, take your time.', 'अभ्यास: कोई तारे नहीं, आराम से करो।'), startGame: T('Start the game', 'खेल शुरू करो'),
    seeLast: T('See my last answer', 'मेरा पिछला जवाब देखो'), seeAnswers: T('See my answers', 'मेरे जवाब देखो'),
    backQ: T('Back to my question ▶', 'मेरे सवाल पर वापस ▶'), backStars: T('Back to my stars ▶', 'मेरे तारों पर वापस ▶'), skip: T('Skip', 'छोड़ो'),
    storyFirst: T('Story before a new game', 'नए खेल से पहले कहानी'), watch: T('Watch the video', 'वीडियो देखो'), video: T('Video', 'वीडियो'),
    videoNote: T('Plays from YouTube. Needs internet.', 'YouTube से चलेगा। इंटरनेट चाहिए।'), needNet: T('No internet right now. Read the story instead!', 'अभी इंटरनेट नहीं है। कहानी पढ़ो!'), seeStory: T('See the story', 'कहानी देखो'),
    other: T('Other classes', 'दूसरी कक्षाएँ'), qOf: T('Question {i} of {n}', 'सवाल {i} / {n}'), older: T('Class 6 to 10 lessons', 'कक्षा 6 से 10 के पाठ')
  };
  function w(k, vars) { var str = txt(W[k]); if (vars) str = str.replace(/\{(\w+)\}/g, function (m, x) { return vars[x] != null ? vars[x] : m; }); return str; }

  function stars(n, max, cls) {
    var b = h('span', { class: 'jstars ' + (cls || ''), 'aria-label': n + ' / ' + (max || 3) });
    for (var i = 0; i < (max || 3); i++) b.appendChild(h('span', { class: i < n ? 'on' : '', 'aria-hidden': 'true' }, '★'));
    return b;
  }
  function confetti(n) {
    var box = h('div', { class: 'jconfetti', 'aria-hidden': 'true' }), cols = ['#FFB020', '#E4577F', '#19B6C8', '#4B3FD8', '#2E9E5B'];
    for (var i = 0; i < (n || 40); i++) box.appendChild(h('i', { style: 'left:' + R(100) + '%;background:' + pick(cols) + ';animation-delay:' + R(400) + 'ms;animation-duration:' + (1100 + R(900)) + 'ms;transform:rotate(' + R(360) + 'deg)' }));
    document.body.appendChild(box);
    setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 2600);
  }
  function toggles() {
    var j = J(), wrap = h('div', { class: 'jtoggles' });
    function tg() {
      var b = h('button', { class: 'chip' + (j.sound ? ' on' : ''), type: 'button', 'aria-pressed': j.sound ? 'true' : 'false' }, (j.sound ? '🎵' : '🔕') + ' ' + w('sound') + ': ' + w(j.sound ? 'on' : 'off'));
      b.addEventListener('click', function () { j.sound = !j.sound; A.save(); var nb = tg(); b.parentNode.replaceChild(nb, b); if (j.sound) SFX.good(); });
      return b;
    }
    wrap.appendChild(tg());
    return wrap;
  }
  function classSheet() {
    if (MB.stages && MB.stages.openSheet) { MB.stages.openSheet(); return; }
    var st = A.st(), box = h('div', { class: 'clsrow wrap' });
    for (var i = 1; i <= 5; i++) (function (n) {
      box.appendChild(A.chip(String(n), st.cls === n, function () { st.cls = n; A.save(); A.closeSheet(false); A.renderChrome(); A.go('home'); }));
    })(i);
    A.sheetWith(w('change'), [h('h2', null, w('change')), box]);
  }

  /* ================= PLAY HOME (the student home for Classes 1 to 5) ================= */
  function playHome(el) {
    var st = A.st(), c = st.cls, list = topicsFor(c), nx = nextTopic(c);
    var grid = h('div', { class: 'home-grid' }), mainCol = h('div', { class: 'home-main' }), sideCol = h('div', { class: 'home-side' });
    var startedJ = 0;
    list.forEach(function (tp) { if (best(tp.id)) startedJ++; });
    var catchLeadJ = c >= 2 && st.goal === 'catch' && !(st.startChecked && st.startChecked[c - 1]) && startedJ === 0;
    var bannerCta = catchLeadJ
      ? h('button', { class: 'ub-go jcta', type: 'button', onclick: function () { SFX.tap(); A.go('challenge/' + (c - 1) + '/start'); } },
          h('span', { class: 'ue', 'aria-hidden': 'true' }, '🧭'),
          h('span', { class: 'grow' },
            h('span', null, MB.lang === 'hi' ? 'अपनी शुरुआत जाँचो (8 सवाल)' : 'Check my starting point'),
            h('small', null, MB.lang === 'hi' ? A.clsText(c - 1) + ' से 8 छोटे सवाल' : '8 quick questions from ' + A.clsText(c - 1))),
          h('span', { class: 'arrow', 'aria-hidden': 'true' }, '▶'))
      : (nx ? h('button', { class: 'ub-go jcta', type: 'button', onclick: function () { SFX.tap(); A.go((played(nx.id) ? 'play/' : 'learn/') + nx.id); } },
          h('span', { class: 'ue', 'aria-hidden': 'true' }, nx.e),
          h('span', { class: 'grow' }, h('span', null, w('playNext') + ': ' + txt(nx.t))),
          h('span', { class: 'arrow', 'aria-hidden': 'true' }, '▶')) : null);
    var banner = h('div', { class: 'unit-banner primary' },
      h('div', { class: 'ub-top' }, mascot('bob'),
        h('div', { class: 'grow' },
          h('span', { class: 'mbadge' }, A.clsText(c)),
          h('h1', null, st.name ? w('hello', { name: st.name }) : w('hello0')),
          h('p', { class: 'ub-sub' }, w('sub')))),
      bannerCta);
    mainCol.appendChild(banner);
    if (!catchLeadJ && MB.shell && MB.shell.startCheck) MB.shell.startCheck(mainCol, c);
    if (!nx) mainCol.appendChild(h('div', { class: 'card note' }, w('allDone')));
    mainCol.appendChild(h('div', { class: 'jhead' }, h('h2', null, w('games', { n: c })), toggles()));
    MB.shell.path(mainCol, list.map(function (tp) { return { id: tp.id, e: tp.e, t: tp.t, best: best(tp.id) }; }), nx && nx.id, function (it) { A.go('play/' + it.id); }, 0, c);
    if (MB.shell) { MB.shell.today(sideCol); MB.shell.foundations(sideCol, c); MB.shell.nextClass(sideCol, c); }
    grid.appendChild(mainCol); grid.appendChild(sideCol);
    el.appendChild(grid);
    if (MB.install && MB.install.available() && MB.install.dismissed()) el.appendChild(h('button', { class: 'linkbtn', type: 'button', onclick: MB.install.open }, '📲 ' + txt(T('Add Pillalu to the home screen', 'Pillalu को होम स्क्रीन पर जोड़ें'))));
    el.appendChild(h('p', { class: 'muted small center' }, txt(T('Everything stays on this phone. No marks, no ranks: just stars for trying.', 'सब कुछ इसी फ़ोन पर रहता है। कोई अंक या रैंक नहीं: बस कोशिश के तारे।'))));
  }

  /* ================= THE GAME ================= */
  V.play = function (el, args) {
    var tp = BY[args[0]];
    if (!tp) { A.go('home'); return; }
    var j0 = J();
    // a new idea starts with its story (wherever the child came from); the story then offers a practice question
    if (args[1] !== 'try' && j0.story && !j0.seen[tp.id] && !played(tp.id)) { location.replace('#/learn/' + tp.id); return; }
    var N = 5, sess = { i: 0, first: 0, last: '', seen: {}, practice: args[1] === 'try', hist: [], view: -1 };
    var top = h('div', { class: 'jtop' }), body = h('div', { class: 'jbody' }), revbar = h('div', { class: 'jrevbar', hidden: 'hidden' });
    el.appendChild(top); el.appendChild(body); el.appendChild(revbar);

    function drawTop() {
      top.innerHTML = '';
      var dotsEl = h('div', { class: 'jprog', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': N, 'aria-valuenow': sess.i, 'aria-label': w('qOf', { i: Math.min(sess.i + 1, N), n: N }) });
      for (var i = 0; i < N; i++) dotsEl.appendChild(h('span', { class: i < sess.i ? 'on' : i === sess.i ? 'cur' : '' }));
      top.appendChild(h('button', { class: 'iconbtn jbackbtn', type: 'button', 'aria-label': w('prev'), title: w('prev'), onclick: function () { if (sess.hist.length) review(sess.hist.length - 1); else A.go('learn/' + tp.id); } }, '←'));
      top.appendChild(h('button', { class: 'iconbtn', type: 'button', 'aria-label': w('exit'), title: MB.lang === 'hi' ? 'होम' : 'Home', onclick: function () { goBack(); } }, '🏠'));
      top.appendChild(h('span', { class: 'jtitle' }, sess.practice ? '✋ ' + w('yourTurn') : tp.e + ' ' + txt(tp.t)));
      top.appendChild(dotsEl);
      if (tp.cls >= 3 && MB.shell && MB.shell.scratchBtn) top.appendChild(MB.shell.scratchBtn());
      top.appendChild(h('button', { class: 'iconbtn jstorybtn', type: 'button', 'aria-label': w('story', { t: txt(tp.t) }), title: w('seeStory'), onclick: function () { A.go('learn/' + tp.id); } }, '📖'));
    }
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
    function make() {
      var q, key, n = 0, from = tp;
      // question 1 is a warm-up from the idea this one is built on (the bridge), when there is one
      if (sess.i === 0 && tp.needs && !sess.practice) from = BY[tp.needs];
      do { q = genFor(from); key = qKey(q); n++; } while (sess.seen[key] && n < 16);
      sess.seen[key] = 1;
      if (from !== tp) q.bridge = from;
      sess.last = key; return q;
    }
    function ask() {
      if (MB.shell && MB.shell.clearScratch) MB.shell.clearScratch();
      drawTop();
      var q = make(), tries = 0, done = false;
      body.innerHTML = ''; body.className = 'jbody' + (q.pic ? ' haspic' : '') + (q.opts ? '' : ' isbuild');   // sideways phones: picture left, answers or Check right
      var guy = mascot('bob');
      var say = MB.hx('p', { class: 'jsay' }, txt(q.say));
      if (q.bridge) { var tt = top.querySelector('.jtitle'); if (tt) { tt.className = 'jtitle jbridgetag'; tt.textContent = '🌉 ' + w('warm', { t: txt(q.bridge.t), n: q.bridge.cls }); } }   // in the top bar: adds no height (J-16)
      var qcard = h('div', { class: 'jqcard' }, guy, say);
      body.appendChild(qcard);
      if (q.pic) body.appendChild(h('div', { class: 'jpic' }, q.pic));
      var optsEl = null, btns = [];
      var feed = h('p', { class: 'jfeed', role: 'status', 'aria-live': 'polite' });
      var nextWrap = h('div', { class: 'jnextwrap' }), chk = null;
      if (q.opts) {
        chk = MB.shell.checker(nextWrap, choose, feed);
        optsEl = h('div', { class: 'jopts' + (q.wide ? ' wide' : '') + (q.big ? ' bigem' : '') + (q.opts.length === 3 ? ' three' : '') });
        q.opts.forEach(function (v) {
          var shown = q.show ? q.show(v) : String(v), b = h('button', { class: 'jopt', type: 'button' });
          if (typeof shown === 'string') MB.html(b, shown); else b.appendChild(shown);
          if (q.label) b.setAttribute('aria-label', q.label(v));
          b.addEventListener('click', function () { if (!done && !b.disabled) chk.tap(b, v); });
          btns.push([b, v]); optsEl.appendChild(b);
        });
        body.appendChild(optsEl);
      } else {
        var bc = h('button', { class: 'btn pri block jcheck', type: 'button', onclick: function () {
          if (done) return;
          var v = q.val();
          if (v == null) { feed.className = 'jfeed try'; feed.textContent = w('pickFirst'); SFX.hint(); speak(w('pickFirst'), 0, 'praise'); return; }
          judge(null, v);
        } }, w('check'));
        chk = { done: function () { if (bc.parentNode) bc.parentNode.removeChild(bc); } };
        nextWrap.appendChild(bc);
      }
      if (sess.practice) {
        var hint = h('button', { class: 'btn sm jhint', type: 'button', onclick: function () {
          if (done) return; SFX.hint(); feed.className = 'jfeed how'; feed.innerHTML = '';
          feed.appendChild(h('b', null, '💡 ')); feed.appendChild(MB.hx('span', null, txt(q.why)));
        } }, '💡 ' + w('hint'));
        body.appendChild(h('p', { class: 'jpractice' }, w('practiceNote'), ' ', hint));
      }
      body.appendChild(MB.shell.dock(feed, nextWrap));

      function choose(b, v) { if (done || b.disabled) return; judge(b, v); }
      function judge(b, v) {
        if (b) b.classList.add('picked');
        if (String(v) === String(q.ans)) {
          done = true; chk.done(); if (tries === 0 && !sess.practice) sess.first++;
          if (b) b.classList.add('right');
          if (q.onReveal) q.onReveal();
          guy.setAttribute('class', 'jmascot cheer');
          SFX.good(); MB.vibrate(20);
          sess.streak = tries === 0 ? (sess.streak || 0) + 1 : 0;
          if (sess.streak >= 2) { SFX.streak(sess.streak); feed.setAttribute('data-streak', sess.streak); }
          var p = pick(W.praise); feed.className = 'jfeed good'; feed.textContent = txt(p); speak(txt(p), 420, 'praise');
          if (tries === 0) confetti(18);
          showNext();
        } else {
          tries++; SFX.bad(); MB.vibrate(40); sess.streak = 0;
          if (b) { b.classList.add('wrong', 'was'); b.disabled = true; b.setAttribute('aria-disabled', 'true'); }
          guy.setAttribute('class', 'jmascot think');
          if (tries >= (sess.practice ? 3 : 2) || (btns.length && btns.filter(function (x) { return !x[0].disabled; }).length <= 1)) {
            done = true; chk.done();
            btns.forEach(function (x) { if (String(x[1]) === String(q.ans)) x[0].classList.add('right', 'reveal'); });
            if (q.onReveal) q.onReveal();
            feed.className = 'jfeed how'; feed.innerHTML = '';
            feed.appendChild(h('b', null, w('howTo') + ' ')); feed.appendChild(MB.hx('span', null, txt(q.why))); feed.appendChild(h('a', { class: 'jhowstory', href: '#/learn/' + (q.bridge || tp).id }, ' 📖 ' + w('seeStory')));
            setTimeout(SFX.hint, 320); showNext();
          } else {
            feed.className = 'jfeed try'; feed.textContent = w('tryAgain'); speak(w('tryAgain'), 300, 'praise');
            setTimeout(function () { if (b) b.classList.remove('wrong'); }, 450);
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
              try { history.replaceState(null, '', '#/play/' + tp.id); } catch (e) {}   // "Play again" starts the real game
              ask(); return;
            }
            sess.hist.push({ nodes: [].slice.call(body.childNodes), cls: body.className, n: sess.i });
            sess.i++; if (sess.i >= N) finish(); else ask();
          } }, sess.practice ? '▶ ' + w('startGame') : w(last ? 'finish' : 'next'));
          nextWrap.appendChild(nb);
          try { nb.focus({ preventScroll: true }); } catch (e) {}
          if (nb.scrollIntoView) { try { nb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { nb.scrollIntoView(false); } }
        }, 380);
      }
      SFX.whoosh();
    }
    function finish() {
      var j = J(), got = sess.first >= N ? 3 : sess.first >= 3 ? 2 : 1, had = best(tp.id);
      var e = j.p[tp.id] || { b: 0, n: 0 };
      e.b = Math.max(had, got); e.n = (e.n || 0) + 1; e.at = new Date().toISOString();
      if (A.scheduleReview) A.scheduleReview(e, got);
      j.p[tp.id] = e;
      if (A.syncChapterConcepts) A.syncChapterConcepts(tp.pdf, tp.lessons, got);
      if (A.addMinutes) A.addMinutes(2);
      A.save();
      if (MB.count) MB.count('done', { t: tp.id, s: got, c: A.st().cls });
      top.innerHTML = ''; body.innerHTML = ''; body.className = 'jbody';
      var st = stars(0, 3, 'big');
      var msg = w(got === 3 ? 'end3' : got === 2 ? 'end2' : 'end1'); speak(msg, 900, 'praise');
      body.appendChild(h('div', { class: 'card jend' }, mascot('cheer'), st, h('h1', null, msg),
        !had ? h('p', { class: 'jsticker' }, h('span', { class: 'bub pop', 'aria-hidden': 'true' }, tp.e), ' ', w('sticker')) : null));
      var ch = chapterOf(tp.pdf);
      if (ch) body.appendChild(h('p', { class: 'muted small center' }, w('book', { n: ch.n, title: ch.title })));
      var nx = nextTopic(tp.cls), before = tp.needs && BY[tp.needs], after = leadsTo(tp);
      var row2 = h('div', { class: 'jendbtns' });
      if (got <= 1 && before) row2.appendChild(h('button', { class: 'btn sun block', type: 'button', onclick: function () { A.go('play/' + before.id); } }, '🌉 ' + w('buildBridge', { e: before.e, t: txt(before.t) })));
      if (got >= 2 && after) row2.appendChild(h('button', { class: 'btn pri block', type: 'button', onclick: function () { A.go('play/' + after.id); } }, '🌉 ' + w('crossBridge', { e: after.e, t: txt(after.t), n: after.cls })));
      if (nx && nx.id !== tp.id && !(got >= 2 && after && after.id === nx.id)) row2.appendChild(h('button', { class: 'btn pri block', type: 'button', onclick: function () { A.go('play/' + nx.id); } }, '▶ ' + w('nextGame') + ': ' + nx.e + ' ' + txt(nx.t)));
      row2.appendChild(h('button', { class: 'btn block', type: 'button', onclick: function () { review(0); } }, '👀 ' + w('seeAnswers')));
      if (got <= 2) row2.appendChild(storyBtn(tp));
      row2.appendChild(h('button', { class: 'btn block', type: 'button', onclick: function () { A.route(); } }, '↻ ' + w('again')));
      row2.appendChild(h('button', { class: 'btn block', type: 'button', onclick: function () { A.go('home'); } }, w('map')));
      if (MB.shell) body.appendChild(MB.shell.bite(tp.pdf, 1));
      body.appendChild(row2);
      SFX.win(); confetti(60);
      for (var i = 0; i < got; i++) (function (i) { setTimeout(function () { var k = st.children[i]; if (k) { k.className = 'on pop'; SFX.star(i); } }, 500 + i * 380); })(i);
    }

    /* look back at answered questions (read-only): the question, the picture and what the child picked */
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
      top.appendChild(h('button', { class: 'iconbtn', type: 'button', 'aria-label': w('prev'), disabled: k === 0 ? 'disabled' : null, onclick: function () { SFX.tap(); review(k - 1); } }, '◀'));
      top.appendChild(h('span', { class: 'jtitle' }, '👀 ' + w('qOf', { i: hs.n + 1, n: N })));
      top.appendChild(h('button', { class: 'iconbtn', type: 'button', 'aria-label': w('next'), disabled: k >= sess.hist.length - 1 ? 'disabled' : null, onclick: function () { SFX.tap(); review(k + 1); } }, '▶'));
      revbar.innerHTML = ''; revbar.hidden = false;
      revbar.appendChild(h('button', { class: 'btn pri block', type: 'button', onclick: endReview }, w(sess.i >= N ? 'backStars' : 'backQ')));
      try { window.scrollTo(0, 0); } catch (e) {}
    }
    function endReview() {
      if (sess.view === -1) return;
      detach(top); detach(body); sess.view = -1;
      attach(top, live.top); attach(body, live.body); body.className = live.cls; live = null;
      revbar.hidden = true; revbar.innerHTML = ''; SFX.tap();
    }
    ask();
  };

  /* where to go when a game or story is closed: the last page that was not a game or a story, else Play home */
  var trail = [];
  window.addEventListener('hashchange', function (e) {
    var o = String(e.oldURL || '').split('#')[1];
    if (o && !/^\/(play|learn)\//.test(o)) { trail.push('#' + o); if (trail.length > 10) trail.shift(); }
  });
  function goBack() { var t = trail.length ? trail[trail.length - 1] : '#/home'; if (location.hash === t) A.route(); else location.hash = t; }

  /* ================= STORIES: a short comic for every idea (our own words, following the NCERT chapter) =================
     data/learn.json is loaded only when a story opens (keeps the first load small) and cached by the service worker. */
  var LEARN = null, learnP = null;
  function loadLearn() {
    if (LEARN) return Promise.resolve(LEARN);
    if (!learnP) learnP = fetch('data/learn.json').then(function (r) { if (!r.ok) throw new Error('learn ' + r.status); return r.json(); })
      .then(function (d) { LEARN = d; return d; }, function (e) { learnP = null; throw e; });
    return learnP;
  }
  function LT(pair) { return MB.lang === 'hi' ? pair[1] : pair[0]; }
  function played(id) { var e = J().p[id]; return !!(e && e.n); }
  function storyBtn(tp, cls) {
    return h('button', { class: cls || 'btn block', type: 'button', onclick: function () { SFX.tap(); A.go('learn/' + tp.id); } }, '📖 ' + w('story', { t: txt(tp.t) }));
  }
  function storyView(el, tp) {
    var top = h('div', { class: 'jtop' }), body = h('div', { class: 'jlearn' }), k = 0;
    el.appendChild(top); el.appendChild(body);
    var j = J(); if (!j.seen[tp.id]) { j.seen[tp.id] = 1; A.save(); }
    top.appendChild(h('button', { class: 'iconbtn', type: 'button', 'aria-label': w('exit'), onclick: function () { goBack(); } }, '✕'));
    top.appendChild(h('span', { class: 'jtitle' }, tp.e + ' ' + txt(tp.t)));
    var prog = h('div', { class: 'jprog', 'aria-hidden': 'true' }); top.appendChild(prog);
    top.appendChild(h('button', { class: 'btn sm jskip', type: 'button', onclick: function () { A.go('play/' + tp.id); } }, w('skip') + ' ▶'));
    body.appendChild(h('p', { class: 'muted center' }, '…'));
    loadLearn().then(function (D) {
      if (!el.isConnected) return;
      var S = D[tp.id];
      if (!S) { A.go('play/' + tp.id); return; }
      var yt = typeof S.yt === 'string' && /^[A-Za-z0-9_-]{11}$/.test(S.yt) ? S.yt : null, off = yt ? 1 : 0;
      var pages = S.p.length + 1 + off;
      function draw(dir) {
        prog.innerHTML = '';
        for (var i = 0; i < pages; i++) prog.appendChild(h('span', { class: i < k ? 'on' : i === k ? 'cur' : '' }));
        body.innerHTML = '';
        var card, pk = k - off;
        if (yt && k === 0) card = videoCard(yt, dir);
        else if (pk < S.p.length) {
          var p = S.p[pk];
          card = h('div', { class: 'card jpanel ' + (dir < 0 ? 'back' : 'fwd') },
            h('span', { class: 'jpnum', 'aria-hidden': 'true' }, String(pk + 1)),
            MB.hx('div', { class: 'jscene', 'aria-hidden': 'true' }, MB.lang === 'hi' && p[3] ? p[3] : p[0]),
            h('div', { class: 'jbubble' }, mascot('bob'), MB.hx('p', null, MB.lang === 'hi' ? p[2] : p[1])));
          speak(MB.lang === 'hi' ? p[2] : p[1], 450, 'panel');
        } else {
          card = h('div', { class: 'card jpanel jsum ' + (dir < 0 ? 'back' : 'fwd') },
            h('div', { class: 'jinfo big' }, h('span', { class: 'ji', 'aria-hidden': 'true' }, '💡'), h('div', null, h('b', null, w('bigIdea')), MB.hx('p', null, LT(S.big)))),
            h('div', { class: 'jinfo life' }, h('span', { class: 'ji', 'aria-hidden': 'true' }, '🏠'), h('div', null, h('b', null, w('inLife')), MB.hx('p', null, LT(S.life)))),
            h('div', { class: 'jinfo try' }, h('span', { class: 'ji', 'aria-hidden': 'true' }, '🧪'), h('div', null, h('b', null, w('tryHome')), MB.hx('p', null, LT(S.try)))),
            MB.shell ? MB.shell.bite(tp.pdf, 0) : null);
          speak(LT(S.big), 450);
        }
        body.appendChild(card);
        var nav = h('div', { class: 'jlnav' });
        nav.appendChild(h('button', { class: 'btn', type: 'button', disabled: k === 0 ? 'disabled' : null, 'aria-label': w('prev'), onclick: function () { if (k > 0) { k--; SFX.whoosh(); draw(-1); } } }, '◀'));
        if (k < pages - 1) nav.appendChild(h('button', { class: 'btn pri grow jlnext', type: 'button', onclick: function () { k++; SFX.pop(); draw(1); } }, w('next')));
        else nav.appendChild(h('button', { class: 'btn pri grow jlnext', type: 'button', onclick: function () { SFX.good(); A.go('play/' + tp.id + '/try'); } }, '✋ ' + w('yourTurn') + ' ▶'));
        body.appendChild(nav);
        try { var f = nav.querySelector('.jlnext'); if (f && dir) f.focus({ preventScroll: true }); } catch (e) {}
      }
      // swipe left/right on the panel
      var x0 = null;
      body.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      body.addEventListener('touchend', function (e) {
        if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
        if (dx < -50 && k < pages - 1) { k++; SFX.pop(); draw(1); } else if (dx > 50 && k > 0) { k--; SFX.whoosh(); draw(-1); }
      });
      draw(0);
    }, function () {
      if (!el.isConnected) return;
      body.innerHTML = '';
      body.appendChild(h('div', { class: 'card note' }, w('noStory')));
      body.appendChild(h('button', { class: 'btn pri block', type: 'button', onclick: function () { A.go('play/' + tp.id); } }, '▶ ' + w('letsPlay')));
    });
  }
  /* A YouTube video, when one is added to data/learn.json as "yt": "<11-character id>". Nothing loads from YouTube until
     the child taps Play (privacy-enhanced youtube-nocookie.com player); the server's CSP must allow that frame. */
  function videoCard(id, dir) {
    var box = h('div', { class: 'jvideo' });
    var go = h('button', { class: 'jvplay', type: 'button', onclick: function () {
      if (navigator.onLine === false) { box.appendChild(h('p', { class: 'muted small center' }, w('needNet'))); return; }
      box.innerHTML = '';
      box.appendChild(h('iframe', { src: 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0&modestbranding=1&playsinline=1', title: w('video'),
        allow: 'encrypted-media; picture-in-picture; fullscreen', allowfullscreen: 'allowfullscreen', referrerpolicy: 'strict-origin-when-cross-origin', loading: 'lazy' }));
    } }, h('span', { class: 'jvbig', 'aria-hidden': 'true' }, '▶'), h('span', null, w('watch')));
    box.appendChild(go);
    return h('div', { class: 'card jpanel ' + (dir < 0 ? 'back' : 'fwd') }, box, h('p', { class: 'muted small center' }, w('videoNote')));
  }
  V.learn = function (el, args) {
    var tp = args && args[0] && BY[args[0]];
    if (tp) { storyView(el, tp); return; }
    var c = A.st().cls || 1;
    if (c > 5) c = 5;
    el.appendChild(h('h1', null, '📖 ' + w('stTitle')));
    el.appendChild(h('p', { class: 'muted' }, w('stSub')));
    var j = J();
    function sf() {   // for grown-ups: open a new game's story first (on by default)
      var b = h('button', { class: 'chip' + (j.story ? ' on' : ''), type: 'button', 'aria-pressed': j.story ? 'true' : 'false' }, '📖 ' + w('storyFirst') + ': ' + w(j.story ? 'on' : 'off'));
      b.addEventListener('click', function () { j.story = !j.story; A.save(); SFX.tap(); var nb = sf(); b.parentNode.replaceChild(nb, b); });
      return b;
    }
    el.appendChild(h('div', { class: 'jtoggles' }, sf()));
    el.appendChild(h('div', { class: 'jhead' }, h('h2', null, A.clsText(c)), h('button', { class: 'chip', type: 'button', onclick: classSheet }, w('change') + ' ✎')));
    var grid = h('div', { class: 'jstories' });
    topicsFor(c).forEach(function (tp, i) {
      grid.appendChild(h('button', { class: 'jstory', type: 'button', style: 'animation-delay:' + i * 40 + 'ms', onclick: function () { SFX.tap(); A.go('learn/' + tp.id); } },
        h('span', { class: 'bub', 'aria-hidden': 'true' }, tp.e), h('span', { class: 't' }, txt(tp.t)), h('span', { class: 'muted small' }, '📖 ' + w('read'))));
    });
    el.appendChild(grid);
    loadLearn().catch(function () {});   // warm it for offline use
  };

  /* ================= BRIDGES: the map of linked ideas ================= */
  var juniorBridges = function (el) {
    var c = A.st().cls || 1;
    el.appendChild(h('h1', null, '🌉 ' + w('brTitle')));
    el.appendChild(h('p', { class: 'muted' }, w('brSub')));
    CHAINS.forEach(function (ch) {
      var ids = ch.ids.filter(function (id) { return BY[id]; });
      var nextId = null;
      for (var i = 0; i < ids.length; i++) if (BY[ids[i]].cls <= Math.max(c, 1) && best(ids[i]) < 2) { nextId = ids[i]; break; }
      if (!nextId) for (i = 0; i < ids.length; i++) if (best(ids[i]) < 2) { nextId = ids[i]; break; }
      var flow = h('div', { class: 'jflow' });
      ids.forEach(function (id, i) {
        var tp = BY[id], b = best(id);
        if (i) flow.appendChild(h('span', { class: 'jarrow', 'aria-hidden': 'true' }, '→'));
        flow.appendChild(h('button', { class: 'jbnode' + (b >= 2 ? ' lit' : '') + (id === nextId ? ' now' : '') + (tp.cls > c ? ' later' : '') + (tp.cls === c ? ' mine' : ''), type: 'button',
          'aria-label': txt(tp.t) + ', ' + A.clsText(tp.cls) + (id === nextId ? ', ' + w('brNext') : ''), onclick: function () { SFX.tap(); A.go('play/' + id); } },
          h('span', { class: 'bub', 'aria-hidden': 'true' }, tp.e), h('span', { class: 't' }, txt(tp.t)), h('span', { class: 'badge cls' }, A.clsText(tp.cls)), stars(b)));
      });
      el.appendChild(h('div', { class: 'card jchain' }, h('h3', null, ch.e + ' ' + txt(ch.t)), flow));
    });
    el.appendChild(h('a', { class: 'btn block', href: '#/stuck' }, '🔎 ' + w('brStuck')));
  };

  /* ================= STICKERS ================= */
  V.stickers = function (el) {
    var c = A.st().cls || 1, list = isJunior() ? topicsFor(c) : TOPICS, got = 0, sum = 0;
    list.forEach(function (tp) { var b = best(tp.id); if (b) got++; sum += b; });
    el.appendChild(h('h1', null, w('stickTitle')));
    el.appendChild(h('p', { class: 'muted' }, w(sum === 1 ? 'stickSub1' : 'stickSub', { a: got, b: list.length, s: sum })));
    var g = h('div', { class: 'jstickers' });
    list.forEach(function (tp) {
      var b = best(tp.id);
      g.appendChild(h('button', { class: 'jstk' + (b ? ' got' : ''), type: 'button', onclick: function () { A.go('play/' + tp.id); } },
        h('span', { class: 'bub', 'aria-hidden': 'true' }, tp.e), h('span', { class: 't' }, txt(tp.t)), stars(b)));
    });
    el.appendChild(g);
    var others = TOPICS.filter(function (tp) { return tp.cls !== c && best(tp.id); });
    if (isJunior() && others.length) {
      el.appendChild(h('h2', { style: 'margin-top:16px' }, w('other')));
      var g2 = h('div', { class: 'jstickers' });
      others.forEach(function (tp) { g2.appendChild(h('div', { class: 'jstk got' }, h('span', { class: 'bub', 'aria-hidden': 'true' }, tp.e), h('span', { class: 't' }, txt(tp.t)), stars(best(tp.id)))); });
      el.appendChild(g2);
    }
  };

  /* Students in Classes 1 to 5 get the play home; everyone else keeps the normal home. */
  var prevHome = V.home;
  V.home = function (el, args) {
    var st = A.st();
    A.renderChrome();   // tabs depend on the class (Classes 1 to 5 get Play and Stickers)
    if (st.cls >= 1 && st.cls <= 5 && st.role === 'student') return playHome(el);
    return prevHome(el, args);
  };

  if (!MB.middle) V.bridges = juniorBridges;
  MB.junior = { bridges: juniorBridges, words: W, topics: TOPICS, chains: CHAINS, sfx: SFX, best: best, gen: GEN };
})();
