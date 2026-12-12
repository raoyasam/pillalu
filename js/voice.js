/* MathBridge voice: pre-recorded sentences (made once with tools/voice_build.py; no speech engine runs on the phone).
   - Each screen gets one 🔊 button, beside its first recorded sentence (marked by MB.sayMark from core.js).
   - Settings (owner decision, 29 Nov 2026): "Auto for my class" reads only story panels by itself, and only in Classes 1-2;
     "Read everything" reads all of it, praise included, with a 🔊 on every recorded sentence; "Off" is silent.
   - Female voice only (Dec 2026): NeerjaExpressive (en) + Swara (hi). Male clips dropped to save data.
   Files: audio/<voice>/<hash>.mp3, listed in data/voice/<voice>.json. Played with Web Audio so iPhones play it in silent
   mode too; fetched only when needed and kept by the service worker for offline use. Nothing is sent anywhere. */
(function () {
  'use strict';
  var MB = window.MB, A = MB.app, h = MB.h;
  function T(en, hi) { return { en: en, hi: hi }; }
  var W = {
    title: T('Voice', 'आवाज़'), auto: T('Auto for my class', 'मेरी कक्षा के अनुसार'), all: T('Read everything', 'सब कुछ पढ़कर सुनाओ'), off: T('Off', 'बंद'),
    nAuto: T('Classes 1 and 2 hear stories by themselves. Everyone else taps 🔊 to listen.', 'कक्षा 1 और 2 में कहानियाँ अपने आप सुनाई देती हैं। बाकी सब सुनने के लिए 🔊 दबाएँ।'),
    nAll: T('Stories, chapters and praise are read aloud. Good for a child who finds reading hard.', 'कहानियाँ, अध्याय और शाबाशी पढ़कर सुनाई जाती हैं। जिसे पढ़ना कठिन लगे उसके लिए अच्छा।'),
    nOff: T('No voice and no 🔊 buttons. Sound effects stay.', 'कोई आवाज़ या 🔊 बटन नहीं। ध्वनियाँ रहेंगी।'),
    noteF: T('A bright female voice (English or Hindi to match the app).', 'चमकदार महिला आवाज़ (ऐप की भाषा में अंग्रेज़ी या हिंदी)।'),
    listen: T('Listen', 'सुनो')
  };
  function t(o) { return MB.L(o); }

  /* ---------- settings in saved state ---------- */
  function V() {
    var st = A.st(), v = st.voice;
    if (!v || typeof v !== 'object' || Array.isArray(v)) v = st.voice = {};
    if (v.mode !== 'auto' && v.mode !== 'all' && v.mode !== 'off') v.mode = v.on === false ? 'off' : 'auto';   // v.on: the old on/off switch
    delete v.on;
    v.g = 'f';   // male voice removed Dec 2026
    return v;
  }
  /* may this be spoken without a tap? kind: 'panel' (a story panel), 'praise' (game feedback), else other text */
  function auto(kind) { var m = V().mode, c = A.st().cls; return m === 'all' || (m === 'auto' && kind === 'panel' && c >= 1 && c <= 2); }
  function vid() { return 'f-' + (MB.lang || 'en'); }

  /* ---------- which sentences have recordings ---------- */
  // one small list per voice (data/voice/<voice>.json), fetched only for the voice in use
  var HAVE = {}, LOADP = {}, pending = [];
  var booted = false, timer = null;   // the first list waits until the first screen is drawn, unless something must be spoken now
  function want(v, now) {
    if (HAVE[v]) return Promise.resolve();
    if (LOADP[v]) return LOADP[v];
    if (!now && (!booted || timer)) { booted = true; if (!timer) timer = setTimeout(function () { timer = null; want(v, true); }, 1500); return Promise.resolve(); }
    booted = true; if (timer) { clearTimeout(timer); timer = null; }
    LOADP[v] = fetch('data/voice/' + v + '.json').then(function (r) { if (!r.ok) throw new Error('voice ' + r.status); return r.json(); })
      .then(function (d) { var o = {}; String(d.k || '').split(' ').forEach(function (x) { if (x) o[x] = 1; }); HAVE[v] = o; }, function () { HAVE[v] = {}; })
      .then(function () { var p = pending; pending = []; p.forEach(function (x) { if (x[0].isConnected) mark(x[0], x[1]); }); });
    return LOADP[v];
  }
  function has(key) { var v = vid(); return !!(HAVE[v] && HAVE[v][key]); }
  function mark(el, str) {
    if (!str || str.length < 2 || !A.st()) return;
    var v = vid();
    if (!HAVE[v]) { want(v); if (pending.length < 800) pending.push([el, str]); return; }
    var key = MB.hash(str);
    if (!HAVE[v][key]) return;
    el.setAttribute('data-say', key);
    queue(el);
  }
  MB.sayMark = mark;

  /* add the 🔊 button after the page is drawn (the element is attached by then) */
  var todo = [], sched = false;
  function queue(el) { todo.push(el); if (!sched) { sched = true; setTimeout(flush, 0); } }
  function flush() {
    sched = false; var list = todo; todo = [];
    var mode = V().mode; if (mode === 'off') return;
    list.sort(function (x, y) { return x === y ? 0 : x.compareDocumentPosition(y) & 4 ? -1 : 1; });   // top of the screen first
    list.forEach(function (el) {
      if (!el.isConnected || el.querySelector(':scope > .saybtn')) return;
      if (/^H[1-6]$/.test(el.tagName) || el.closest('button, a, label, select, option, summary, .jfeed, .jtop, .jopts, .jscene, [aria-hidden="true"], #tabs, #hdr')) return;
      var subj = document.body.getAttribute('data-subject');
      var multiSay = subj === 'science' || subj === 'english' || subj === 'lifeskills';
      if (mode === 'auto' && !multiSay) { var root = el.closest('.sheet, #app'); if (!root || root.querySelector('.saybtn')) return; }
      var key = el.getAttribute('data-say');
      el.appendChild(h('button', { class: 'saybtn', type: 'button', 'data-key': key, 'aria-label': t(W.listen), onclick: function (e) { e.stopPropagation(); toggle(key); } }, '🔊'));
    });
  }
  function redraw() {   // the setting changed: put the 🔊 buttons right without redrawing the screen
    [].forEach.call(document.querySelectorAll('.saybtn'), function (b) { b.parentNode.removeChild(b); });
    [].forEach.call(document.querySelectorAll('[data-say]'), queue);
  }

  /* ---------- playback (Web Audio: unlocked by a tap, plays in iPhone silent mode) ---------- */
  var ac = null, cur = null, curKey = null, gen = 0, bufs = {};
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  function ctx() {
    if (!ac) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { ac = new C(); } catch (e) { return null; } }
    if (ac.state !== 'running' && ac.resume) { try { var p = ac.resume(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
    return ac;
  }
  function unlock() {
    if (V().mode === 'off') return;
    var c = ctx(); if (!c) return;
    try { var b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } catch (e) {}
  }
  ['touchend', 'pointerup', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, unlock, { capture: true, passive: true }); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
  window.addEventListener('hashchange', stop);
  window.addEventListener('popstate', stop);

  function markPlaying(k) {
    [].forEach.call(document.querySelectorAll('.saybtn.playing'), function (b) { b.classList.remove('playing'); });
    if (k) [].forEach.call(document.querySelectorAll('.saybtn[data-key="' + k + '"]'), function (b) { b.classList.add('playing'); });
  }
  function stop() {
    gen++; curKey = null;
    if (cur) { try { cur.stop(); } catch (e) {} cur = null; }
    try { if (window.speechSynthesis && window.speechSynthesis.speaking) window.speechSynthesis.cancel(); } catch (e) {}
    document.documentElement.classList.remove('saying'); markPlaying(null);
  }
  function bcpForLang() {
    var list = MB.LANGS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === MB.lang && list[i].bcp) return list[i].bcp;
    return MB.lang === 'hi' ? 'hi-IN' : 'en-IN';
  }
  function speakTTS(text, key) {
    try {
      if (!window.speechSynthesis || !text) return false;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text));
      u.lang = bcpForLang();
      u.rate = 0.96;
      u.onend = u.onerror = function () { document.documentElement.classList.remove('saying'); markPlaying(null); curKey = null; };
      curKey = key || 'tts';
      document.documentElement.classList.add('saying');
      if (key) markPlaying(key);
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }
  function toggle(key) {
    if (cur && curKey === key) { stop(); return; }
    if (MB.track) MB.track('voice_play', { language: MB.lang || 'en', subject: document.body.getAttribute('data-subject') || 'maths', audio_mode: has(key) ? 'mp3' : 'tts' });
    play(key);
  }
  function load(url) {
    if (bufs[url]) return bufs[url];
    var c = ctx();
    var p = fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(function (ab) {
      return new Promise(function (res, rej) { var x = c.decodeAudioData(ab, res, rej); if (x && x.then) x.then(res, rej); });
    });
    p.catch(function () { delete bufs[url]; });
    bufs[url] = p; return p;
  }
  function play(key) {
    if (V().mode === 'off') return;
    var c = ctx(); if (!c || !key) return;
    stop(); var my = gen; curKey = key;
    load('audio/' + vid() + '/' + key + '.mp3').then(function (buf) {
      if (my !== gen) return;
      var s = c.createBufferSource(); s.buffer = buf;
      var g = c.createGain(); g.gain.value = 1; s.connect(g); g.connect(c.destination);
      s.onended = function () { if (cur === s) { cur = null; curKey = null; document.documentElement.classList.remove('saying'); markPlaying(null); } };
      cur = s; document.documentElement.classList.add('saying'); markPlaying(key); s.start(0);
    }).catch(function () { if (my === gen) curKey = null; });
  }
  /* say a sentence by its text, if it has a recording (used by the games and stories) */
  function say(str, delay, kind) {
    if (!str || !auto(kind)) return;
    var key = MB.hash(String(str)), v = vid(), my = gen;
    function go() {
      if (my !== gen) return;
      if (has(key)) {
        if (delay) setTimeout(function () { if (my === gen) play(key); }, delay); else play(key);
      } else if (MB.lang && MB.lang !== 'en' && MB.lang !== 'hi') {
        if (delay) setTimeout(function () { if (my === gen) speakTTS(str); }, delay); else speakTTS(str);
      }
    }
    if (HAVE[v]) go(); else want(v, true).then(go);   // the list was not here yet: fetch it now, then speak
  }

  /* ---------- Settings section ---------- */
  function settings() {
    var v = V(), box = h('div', { class: 'sec' }, h('h3', null, '🗣️ ' + t(W.title)));
    var row = h('div', { class: 'seg vseg' }), note = h('p', { class: 'muted small' });
    function draw() {
      row.innerHTML = '';
      ['auto', 'all', 'off'].forEach(function (m) {
        row.appendChild(A.chip(t(W[m]), v.mode === m, function () { v.mode = m; stop(); A.save(); draw(); redraw(); }));
      });
      note.textContent = t(v.mode === 'all' ? W.nAll : v.mode === 'off' ? W.nOff : W.nAuto) + (v.mode !== 'off' ? ' ' + t(W.noteF) : '');
    }
    draw();
    box.appendChild(row); box.appendChild(note);
    return box;
  }

  MB.voice = { say: say, play: play, stop: stop, has: has, settings: settings, on: function () { return V().mode !== 'off'; } };
})();
