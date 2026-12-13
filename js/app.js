/* MathBridge prototype: shell, router, state (localStorage), and the six screens. No backend. */
(function () {
  'use strict';
  var MB = window.MB, h = MB.h, s = MB.s, t = MB.t, L = MB.L, fx = MB.fx;
  var D = {}, G = null, state = null;
  var run = null;          // current lesson run (kept so a language switch doesn't restart it)
  var lastFinish = null;   // finish screen of the lesson just completed
  var diagSess = null;     // current "Why am I stuck?" session
  var BASE = 'mathbridge.proto.v1', PKEY = 'mathbridge.profiles.v1', KEY = BASE, prof = null;
  /* Children on this phone (30 Nov 2026): one saved state per child. The first child keeps the old key, so nobody loses progress.
     The list only holds a nickname, a buddy and a class for the "Who's learning?" screen, plus the grown-ups' PIN. */
  function keyOf(id) { return id === 'p1' ? BASE : BASE + '.' + id; }
  function loadProfiles() {
    var o = null, list = [];
    try { o = JSON.parse(localStorage.getItem(PKEY)); } catch (e) {}
    if (o && Array.isArray(o.list)) o.list.forEach(function (x) {
      if (x && typeof x.id === 'string' && /^[a-z0-9]{1,12}$/.test(x.id) && list.length < 8 && !list.some(function (y) { return y.id === x.id; }))
        list.push({ id: x.id, name: typeof x.name === 'string' ? x.name.replace(/[<>&"]/g, '').slice(0, 20) : '', avatar: typeof x.avatar === 'string' ? x.avatar.slice(0, 4) : '', cls: x.cls >= 1 && x.cls <= 12 ? x.cls | 0 : null });
    });
    if (!list.length) list = [{ id: 'p1', name: '', avatar: '', cls: null }];
    var act = o && list.some(function (x) { return x.id === o.active; }) ? o.active : list[0].id;
    return { v: 1, list: list, active: act, pin: o && /^[0-9a-f]{8}$/.test(o.pin) ? o.pin : '', salt: o && /^[0-9a-f]{6}$/.test(o.salt) ? o.salt : '' };
  }
  function saveProfiles() { try { localStorage.setItem(PKEY, JSON.stringify(prof)); } catch (e) {} }
  function syncProfile() {
    var e = prof && prof.list.filter(function (x) { return x.id === prof.active; })[0];
    if (!e || (e.name === state.name && e.cls === state.cls && e.avatar === (state.avatar || ''))) return;
    e.name = state.name || ''; e.cls = state.cls; e.avatar = state.avatar || ''; saveProfiles();
  }
  function picked(on) { try { if (on) sessionStorage.setItem('mb.picked', '1'); return sessionStorage.getItem('mb.picked') === '1'; } catch (e) { return true; } }
  function switchTo(id) {
    if (id !== prof.active) { save(); prof.active = id; saveProfiles(); }
    picked(true);
    if (id === prof.active && state && KEY === keyOf(id)) { go('home'); return; }
    location.hash = '#/'; location.reload();
  }
  function addChild(name) {
    if (prof.list.length >= 8) return false;
    var id = 'c' + Date.now().toString(36).slice(-6);
    try { localStorage.setItem(keyOf(id), JSON.stringify({ v: 1, lang: MB.lang, name: String(name || '').replace(/[<>&"]/g, '').trim().slice(0, 20) })); } catch (e) { return false; }
    save(); prof.list.push({ id: id, name: '', avatar: '', cls: null }); prof.active = id; saveProfiles(); picked(true);
    location.hash = '#/'; location.reload(); return true;
  }
  function removeChild(id) {
    if (prof.list.length < 2) return;
    try { localStorage.removeItem(keyOf(id)); } catch (e) {}
    prof.list = prof.list.filter(function (x) { return x.id !== id; });
    if (prof.active === id) { prof.active = prof.list[0].id; saveProfiles(); picked(true); location.hash = '#/'; location.reload(); return; }
    saveProfiles(); route();
  }
  var STAGES = ['hook', 'touch', 'draw', 'symbols', 'methods', 'like'];
  var main, tabsEl;
  var hadStore = false, saveWarned = false;   // hadStore: this tab has read or written the saved state, so a missing key means it was deleted
  function own(o, k) { return o != null && Object.prototype.hasOwnProperty.call(o, k); }

  /* ================= data ================= */
  function getJSON(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); }); }

  /* ================= state ================= */
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function ago(n) { return new Date(Date.now() - n * 864e5).toISOString(); }

  function demoState() {
    var m = {};
    function set(id, l, d) { m[id] = { l: l, at: ago(d) }; }
    set('equal_share', 3, 40); set('mult_tables', 3, 40); set('division', 3, 35); set('fraction_meaning', 3, 30);
    set('number_line_frac', 2, 25); set('add_like', 3, 12); set('factors_multiples', 2, 5); set('equiv_frac', 1, 3);
    var mins = {};
    [[1, 12], [2, 8], [3, 15], [5, 10], [6, 5]].forEach(function (p) { mins[dayKey(new Date(Date.now() - p[0] * 864e5))] = p[1]; });
    return {
      v: 1, lang: 'en', edition: 'ganita_2024', name: 'Aarav', demo: true, role: 'student', cls: 7, mastery: m, likes: { fraction_meaning: 'pie' }, review: {},
      minutes: mins,
      diag: { at: ago(3), target: 'add_unlike', path: ['equiv_frac', 'add_unlike'], roots: ['equiv_frac'], assumed: [], asked: [] }
    };
  }
  function freshState() {
    return { v: 1, lang: 'en', edition: 'ganita_2024', name: '', demo: false, role: 'student', cls: null, mastery: {}, likes: {}, minutes: {}, review: {}, diag: null };
  }
  function who() { return state.name || t('child.default'); }
  /* Make an older, partial or hand-edited saved state safe to use: every field gets the right shape, unknown ids are dropped. */
  function repairState(o) {
    if (!o || typeof o !== 'object' || o.v !== 1) return null;
    function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
    o.lang = o.lang === 'hi' ? 'hi' : 'en';
    o.edition = own(G.data.editions, o.edition) ? o.edition : 'ganita_2024';
    o.name = typeof o.name === 'string' ? o.name.replace(/[<>&"]/g, '').slice(0, 20) : '';
    o.demo = !!o.demo;
    if (o.edition === 'ncert_2023' && o.demo) o.edition = 'ganita_2024';
    o.role = 'student';   // parent and teacher areas are switched off for now; everyone is a student
    var c = parseInt(o.cls, 10);
    o.cls = (c >= 1 && c <= 12) ? c : (o.cls === undefined && o.demo ? 7 : null);
    var m = {}, src = obj(o.mastery);
    Object.keys(src).forEach(function (id) {
      var e = src[id];
      if (own(G.c, id) && e && typeof e === 'object' && e.l >= 0 && e.l <= 3) {
        var rec = { l: Math.floor(e.l), at: typeof e.at === 'string' ? e.at : new Date(0).toISOString() };
        if (typeof e.iv === 'number' && e.iv > 0) rec.iv = e.iv;
        if (typeof e.due === 'string') rec.due = e.due;
        m[id] = rec;
      }
    });
    o.mastery = m;
    var lk = {}, ls = obj(o.likes);
    Object.keys(ls).forEach(function (id) { if (own(G.c, id) && typeof ls[id] === 'string') lk[id] = ls[id]; });
    o.likes = lk;
    var mn = {}, ms = obj(o.minutes);
    Object.keys(ms).forEach(function (k) { if (typeof ms[k] === 'number' && isFinite(ms[k])) mn[k] = ms[k]; });
    o.minutes = mn;
    var rv = {}, rs = obj(o.review);
    Object.keys(rs).forEach(function (id) { if (own(G.c, id)) rv[id] = 1; });
    o.review = rv;
    var d = o.diag;
    if (d && typeof d === 'object' && Array.isArray(d.path)) {
      var path = d.path.filter(function (id) { return typeof id === 'string' && own(G.c, id); });
      var roots = (Array.isArray(d.roots) ? d.roots : []).filter(function (id) { return typeof id === 'string' && own(G.c, id); });
      if (path.length && typeof d.target === 'string' && own(G.c, d.target)) {
        o.diag = { at: typeof d.at === 'string' ? d.at : new Date(0).toISOString(), target: d.target, path: path, roots: roots.length ? roots : path.slice(0, 1),
          assumed: Array.isArray(d.assumed) ? d.assumed : [], asked: Array.isArray(d.asked) ? d.asked : [] };
      } else o.diag = null;
    } else o.diag = null;
    return o;
  }
  function loadState() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        hadStore = true;
        var o = repairState(JSON.parse(raw));
        if (o) return o;
      }
    } catch (e) {}
    return freshState();
  }
  function warnSave() {
    toast('save.fail');
  }
  function toast(key) {
    if (saveWarned) return; saveWarned = true;
    var n = h('div', { role: 'status', style: 'position:fixed;left:12px;right:12px;bottom:84px;z-index:60;background:#FFF0CC;border:2px solid #E08A00;border-radius:12px;padding:10px 12px;font-weight:700;color:#1F2340' }, t(key));
    document.body.appendChild(n);
    setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); saveWarned = false; }, 9000);
  }
  /* Another tab deleted the saved data: forget what this tab remembers, so a later save cannot bring it back. */
  function erasedElsewhere() {
    state = freshState(); state.lang = MB.lang; hadStore = false;
    run = null; lastFinish = null; diagSess = null;
    renderChrome();
    if (location.hash === '#/' || location.hash === '' || location.hash === '#') route(); else location.hash = '#/';
  }
  function save() {
    try {
      if (hadStore && localStorage.getItem(KEY) === null) { erasedElsewhere(); return; }
      localStorage.setItem(KEY, JSON.stringify(state)); hadStore = true; syncProfile();
    } catch (e) { warnSave(); }
  }
  function eraseAll() {
    try { (prof ? prof.list : []).forEach(function (x) { localStorage.removeItem(keyOf(x.id)); }); localStorage.removeItem(KEY); localStorage.removeItem(PKEY); localStorage.removeItem('mathbridge.accounts.v1'); localStorage.removeItem('mathbridge.seen.v1'); sessionStorage.removeItem('mb.picked'); sessionStorage.removeItem('mb.parent'); } catch (e) {}
    hadStore = false;
    location.hash = '#/'; location.reload();
  }
  function lvl(id) { return state.mastery[id] ? state.mastery[id].l : 0; }
  function setLvl(id, l) {
    var prev = state.mastery[id] || {};
    var iv = l >= 2 ? (prev.iv === 3 ? 7 : prev.iv === 7 ? 30 : 3) : 0;
    var due = iv ? new Date(Date.now() + iv * 864e5).toISOString() : null;
    state.mastery[id] = { l: l, at: new Date().toISOString(), iv: iv || undefined, due: due || undefined };
  }
  /* Spaced-review scheduler (3d -> 7d -> 30d) for chapter/game progress records */
  function scheduleReview(rec, got) {
    if (!rec) return;
    if (got >= 2) {
      var prev = rec.iv || 0;
      rec.iv = prev >= 7 ? 30 : prev >= 3 ? 7 : 3;
      rec.due = new Date(Date.now() + rec.iv * 864e5).toISOString();
    } else {
      rec.iv = 1;
      rec.due = new Date(Date.now() + 864e5).toISOString();
    }
  }
  /* Unify chapter/game stars -> Constellation Map concepts so both progress systems stay in sync */
  function syncChapterConcepts(pdf, lessons, got) {
    if (!(got >= 2) || !G) return;
    var ids = {};
    if (Array.isArray(lessons)) lessons.forEach(function (id) { if (own(G.c, id)) ids[id] = 1; });
    if (pdf && D.ncert && D.ncert.books) {
      D.ncert.books.forEach(function (b) {
        (b.chapters || []).forEach(function (c) {
          if (c.pdf === pdf && Array.isArray(c.concepts)) c.concepts.forEach(function (id) { if (own(G.c, id)) ids[id] = 1; });
        });
      });
    }
    Object.keys(ids).forEach(function (id) {
      if (!isPlanned(id) && lvl(id) < got) { setLvl(id, got); delete state.review[id]; }
    });
  }
  /* One-tap Backup / Restore progress code (protects against iOS Safari 7-day storage wipe & phone switches) */
  function exportCode() {
    var json = JSON.stringify(state);
    var b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return 'MB1-' + b64;
  }
  function importCode(raw) {
    var str = String(raw || '').trim().replace(/\s+/g, '');
    if (str.indexOf('MB1-') !== 0) return false;
    try {
      var b64 = str.slice(4).replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      var json = decodeURIComponent(escape(atob(b64)));
      var obj = repairState(JSON.parse(json));
      if (!obj) return false;
      state = obj;
      MB.lang = state.lang || 'en';
      document.documentElement.lang = MB.lang;
      save(); renderChrome();
      return true;
    } catch (e) { return false; }
  }
  function addMinutes(n) { var k = dayKey(); state.minutes[k] = (state.minutes[k] || 0) + n; }

  /* ================= graph helpers ================= */
  function nm(id) { return L(G.c[id].name); }
  function sh(id) { return L(G.c[id].short); }
  function hasLesson(id) { return own(D.lessons, id) && id.charAt(0) !== '_'; }
  function hasProbe(id) { return own(D.probes, id) && id.charAt(0) !== '_'; }
  function isPlanned(id) { return G.c[id].status === 'planned'; }
  /* A child sees their own class and two above (B-014). With no class chosen yet, everything shows. */
  function bandMax() { return state.cls ? state.cls + 2 : 99; }
  function inBand(id) { return G.c[id].cls <= bandMax(); }
  function liveIds() { return G.ids.filter(function (i) { return !isPlanned(i); }); }
  function clsText(n) { return t('cls', { n: n }); }
  function pdfLink(r) { return r.pdf ? h('a', { class: 'pdflink pdf', href: 'https://ncert.nic.in/textbook/pdf/' + r.pdf + '.pdf', target: '_blank', rel: 'noopener' }, t('openpdf')) : null; }
  function refText(r) { return clsText(r.cls) + ' · ' + r.book + (r.ch != null ? ' · ' + t('ch') + ' ' + r.ch : '') + ' · ' + r.title; }
  /* Current books come straight from data/ncert.json (official 2026-27 contents). Older editions stay as draft refs in graph.json. */
  function refs(id, ed) {
    ed = ed || state.edition;
    if (ed === 'ganita_2024' && D.ncert) {
      var out = [];
      D.ncert.books.forEach(function (b) {
        b.chapters.forEach(function (c) {
          if (c.concepts && c.concepts.indexOf(id) >= 0) out.push({ cls: b.cls, book: b.title, ch: c.n, title: c.title, v: true, pdf: c.pdf });
        });
      });
      return out;
    }
    return (G.c[id].ncert && G.c[id].ncert[ed]) || [];
  }
  function isDone(id) {
    var d = state.diag; if (!d) return false;
    var m = state.mastery[id];
    return !!m && m.l >= 2 && m.at > d.at;
  }
  function nextInPath() {
    var d = state.diag; if (!d) return null;
    for (var i = 0; i < d.path.length; i++) if (!isDone(d.path[i]) && hasLesson(d.path[i])) return d.path[i];
    return null;
  }

  /* ================= small UI pieces ================= */
  function starPts(cx, cy, R, r) {
    var p = [];
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R; p.push((cx + rad * Math.cos(a)).toFixed(1) + ',' + (cy + rad * Math.sin(a)).toFixed(1)); }
    return p.join(' ');
  }
  function starIcon(level, planned) {
    var svg = s('svg', { viewBox: '0 0 30 30', class: 'star', 'aria-hidden': 'true' });
    if (planned) svg.appendChild(s('circle', { cx: 15, cy: 15, r: 8, fill: 'none', stroke: '#A9A38F', 'stroke-width': 2, 'stroke-dasharray': '2 3.5' }));
    else if (level === 0) svg.appendChild(s('polygon', { points: starPts(15, 16, 12, 5.5), fill: 'none', stroke: '#B7B2A0', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
    else {
      var fill = level === 1 ? '#FF9F43' : level === 2 ? '#FFD66B' : '#FFE88A';
      svg.appendChild(s('polygon', { points: starPts(15, 16, 13, 5.8), fill: fill, stroke: level === 3 ? '#E08A00' : '#1F2340', 'stroke-width': 1.8, 'stroke-linejoin': 'round' }));
    }
    return svg;
  }
  function cleanPathFor(r) {
    r = String(r || '').replace(/^#?\/+/, '').replace(/\/+$/, '');
    if (!r || r === 'portal') return '/';
    if (r === 'home') return '/maths';
    if (/^(english|lifeskills)(\/|$)/.test(r) || r === 'maths' || r.indexOf('maths/') === 0 || r === 'science' || r.indexOf('science/') === 0 || r === 'about' || r === 'privacy' || r === 'disclaimer') return '/' + r;
    if (r === 'concepts') return '/maths/concepts';
    if (r.indexOf('concept/') === 0) return '/maths/concepts/' + r.slice(8);
    return '/maths/' + r;
  }
  function parseRoute() {
    var rawHash = (location.hash || '').replace(/^#\/?/, '').replace(/\/+$/, '');
    if (rawHash) {
      var hp = rawHash.split('/');
      if (hp[0] === 'maths') return parseMathsSub(hp.slice(1));
      if (hp[0] === 'science') return ['science'].concat(hp.slice(1));
      return hp;
    }
    var rawPath = (location.pathname || '/').replace(/^\/+|\/+$/g, '');
    if (!rawPath || rawPath === 'index.html') return ['portal'];
    var pp = rawPath.split('/');
    if (pp[0] === 'maths') return parseMathsSub(pp.slice(1));
    if (pp[0] === 'science') return ['science'].concat(pp.slice(1));
    return pp;
  }
  function parseMathsSub(sub) {
    if (!sub || !sub.length || !sub[0]) return ['home'];
    var mCls = /^class([1-9]|10)$/i.exec(sub[0]);
    if (mCls) return ['mathsclass', mCls[1]];
    if (sub[0] === 'concepts') return sub[1] ? ['concept', sub[1]] : ['concepts'];
    return sub;
  }
  function go(r) {
    if (/^https?:$/.test(location.protocol) && window.history && history.pushState) {
      var url = cleanPathFor(r);
      if (location.pathname !== url || location.hash) history.pushState(null, '', url);
      route();
      return;
    }
    var target = '#/' + String(r || '').replace(/^#?\/+/, '');
    if (location.hash === target) route(); else location.hash = target;
  }
  function esc(str) { return String(str).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function chip(label, on, fn) { return h('button', { class: 'chip' + (on ? ' on' : ''), type: 'button', onclick: fn }, label); }
  function setLang(l) {
    var prev = MB.lang || 'en';
    MB.lang = l; state.lang = l; save();
    document.documentElement.lang = l;
    if (MB.track && prev !== l) MB.track('language_change', { language: l, previous_language: prev });
    renderChrome(); route();
  }

  /* ================= shell ================= */
  /* A real cog: eight teeth round a hole (so Settings does not look like a sun). */
  function gearPath() {
    var d = '', i, a, k, R = 9.5, r = 7;
    for (i = 0; i < 8; i++) {
      for (k = 0; k < 4; k++) {
        a = (i + [-0.17, -0.09, 0.09, 0.17][k]) * Math.PI / 4;
        var rad = (k === 1 || k === 2) ? R : r;
        d += (d ? ' L' : 'M') + (12 + rad * Math.cos(a)).toFixed(2) + ' ' + (12 + rad * Math.sin(a)).toFixed(2);
      }
    }
    return d + ' Z M12 9.2 a2.8 2.8 0 1 0 0.01 0 Z';
  }
  var ICONS = {
    home: 'M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z',
    stuck: 'M12 3 a9 9 0 1 0 0.01 0 Z M9.5 9.5 a2.5 2.5 0 1 1 3.6 2.2 c-0.8 0.5 -1.1 0.9 -1.1 1.8 M12 17 v0.5',
    map: 'M12 3 L14.4 9 L21 9.5 L16 13.8 L17.6 20.5 L12 17 L6.4 20.5 L8 13.8 L3 9.5 L9.6 9 Z',
    parent: 'M4 5 H20 V16 H11 L6 20 V16 H4 Z',
    gear: gearPath(),
    bulb: 'M9 18 H15 M10 21 H14 M12 3 a6 6 0 0 0 -3.6 10.8 V16 H15.6 V13.8 A6 6 0 0 0 12 3 Z',
    smile: 'M12 3 a9 9 0 1 0 0.01 0 Z M8.5 10 v1.2 M15.5 10 v1.2 M8 14.5 c1 1.6 2.4 2.4 4 2.4 s3 -0.8 4 -2.4',
    book: 'M4 5 C7 4 10 4 12 6 C14 4 17 4 20 5 V19 C17 18 14 18 12 20 C10 18 7 18 4 19 Z M12 6 V20',
    user: 'M12 4 a4 4 0 1 0 0.01 0 Z M4 20 C4 15 8 14 12 14 C16 14 20 15 20 20',
    class: 'M3 6 H21 V15 H3 Z M8 20 H16 M12 15 V20',
    help: 'M12 3 a9 9 0 1 0 0.01 0 Z M12 11 V16 M12 7.5 v0.5',
    chart: 'M4 20 V4 M4 20 H20 M8 16 V11 M12 16 V7 M16 16 V13'
  };
  /* Bottom tabs per role: ordered by priority (what that person needs first). roles.js can read this. */
  var TABS = {
    student: [['home', 'tab.home', 'home'], ['stuck', 'tab.stuck', 'stuck'], ['book', 'tab.book', 'book'], ['map', 'tab.map', 'map', true]],
    parent: [['parent', 'tab.week', 'chart'], ['pchild', 'tab.child', 'smile'], ['phelp', 'tab.help', 'help'], ['account', 'tab.account', 'user']],
    teacher: [['tclass', 'tab.class', 'class'], ['tsyl', 'tab.syllabus', 'book'], ['tteach', 'tab.teach', 'bulb'], ['account', 'tab.account', 'user']],
    // students in Classes 1 to 5: picture games first (js/junior.js)
    junior: [['home', 'tab.play', 'home'], ['bridges', 'tab.bridges', 'class'], ['stickers', 'tab.stickers', 'map', true], ['book', 'tab.book', 'book']],
    // students in Classes 6 to 8: NCERT Ganita Prakash chapters first (js/middle.js)
    middle: [['home', 'tab.chapters', 'home'], ['bridges', 'tab.bridges', 'class'], ['stuck', 'tab.stuck', 'stuck'], ['book', 'tab.book', 'book']],
    // 28 Nov 2026: one set for every student, Classes 1 to 12 (Duolingo-style flow, ThinkCraft-style look)
    learner: [['home', 'tab.learnHome', 'home'], ['practice', 'tab.practice', 'bulb'], ['bridges', 'tab.bridges', 'class'], ['book', 'tab.book', 'book'], ['me', 'tab.me', 'user']]   // Textbook (NCERT PDFs) back as a tab: owner, 30 Nov 2026
  };
  var HOME = { student: 'home', parent: 'parent', teacher: 'tclass' };
  function icon(name, fill) {
    return s('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, s('path', { d: ICONS[name], fill: fill ? 'currentColor' : 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
  }
  var TAB_EMO = { home: '🏠', practice: '⚡', bridges: '🌉', me: '😊', stuck: '🔎', book: '📚', map: '⭐', stickers: '🏅' };
  function totalStars() {
    var n = 0;
    if (state.junior && state.junior.p) Object.keys(state.junior.p).forEach(function (k) { n += Math.floor((state.junior.p[k] && state.junior.p[k].b) || 0); });
    if (state.middle && state.middle.p) Object.keys(state.middle.p).forEach(function (k) { n += Math.floor((state.middle.p[k] && state.middle.p[k].b) || 0); });
    return n;
  }
  function weekDays() {
    var n = 0, mins = state.minutes || {};
    for (var i = 0; i < 7; i++) { var d = new Date(Date.now() - i * 864e5); if ((mins[dayKey(d)] || 0) > 0) n++; }
    return n;
  }
  function renderChrome() {
    var hdr = document.getElementById('hdr');
    hdr.innerHTML = '';
    var T = MB.T || function (en, hi) { return MB.lang === 'hi' ? hi : en; };
    var stage = MB.stages ? MB.stages.of(state.cls) : null;
    if (stage) document.body.setAttribute('data-stage', stage); else document.body.removeAttribute('data-stage');
    var curP = parseRoute(), onSci = curP[0] === 'science', onPortal = curP[0] === 'portal' || curP[0] === 'lifeskills' || curP[0] === 'english';
    if (state.role === 'student' && state.cls && !onPortal && !onSci) {
      var sg = MB.stages ? MB.stages.get(stage) : null;
      hdr.appendChild(h('button', {
        class: 'stat-cls', type: 'button',
        'aria-label': clsText(state.cls),
        onclick: function () { if (MB.stages && MB.stages.openSheet) MB.stages.openSheet(); else openSettings(); }
      }, h('span', { class: 'emo', 'aria-hidden': 'true' }, sg ? sg.e : '🎓'), h('span', null, clsText(state.cls)), h('span', { class: 'caret', 'aria-hidden': 'true' }, '▾')));
      hdr.appendChild(h('a', { class: 'iconbtn mob-subj', href: '/',
        'aria-label': T('All subjects', 'सभी विषय'), title: T('All subjects', 'सभी विषय') }, icon('home')));
      hdr.appendChild(h('div', { class: 'stat-pills' },
        h('span', { class: 'stat-pill fire' }, '🔥 ', h('b', null, String(weekDays()))),
        h('span', { class: 'stat-pill star' }, '⭐ ', h('b', null, String(totalStars())))));
    } else {
      hdr.appendChild(h('a', { class: 'logo', href: '/' },
        h('img', { src: 'icons/icon.svg', class: 'brand-mark', alt: '', 'aria-hidden': 'true' }),
        'Pillalu',
        h('span', { class: 'subj-pill' }, onSci ? T('Science', 'विज्ञान') : onPortal ? 'NCERT' : T('Maths', 'गणित'))));
    }
    var langSel = h('select', {
      class: 'langsel',
      'aria-label': T('Language', 'भाषा'),
      title: T('Language', 'भाषा'),
      onchange: function (e) { setLang(e.target.value); }
    }, (MB.LANGS || []).map(function (lg) {
      return h('option', { value: lg.id, selected: lg.id === MB.lang }, lg.label);
    }));
    hdr.appendChild(langSel);
    hdr.appendChild(h('button', {
      class: 'iconbtn hdr-feedback', type: 'button',
      'aria-label': T('Send Feedback', 'सुझाव भेजें'),
      title: T('Send Feedback', 'सुझाव भेजें'),
      onclick: function () { if (MB.delight) MB.delight.openFeedback(); }
    }, '💬'));
    if (state.role === 'student' && state.cls) hdr.appendChild(h('a', { class: 'iconbtn grownup', href: '#/family', 'aria-label': t('tab.family') }, '👪'));
    hdr.appendChild(h('button', { class: 'iconbtn', type: 'button', 'aria-label': t('settings'), onclick: openSettings }, icon('gear')));
    tabsEl.innerHTML = '';
    tabsEl.setAttribute('aria-label', t('nav.main'));
    if (onPortal) {
      tabsEl.hidden = true;
    } else if (onSci) {
      tabsEl.hidden = false;
      var sInner = h('div', { class: 'in' });
      sInner.appendChild(h('div', { class: 'nav-brand', 'aria-hidden': 'true' },
        h('img', { src: 'icons/icon.svg', class: 'brand-mark', alt: '' }),
        'Pillalu',
        h('span', { class: 'subj-pill' }, T('Science', 'विज्ञान'))));
      var pm = /^\/science\/class([1-9]|10)(\/|$)/.exec(location.pathname);   // the class being viewed, else the child's class
      var sCls = pm ? parseInt(pm[1], 10) : (state.cls && state.cls <= 10 ? state.cls : 0);
      [
        ['/science', '🔬', T('Science', 'विज्ञान'), 'sci-hub'],
        sCls ? ['/science/class' + sCls, '🎒', T('Class ' + sCls, 'कक्षा ' + sCls), 'sci-cls'] : null,
        ['/science/books', '📖', T('Books', 'किताबें'), 'sci-books'],
        ['/', '🏛️', T('Subjects', 'विषय'), 'portal'],
        ['/maths', '📐', T('Maths', 'गणित'), 'maths']
      ].forEach(function (x) {
        if (!x) return;
        var on = (location.pathname === x[0]);
        sInner.appendChild(h('a', { href: x[0], 'data-tab': x[3], class: on ? 'on' : '' },
          h('span', { class: 'tab-ico', 'aria-hidden': 'true' }, x[1]),
          h('span', { class: 'tab-lbl' }, x[2])));
      });
      tabsEl.appendChild(sInner);
    } else {
      var tabKey = state.role;
      if (state.role === 'student') {
        if (state.cls >= 1 && state.cls <= 12) tabKey = 'learner';
      }
      var tabs = state.role && (state.role !== 'student' || state.cls) ? TABS[tabKey] : null;   // no tabs during the first-visit questions
      tabsEl.hidden = !tabs;
      if (tabs) {
        var inner = h('div', { class: 'in' });
        inner.appendChild(h('div', { class: 'nav-brand', 'aria-hidden': 'true' },
          h('img', { src: 'icons/icon.svg', class: 'brand-mark', alt: '' }),
          'Pillalu',
          h('span', { class: 'subj-pill' }, T('Maths', 'गणित'))));
        tabs.forEach(function (x) {
          var em = TAB_EMO[x[0]];
          inner.appendChild(h('a', { href: '#/' + x[0], 'data-tab': x[0] },
            em ? h('span', { class: 'tab-ico tab-' + x[0], 'aria-hidden': 'true' }, em) : icon(x[2], !!x[3]),
            h('span', { class: 'tab-lbl' }, t(x[1]))));
        });
        tabsEl.appendChild(inner);
      }
    }
    if (MB.onChrome) { try { MB.onChrome(); } catch (e) {} }
  }

  var VIEWS = {};
  var TITLES = { home: 'tab.home', stuck: 'tab.stuck', book: 'tab.book', map: 'tab.map', parent: 'tab.week', pchild: 'tab.child', phelp: 'tab.help',
    account: 'tab.account', stickers: 'tab.stickers', play: 'tab.play', practice: 'tab.practice', family: 'tab.family', me: 'tab.me', learn: 'tab.learn', bridges: 'tab.bridges', mlearn: 'tab.chapters', mplay: 'tab.chapters', tclass: 'tab.class', tsyl: 'tab.syllabus', tteach: 'tab.teach', signup: 'signup.title', login: 'login.title' };
  function _setMeta(sel, attr, val) {
    var el = document.querySelector(sel);
    if (el && val) el.setAttribute(attr, val);
  }
  function _setBreadcrumbLD(items) {
    var id = 'ld-breadcrumb';
    var el = document.getElementById(id);
    if (!el) {
      el = document.createElement('script');
      el.id = id;
      el.type = 'application/ld+json';
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items.map(function (it, i) {
        return { '@type': 'ListItem', position: i + 1, name: it[0], item: 'https://pillalu.in' + it[1] };
      })
    });
  }
  function setTitle(name, args) {
    var part = '';
    var desc = 'Pillalu — Free, calm, offline-first NCERT bridge-mapping learning platform for Indian kids (Classes 1–10) in English and Hindi across Maths & Science. Zero ads.';
    var canonPath = '/';
    var crumbs = [['Pillalu', '/']];

    if (name === 'portal') {
      part = MB.lang === 'hi' ? 'मुफ़्त NCERT ब्रिज लर्निंग (गणित व विज्ञान)' : 'Free Offline NCERT Bridge Learning (Maths & Science, Classes 1–10)';
      canonPath = '/';
    } else if (name === 'mathsclass' && args[0]) {
      var mc = String(args[0]);
      part = MB.lang === 'hi' ? 'कक्षा ' + mc + ' NCERT गणित — अभ्यास व ब्रिज मैप' : 'Class ' + mc + ' NCERT Maths — Interactive Chapters, Concept Bridges & Practice';
      desc = 'Free offline NCERT Class ' + mc + ' Maths on Pillalu: interactive chapters, prerequisite gap bridges, concept sandboxes, and practice in English & Hindi. Zero ads.';
      canonPath = '/maths/class' + mc;
      crumbs.push(['Maths', '/maths'], ['Class ' + mc + ' Maths', canonPath]);
    } else if (name === 'home' || name === 'mlearn' || name === 'mplay' || name === 'play' || name === 'learn') {
      part = MB.lang === 'hi' ? 'NCERT गणित (कक्षा 1–10)' : 'NCERT Maths (Classes 1–10) — Free Interactive Practice & Bridges';
      desc = 'Free offline NCERT Maths for Classes 1–10 (Joyful Mathematics, Maths Mela, Ganita Prakash) with interactive games, 14 concept sandboxes, and gap finder.';
      canonPath = '/maths';
      crumbs.push(['Maths', '/maths']);
    } else if (name === 'lesson' && args[0] && hasLesson(args[0])) {
      part = L(D.lessons[args[0]].title) + ' — NCERT Maths Lesson';
      desc = 'Interactive NCERT Maths bridge lesson on ' + L(D.lessons[args[0]].title) + ' with visual models, 3 methods, and practice on Pillalu.';
      canonPath = '/maths';
      crumbs.push(['Maths', '/maths'], [L(D.lessons[args[0]].title), canonPath]);
    } else if (name === 'concepts') {
      part = MB.lang === 'hi' ? 'गणित कॉन्सेप्ट गाइड (14 इंटरैक्टिव लैब्स)' : 'NCERT Maths Concept Guides — 14 Interactive Visual Sandboxes';
      desc = 'Explore 14 interactive NCERT Maths concept sandboxes (Fractions, Integers, Percentages, Linear Equations, Trigonometry, Probability & more) free & offline on Pillalu.';
      canonPath = '/concepts';
      crumbs.push(['Maths', '/maths'], ['Concepts', '/concepts']);
    } else if (name === 'concept' && args[0]) {
      var slug = String(args[0]);
      var nice = slug.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
      part = nice + ' — Interactive NCERT Maths Guide & Sandbox';
      desc = 'Learn ' + nice + ' visually with an interactive NCERT Maths sandbox, prerequisite bridges, worked examples, and practice on Pillalu (English & Hindi).';
      canonPath = '/concept/' + slug;
      crumbs.push(['Maths', '/maths'], ['Concepts', '/concepts'], [nice, canonPath]);
    } else if (name === 'science') {
      var mCls = args[0] && /^class([1-9]|10)$/i.exec(args[0]);
      if (args[0] === 'books') {
        part = 'NCERT Science Textbooks (Classes 1–10) — Curiosity & Our Wondrous World';
        desc = 'Complete 2026–27 NCERT Science chapter list and study guides for Classes 1–10 (Our Wondrous World, Curiosity, NCERT Science) in English & Hindi.';
        canonPath = '/science/books';
        crumbs.push(['Science', '/science'], ['NCERT Science Books', '/science/books']);
      } else if (mCls && args[1]) {
        var scSlug = String(args[1]);
        var scNice = scSlug.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
        part = scNice + ' — Class ' + mCls[1] + ' NCERT Science Interactive Lab';
        desc = 'Hands-on Class ' + mCls[1] + ' NCERT Science virtual lab & bilingual guide for ' + scNice + ' with audio explanations and practice on Pillalu.';
        canonPath = '/science/class' + mCls[1] + '/' + scSlug;
        crumbs.push(['Science', '/science'], ['Class ' + mCls[1] + ' Science', '/science/class' + mCls[1]], [scNice, canonPath]);
      } else if (mCls) {
        part = MB.lang === 'hi' ? 'कक्षा ' + mCls[1] + ' NCERT विज्ञान — इंटरैक्टिव लैब्स व गाइड' : 'Class ' + mCls[1] + ' NCERT Science — Interactive Virtual Labs & Chapter Guides';
        desc = 'Free offline NCERT Class ' + mCls[1] + ' Science on Pillalu: interactive SVG virtual labs, bilingual chapter guides, audio explanations, and quizzes. Zero ads.';
        canonPath = '/science/class' + mCls[1];
        crumbs.push(['Science', '/science'], ['Class ' + mCls[1] + ' Science', canonPath]);
      } else {
        part = MB.lang === 'hi' ? 'NCERT विज्ञान लैब्स (कक्षा 1–10)' : 'NCERT Science (Classes 1–10) — 16 Interactive Virtual Labs & Guides';
        desc = 'Free offline NCERT Science for Classes 1–10 (Our Wondrous World, Curiosity, NCERT Science) featuring 16 interactive SVG virtual labs and bilingual voice.';
        canonPath = '/science';
        crumbs.push(['Science', '/science']);
      }
    } else if (name === 'lifeskills') {
      part = 'Life Skills & Calm Corner — What To Do When Life Feels Tricky';
      desc = 'Age-appropriate 3-step life skills guides for Indian kids & teens (Classes 1–10): low marks, friendships, school habits, Good Touch Bad Touch body safety, and 24×7 helpline support.';
      canonPath = args[0] ? '/lifeskills/' + args[0] : '/lifeskills';
      crumbs.push(['Life Skills', '/lifeskills']);
    } else if (name === 'english') {
      part = 'Pillalu English — Storybooks, Story Builder, Passage Writing & Open Books';
      desc = 'Free illustrated Indian short storybooks, 5-step interactive Story Builder, guided Passage Writing, Reading Comprehension, and official free SCERT & StoryWeaver books.';
      canonPath = args[0] ? '/english/' + args[0] : '/english';
      crumbs.push(['English', '/english']);
    } else if (name === 'about' || name === 'privacy' || name === 'disclaimer') {
      var lbl = name === 'about' ? 'About Pillalu' : (name === 'privacy' ? 'Child-Safe Privacy Policy (DPDP)' : 'Disclaimer');
      part = lbl;
      desc = name === 'privacy'
        ? 'Pillalu child-safe, zero-ad, no-PII privacy policy aligned with India DPDP Act — no personal accounts, no ads, and aggregate-only analytics.'
        : (name === 'about' ? 'About Pillalu — an independent, free forever NCERT Maths & Science bridge-mapping learning platform built in Hyderabad, India.' : 'Independent educational disclaimer for Pillalu (pillalu.in).');
      canonPath = '/' + name;
      crumbs.push([lbl, canonPath]);
    } else if (own(TITLES, name)) {
      part = t(TITLES[name]);
    }

    var fullTitle = part ? (part.indexOf('Pillalu') >= 0 ? part : part + ' | Pillalu') : 'Pillalu — Free Offline NCERT Bridge Learning';
    var fullUrl = 'https://pillalu.in' + canonPath;
    document.title = fullTitle;
    _setMeta('meta[name="description"]', 'content', desc);
    _setMeta('link[rel="canonical"]', 'href', fullUrl);
    _setMeta('meta[property="og:title"]', 'content', fullTitle);
    _setMeta('meta[property="og:description"]', 'content', desc);
    _setMeta('meta[property="og:url"]', 'content', fullUrl);
    _setMeta('meta[name="twitter:title"]', 'content', fullTitle);
    _setMeta('meta[name="twitter:description"]', 'content', desc);
    _setBreadcrumbLD(crumbs);
  }
  /* A crash on one screen must never leave a blank page or a wrong "needs a web server" message. */
  function showProblem() {
    main.innerHTML = '';
    main.appendChild(h('div', { class: 'card' }, h('h2', null, t('err.title')), h('p', null, t('err.body')),
      h('div', { class: 'row' },
        h('button', { class: 'btn pri', type: 'button', onclick: function () { location.hash = '#/'; location.reload(); } }, t('err.start')),
        h('button', { class: 'btn', type: 'button', onclick: function () { if (confirm(t('account.eraseSure'))) eraseAll(); } }, t('err.fresh')))));
  }
  /* Each stage's code loads only when needed, so a Class 2 child does not download Class 9 chapters (cold load budget).
     Order matters: junior.js before middle.js before secondary.js (later files wrap earlier views). The service worker
     still keeps every file for offline use. */
  var LOADED = {}, LOADING = {};
  var ORDER = ['data/lessons.json', 'data/concepts.json', 'data/science.json', 'data/lifeskills.json', 'data/english.json', 'js/junior.js', 'js/middle.js', 'js/secondary.js', 'js/scenes.js', 'js/widgets.js', 'js/tabs.js', 'js/concepts.js', 'js/science.js', 'js/lifeskills.js', 'js/english.js'];
  var JR = ['js/junior.js'], MID = ['js/middle.js'], SEC = ['js/middle.js', 'js/secondary.js'], DRAW = ['js/scenes.js', 'js/widgets.js'];
  var ALL = JR.concat(SEC);   // a chapter needs junior.js too (sound effects, warm-ups from Primary ideas); any chapter id may be Class 9-10
  var TAB = ['js/tabs.js'];   // Practice, Family, Me and the Class challenge
  var LES = ['data/lessons.json'];   // the Class 6+ hands-on lessons: only where a screen lists or opens them
  var CON = ['data/concepts.json', 'js/concepts.js'];   // dedicated concept deep-dive pages + interactive SVG sandboxes
  var SCI = ['data/science.json', 'js/science.js'];     // Pillalu Science (Classes 6-10) bridge modules & interactive SVG labs
  var LS = ['data/lifeskills.json', 'js/lifeskills.js']; // Life Skills & Calm Corner
  var ENG = ['data/english.json', 'js/english.js'];      // Pillalu English: Storybooks, Story Builder, Passage Writing & Open Books
  var VIEW_NEEDS = { play: JR, learn: JR, stickers: JR, bridges: JR, mlearn: ALL.concat(LES), mplay: ALL, mistake: ALL, careers: SEC,
    lesson: DRAW.concat(LES), stuck: DRAW.concat(LES), map: LES, book: LES, challenge: ALL.concat(TAB), practice: LES.concat(TAB), family: TAB, me: TAB, who: TAB, print: ALL.concat(TAB), gym: TAB, playground: ALL.concat(TAB), about: TAB, disclaimer: TAB, privacy: TAB, concepts: CON, concept: CON, science: SCI, mathsclass: LES.concat(CON), lifeskills: LS, english: ENG };
  function loadScript(src) {
    if (LOADED[src]) return Promise.resolve();
    if (!LOADING[src]) LOADING[src] = new Promise(function (res, rej) {
      var sc = document.createElement('script'); sc.src = src;
      sc.onload = function () { LOADED[src] = 1; res(); };
      sc.onerror = function () { delete LOADING[src]; rej(new Error('could not load ' + src)); };
      document.head.appendChild(sc);
    });
    return LOADING[src];
  }
  function needsFor(view, cls) {
    var want = [];
    if (cls >= 1 && cls <= 5) want = want.concat(JR); else if (cls >= 6 && cls <= 8) want = want.concat(MID); else if (cls >= 9) want = want.concat(SEC);
    if (VIEW_NEEDS[view]) want = want.concat(VIEW_NEEDS[view]);
    if (view === 'bridges' && cls >= 6) want = want.concat(ALL);
    return ORDER.filter(function (x) { return want.indexOf(x) >= 0 && !LOADED[x]; });
  }
  function loadOne(src) {
    if (/\.json$/.test(src)) {
      if (LOADED[src]) return Promise.resolve();
      if (!LOADING[src]) LOADING[src] = getJSON(src).then(function (d) { if (src === 'data/lessons.json') D.lessons = d; if (src === 'data/concepts.json') D.concepts = d; if (src === 'data/science.json') D.science = d; if (src === 'data/lifeskills.json') D.lifeskills = d; if (src === 'data/english.json') D.english = d; LOADED[src] = 1; }, function (e) { delete LOADING[src]; throw e; });
      return LOADING[src];
    }
    return loadScript(src);
  }
  function ensure(list) {
    return list.reduce(function (p, src) { return p.then(function () { return loadOne(src); }); }, Promise.resolve())
      .then(function () { if (MB.defs) MB.defs(); });
  }
  var UNDER = { stickers: 'me', map: 'me', careers: 'me', learn: 'home', stuck: 'practice' };   // which tab a deeper screen belongs to
  var lastCounted = null;
  /* Offline for the child's own stage (Dec 2026): once a class is known, ask the service worker to save that stage's
     lessons, games and data (sw.js 'warm'). MB.app.warmed resolves when it is done. Other stages are never downloaded. */
  var WARM = {
    common: ['js/tabs.js', 'js/scenes.js', 'js/widgets.js', 'data/lessons.json', 'data/concepts.json', 'js/concepts.js'],
    primary: ['js/junior.js', 'data/learn.json'],
    middle: ['js/junior.js', 'js/middle.js', 'js/secondary.js', 'data/middle.json', 'data/careers.json', 'js/labs.js'],   // chapter screens load secondary.js too (VIEW_NEEDS.mlearn)
    secondary: ['js/junior.js', 'js/middle.js', 'js/secondary.js', 'data/middle.json', 'data/secondary.json', 'data/careers.json', 'js/labs.js']
  };
  function warmList(cls) {
    var st = cls >= 1 && cls <= 5 ? 'primary' : cls >= 6 && cls <= 8 ? 'middle' : cls >= 9 ? 'secondary' : null;
    return st ? WARM.common.concat(WARM[st]) : [];
  }
  var warmedFor = null, warmed = Promise.resolve();
  function warmStage() {
    var list = warmList(state && state.cls);
    if (!list.length || warmedFor === state.cls || !('serviceWorker' in navigator) || !navigator.serviceWorker) return;
    warmedFor = state.cls;
    warmed = navigator.serviceWorker.ready.then(function (reg) {
      var sw = reg.active; if (!sw) return;
      return new Promise(function (res) {
        var ch = new MessageChannel(), t = setTimeout(res, 60000);
        ch.port1.onmessage = function () { clearTimeout(t); res(); };
        sw.postMessage({ type: 'warm', files: list }, [ch.port2]);
      });
    }).catch(function () {});
    if (MB.app) MB.app.warmed = warmed;
  }
  function route() {
    try { warmStage(); } catch (e) {}
    var p = parseRoute();
    var need = needsFor(p[0] || 'portal', state.cls);
    if (need.length) {
      if (!main.firstChild || main.getAttribute('data-wait') !== '1') { main.innerHTML = ''; main.setAttribute('data-wait', '1'); main.appendChild(h('p', { id: 'loading', role: 'status', class: 'muted center', style: 'margin:40px 14px' }, '…')); }
      ensure(need).then(function () { main.removeAttribute('data-wait'); renderChrome(); route(); }, function (err) { main.removeAttribute('data-wait'); showProblem(err); });
      return;
    }
    var open = { welcome: 1, signup: 1, login: 1, account: 1 };   // reachable without a role
    var GONE = { welcome: 1, signup: 1, login: 1, account: 1, parent: 1, pchild: 1, phelp: 1, tclass: 1, tsyl: 1, tteach: 1 };
    /* Old / alternate names: rewrite the hash so the URL matches what the child sees. */
    var ALIAS = { why: 'stuck', report: 'family', lessons: 'home' };
    if (GONE[p[0]]) { go('home'); return; }
    if (ALIAS[p[0]]) {
      go(ALIAS[p[0]] + (p.length > 1 ? '/' + p.slice(1).join('/') : ''));
      return;
    }
    if (p[0] && !own(VIEWS, p[0])) { go('portal'); return; }
    state.role = 'student';
    var name = own(VIEWS, p[0]) ? p[0] : 'portal';
    if (!state.role && !open[name]) name = 'welcome';
    document.body.setAttribute('data-subject', name === 'science' ? 'science' : name === 'portal' ? 'portal' : 'maths');
    renderChrome();
    document.body.classList.toggle('in-lesson', name === 'lesson');
    document.body.classList.toggle('in-play', name === 'play' || (name === 'learn' && !!p[1]) || name === 'mplay' || name === 'mlearn' || name === 'mistake' || name === 'challenge' || name === 'who' || name === 'gym');
    if (MB.shell && MB.shell.clearScratch) MB.shell.clearScratch();
    document.body.classList.toggle('in-welcome', name === 'welcome' || name === 'signup' || name === 'login');
    if (name !== 'lesson') { run = null; lastFinish = null; }
    if (name !== 'stuck') diagSess = null;
    closeSheet(false); sheetOpener = null;
    main.innerHTML = '';
    if (name === 'lesson' && p[1] && hasLesson(p[1])) {
      state.lastUsed = { subj: 'maths', cls: state.cls || G.c[p[1]].cls, url: '#/lesson/' + p[1], title: L(D.lessons[p[1]].title) };
      state.demo = false; save();
    } else if ((name === 'mlearn' || name === 'mplay' || name === 'play') && p[1]) {
      var tpObj = MB.shell && MB.shell.find ? MB.shell.find(p[1]) : null;
      if (tpObj) {
        state.lastUsed = { subj: 'maths', cls: tpObj.cls || state.cls, url: '#/' + name + '/' + p[1], title: L(tpObj.t) };
        state.demo = false; save();
      }
    }
    try { VIEWS[name](main, p.slice(1)); } catch (err) { showProblem(err); return; }
    if (MB.count && name !== lastCounted) { lastCounted = name; MB.count('v', { p: name, c: state.cls, l: MB.lang }); }   // screen name only, not the address or anything typed
    if (MB.afterRoute) { try { MB.afterRoute(name, main); } catch (e) {} }   // e.g. the install banner (js/install.js), whatever drew the screen
    setTitle(name, p.slice(1));
    if (MB.track) {
      if (name === 'mathsclass' && p[1]) MB.track('class_select', { subject: 'maths', class_num: p[1] });
      else if (name === 'science') {
        var sm = p[1] && /^class([1-9]|10)$/i.exec(p[1]);
        if (sm && p[2]) MB.track('lab_open', { subject: 'science', class_num: sm[1], content_id: p[2] });
        else if (sm) MB.track('class_select', { subject: 'science', class_num: sm[1] });
        else if (p[1] === 'books') MB.track('feature_use', { feature_name: 'ncert_science_books', subject: 'science' });
        else MB.track('subject_select', { subject: 'science' });
      } else if (name === 'home') MB.track('subject_select', { subject: 'maths', class_num: state.cls || '' });
      else if (name === 'concept' && p[1]) MB.track('lab_open', { subject: 'maths', content_id: p[1] });
      else if (name === 'lesson' || name === 'mlearn' || name === 'mplay' || name === 'play') MB.track('lesson_open', { subject: 'maths', class_num: state.cls || '', content_id: p[1] || name });
      else if (['concepts', 'gym', 'stuck', 'challenge', 'mistake', 'print', 'playground', 'careers', 'family'].indexOf(name) >= 0) {
        MB.track('feature_use', { feature_name: name, subject: 'maths', class_num: state.cls || '' });
      }
    }
    var tabs = tabsEl.querySelectorAll('a');
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-tab') === (own(UNDER, name) ? UNDER[name] : name);
      tabs[i].className = on ? 'on' : '';
      if (on) tabs[i].setAttribute('aria-current', 'page'); else tabs[i].removeAttribute('aria-current');
    }
    window.scrollTo(0, 0);
  }
  /* Swallow a second, impatient tap for a moment (a child's double tap must not answer the next screen too). */
  function guardTaps(ms) {
    var g = h('div', { 'aria-hidden': 'true', style: 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:100;background:transparent' });
    document.body.appendChild(g);
    setTimeout(function () { if (g.parentNode) g.parentNode.removeChild(g); }, ms || 400);
  }

  /* ================= HOME ================= */
  function byDepth(a, b) { return G.depth(a) - G.depth(b); }
  /* What the child should do next: the next lesson on their bridge, else (once they have lit a star) the next lesson in their band. */
  function nextStep() {
    var nx = nextInPath();
    if (nx) return nx;
    if (!G.ids.some(function (i) { return hasLesson(i) && lvl(i) >= 2; })) return null;
    return G.ids.filter(function (i) { return hasLesson(i) && inBand(i) && lvl(i) < 2; }).sort(byDepth)[0] || null;
  }
  /* The "lessons you can try" list for the child's class band; also used under the play home for Classes 1 to 5 (B-087). */
  function lessonList(el, head) {
    el.appendChild(h('h2', null, head));
    var list = h('div', { class: 'list' });
    var ids = G.ids.filter(hasLesson).sort(byDepth), mine = ids.filter(inBand);
    if (!mine.length) { mine = ids.slice(0, 1); el.appendChild(h('p', { class: 'muted small' }, t('home.noneForClass', { n: state.cls }))); }
    mine.forEach(function (id) {
      var les = D.lessons[id];
      list.appendChild(h('button', { class: 'item', type: 'button', onclick: function () { go('lesson/' + id); } },
        starIcon(lvl(id)),
        h('div', { class: 'grow' }, h('div', { class: 't' }, L(les.title)), h('div', { class: 'sub' }, nm(id))),
        h('span', { class: 'badge cls' }, clsText(G.c[id].cls))));
    });
    el.appendChild(list);
  }
  VIEWS.home = function (el) {
    var d = state.diag, nx = nextStep();
    el.appendChild(h('div', { class: 'card hero' },
      h('h1', null, t(state.name ? 'home.hello' : 'home.hello0', { name: state.name })),
      h('p', { class: 'muted' }, t('home.subShort'))));
    function stuckGo() { go('stuck'); }
    if (nx) {
      el.appendChild(h('button', { class: 'big-cta', type: 'button', onclick: function () { go('lesson/' + nx); } },
        h('h2', null, t('home.continue', { name: nm(nx) })), h('p', null, L(D.lessons[nx].title))));
      el.appendChild(h('button', { class: 'btn block', type: 'button', style: 'margin-bottom:14px', onclick: stuckGo }, t('home.stuckTitle')));
    } else {
      el.appendChild(h('button', { class: 'big-cta', type: 'button', onclick: stuckGo },
        h('h2', null, t('home.stuckTitle')), h('p', null, t('home.stuckSub'))));
    }

    if (d) {
      var card = h('div', { class: 'card' }, h('h3', null, t('home.bridge')),
        h('p', { class: 'muted small' }, t('home.bridgeSub', { target: nm(d.target) })));
      var chain = h('div', { class: 'chain' });
      d.path.forEach(function (id) {
        var open = function () { openSheet(id); };
        chain.appendChild(h('span', { class: isDone(id) ? 'ok' : 'gap', role: 'button', tabindex: 0, onclick: open,
          onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } } }, (isDone(id) ? '✓ ' : '') + sh(id)));
      });
      card.appendChild(chain);
      card.appendChild(h('button', { class: 'btn sm block', type: 'button', onclick: function () { go('stuck/result'); } }, t('home.seePath')));
      el.appendChild(card);
    }

    lessonList(el, t('home.lessons'));

    var lit = liveIds().filter(function (i) { return lvl(i) >= 2; }).length;
    el.appendChild(h('div', { class: 'card night', style: 'margin-top:14px' },
      h('h3', null, t('home.stars', { a: lit, b: liveIds().length })),
      h('p', { class: 'muted', style: 'color:#C8CCF5' }, t('home.starsSub')),
      h('button', { class: 'btn sun block', type: 'button', onclick: function () { go('map'); } }, t('home.openMap'))));
    el.appendChild(h('p', { class: 'muted small', style: 'text-align:center;margin-top:14px' }, state.demo ? t('home.protoNote', { name: state.name || 'Aarav' }) : t('home.privNote')));
  };

  /* ================= WHY AM I STUCK ================= */
  var stuckAll = false;   // "show topics for higher classes" toggle
  VIEWS.stuck = function (el, args) {
    var sub = args[0];
    if (sub === 'run') return stuckRun(el);
    if (sub === 'result') return stuckResult(el);
    el.appendChild(h('h1', null, t('stuck.title')));
    el.appendChild(h('p', null, t('stuck.intro')));
    el.appendChild(h('div', { class: 'card note' }, t('stuck.how')));
    el.appendChild(h('h3', null, t('stuck.pick')));
    var all = G.data.entries.filter(function (id) { return own(G.c, id); });
    var shown = all.filter(inBand), note = null;
    if (!shown.length) {
      shown = all.slice().sort(function (a, b) { return G.c[a].cls - G.c[b].cls; }).slice(0, 3);
      note = t('stuck.noneForClass', { n: state.cls });
    }
    var more = !stuckAll && shown.length < all.length;
    if (note) el.appendChild(h('p', { class: 'muted small' }, note));
    var src = (stuckAll ? all : shown).slice();
    /* B-078: show the student's own class & one class below first, never Class 4 first to a Class 7 child */
    var myCls = state.cls || 0;
    function renderEntry(id) {
      var c = G.c[id];
      return h('button', { class: 'item', type: 'button', onclick: function () { startDiag(id); } },
        h('div', { class: 'grow' }, h('div', { class: 't' }, nm(id)), h('div', { class: 'sub' }, c.status === 'planned' ? t('stuck.previewNote') : t('stuck.tapStart'))),
        h('span', { class: 'badge cls' }, clsText(c.cls)), c.status === 'planned' ? h('span', { class: 'badge soon' }, t('soon')) : null);
    }
    var primary = [], earlier = [];
    if (myCls >= 5) {
      src.forEach(function (id) { if (G.c[id].cls >= myCls - 1) primary.push(id); else earlier.push(id); });
      primary.sort(function (a, b) { return Math.abs(G.c[a].cls - myCls) - Math.abs(G.c[b].cls - myCls) || G.c[b].cls - G.c[a].cls; });
      earlier.sort(function (a, b) { return G.c[b].cls - G.c[a].cls; });
    } else {
      primary = src;
    }
    var list = h('div', { class: 'list' });
    (primary.length ? primary : earlier).forEach(function (id) { list.appendChild(renderEntry(id)); });
    el.appendChild(list);
    if (primary.length && earlier.length) {
      var foldList = h('div', { class: 'list', style: 'margin-top:8px' });
      earlier.forEach(function (id) { foldList.appendChild(renderEntry(id)); });
      el.appendChild(h('details', { class: 'card faq', style: 'margin-top:10px' },
        h('summary', null, (MB.lang === 'hi' ? 'पिछली कक्षाओं के विषय (' : 'Earlier classes (') + earlier.length + ')'), foldList));
    }
    if (more) el.appendChild(h('button', { class: 'btn sm block', type: 'button', style: 'margin-top:10px', onclick: function () { stuckAll = true; route(); } }, t('stuck.showAll')));
    el.appendChild(h('p', { class: 'muted small', style: 'margin-top:12px' }, t('stuck.orMap')));
  };

  function startDiag(target) {
    diagSess = { eng: new window.MBGraph.Diagnosis(G, hasProbe, target), target: target };
    go('stuck/run');
  }

  function stuckRun(el) {
    if (!diagSess) { go('stuck'); return; }
    var eng = diagSess.eng, id = eng.next();
    if (!id) return finishDiag();
    var pr = D.probes[id], n = eng.log.length + 1;
    el.appendChild(h('div', { class: 'row', style: 'align-items:center;margin-top:0' },
      h('button', { class: 'iconbtn', style: 'flex:none', type: 'button', 'aria-label': t('l.back'), title: t('l.back'), onclick: function () { diagSess = null; go('stuck'); } }, '←'),
      h('a', { class: 'iconbtn', style: 'flex:none', href: '#/home', 'aria-label': t('tab.home'), title: t('tab.home') }, '🏠'),
      h('div', { class: 'badge' }, t('diag.q', { n: n })),
      h('div', { class: 'muted small', style: 'flex:1' }, t('diag.noMarks')),
      h('button', { class: 'btn sm ghost', style: 'flex:none', type: 'button', onclick: function () { diagSess = null; go('stuck'); } }, t('diag.stop'))));
    el.appendChild(h('p', { class: 'muted small' }, t('diag.walking', { target: nm(diagSess.target) })));
    if (isPlanned(diagSess.target)) el.appendChild(h('p', { class: 'muted small' }, t('diag.soonWhy', { target: nm(diagSess.target) })));
    if (eng.log.length) {
      var chain = h('div', { class: 'chain' });
      eng.log.forEach(function (x) { chain.appendChild(h('span', { class: x.ok ? 'ok' : 'gap' }, (x.ok ? '✓ ' : '• ') + sh(x.id))); });
      el.appendChild(chain);
    }
    var card = h('div', { class: 'card' });
    card.appendChild(MB.hx('h2', null, L(pr.q)));
    if (pr.pic) card.appendChild(MB.pic(pr.pic));
    var isPic = pr.opts.some(function (o) { return o && o.pic; });
    var grid = h('div', { class: 'optgrid' + (isPic ? ' two' : '') });
    pr.opts.forEach(function (o, i) {
      var b = h('button', { class: 'optbtn', type: 'button', onclick: function () { answer(i === pr.a); } });
      if (o && o.pic) b.appendChild(MB.optPic(o.pic)); else MB.html(b, L(o));
      grid.appendChild(b);
    });
    card.appendChild(grid);
    card.appendChild(h('button', { class: 'optbtn notsure', style: 'margin-top:10px', type: 'button', onclick: function () { answer(false); } }, t('diag.notSure')));
    el.appendChild(card);
    function answer(ok) { guardTaps(400); eng.answer(id, ok); MB.vibrate(8); main.innerHTML = ''; window.scrollTo(0, 0); stuckRun(main); }
  }

  /* A diagnosis never takes a star away (B-012) and never awards full level 2 mastery from a single MCQ guess. */
  function finishDiag() {
    var res = diagSess.eng.result(), now = new Date().toISOString();
    res.gaps.forEach(function (id) {
      if (isPlanned(id)) return;
      if (lvl(id) >= 2) state.review[id] = 1; else setLvl(id, 1);
    });
    res.asked.forEach(function (a) { if (a.ok) { if (lvl(a.id) < 1) setLvl(a.id, 1); delete state.review[a.id]; } });
    state.diag = { at: now, target: res.target, path: res.path, roots: res.roots, assumed: res.assumed, asked: res.asked };
    state.demo = false;
    save(); diagSess = null;
    go('stuck/result');
  }

  function refBlock(id) {
    var rs = refs(id);
    if (!rs.length) return h('div', { class: 'ref' }, t('ref.none'));
    var r = rs[0];
    return h('div', { class: 'ref' }, '📖 ' + refText(r) + (r.v ? '' : ' '), r.v ? null : h('span', { class: 'badge draft' }, t('draft')), pdfLink(r));
  }

  /* The lesson we do have that is closest to this idea: never the gap itself and never one already lit (B-071). */
  function nearestLesson(id) {
    var c = G.c[id], d = state.diag, pool = [];
    if (d) pool = d.path.filter(function (x) { return x !== id && hasLesson(x) && !isDone(x) && lvl(x) < 2; });
    if (!pool.length) pool = G.ids.filter(function (x) { return x !== id && hasLesson(x) && lvl(x) < 2; });
    pool.sort(function (a, b) { return Math.abs(G.c[a].cls - c.cls) - Math.abs(G.c[b].cls - c.cls) || G.depth(a) - G.depth(b); });
    return pool[0] || null;
  }

  function pathLadder(d) {
    var ladder = h('div', { class: 'ladder' }), first = nextInPath();
    d.path.forEach(function (id) {
      var done = isDone(id), isTarget = id === d.target, isRoot = d.roots.indexOf(id) >= 0, lesson = hasLesson(id);
      var cardCls = 'card' + (done ? ' done' : '') + (id === first ? ' next' : '') + (isTarget ? ' target' : '');
      // an outline star means "not lit yet"; a filled star is only for a star the child really earned
      var starLvl = done ? Math.max(lvl(id), 2) : (lvl(id) >= 2 ? lvl(id) : 0);
      var body = h('div', { class: cardCls },
        h('div', { style: 'display:flex;gap:10px;align-items:center' }, starIcon(starLvl, isPlanned(id)),
          h('div', { style: 'flex:1;min-width:0' }, h('button', { class: 'linkbtn', type: 'button', style: 'margin:0;padding:0;text-align:left;text-decoration:none;color:inherit;font-weight:800;display:block;width:100%', 'aria-label': nm(id) + ', ' + t('res.details'), onclick: function () { openSheet(id); } }, nm(id) + ' ›')),
          h('span', { class: 'badge cls' }, clsText(G.c[id].cls))));
      var tags = h('div', { style: 'margin-top:2px;display:flex;gap:6px;flex-wrap:wrap;align-items:center' });
      if (isRoot && !done && lesson) tags.appendChild(h('span', { class: 'badge draft' }, t('res.startHere')));
      if (isRoot && !done && !lesson) tags.appendChild(h('span', { class: 'badge draft' }, t('res.looseLink')));
      if (isTarget) tags.appendChild(h('span', { class: 'badge' }, t('res.yourGoal')));
      if (done) tags.appendChild(h('span', { class: 'badge', style: 'background:var(--green-bg);color:#0F6B43' }, '✓ ' + t('res.lit')));
      if (!done && state.review[id]) tags.appendChild(h('span', { class: 'badge soon' }, t('res.review')));
      if (!lesson) tags.appendChild(h('span', { class: 'badge soon' }, t('res.lessonSoon')));
      // compact rung (B-039): only the next step has a Learn button; the idea name opens the "About this idea" sheet (and the other lessons' Learn button); tags only when there are some
      if (tags.childNodes.length) body.appendChild(tags);
      if (lesson && !done && id === first) body.appendChild(h('button', { class: 'btn pri sm block', style: 'margin-top:4px', type: 'button', onclick: function () { go('lesson/' + id); } }, t('res.learn')));
      ladder.appendChild(h('div', { class: 'rung' }, h('div', { class: 'rail' }, h('div', { class: 'line up' }), h('div', { class: 'line down' })), body));
    });
    return ladder;
  }

  /* "Lesson coming soon" without a dead end: say so plainly, then give three real things to do (B-013). */
  function soonCard(id) {
    var card = h('div', { class: 'card' }, h('h3', null, t('res.soonTitle', { name: nm(id) })), h('p', null, t('res.soonBody')));
    var near = nearestLesson(id);
    if (near) card.appendChild(h('button', { class: 'btn pri block', type: 'button', style: 'margin-top:10px', onclick: function () { go('lesson/' + near); } }, t('res.meanwhile', { name: L(D.lessons[near].title) })));
    if (G.c[id].tip) card.appendChild(h('div', { class: 'sec', style: 'margin-top:12px' }, h('h3', null, t('res.tryHome')), h('p', { style: 'margin:0' }, L(G.c[id].tip))));
    var rs = refs(id);
    if (rs.length) card.appendChild(h('div', { class: 'sec', style: 'margin-top:12px' }, h('h3', null, t('res.inBook')), h('p', { style: 'margin:0' }, refText(rs[0]) + ' ', pdfLink(rs[0]))));
    return card;
  }

  function stuckResult(el) {
    var d = state.diag;
    if (!d) { go('stuck'); return; }
    var root = d.roots[0];
    // the first step that is not lit yet: align the headline and first card so both name the same first step (B-070)
    var firstOpen = d.path.filter(function (x) { return !isDone(x); })[0];
    var lead = firstOpen || root;
    var leadText = d.path.length > 1
      ? t('res.short', { target: nm(d.target), root: nm(lead), cls: G.c[lead].cls })
      : t('res.same', { target: nm(d.target) });
    el.appendChild(h('div', { class: 'card hero' }, h('h1', null, t('res.title')),
      h('p', null, leadText),
      lead !== root ? h('p', { class: 'muted small' }, (MB.lang === 'hi' ? 'यह कदम भी जुड़ा है: ' : 'Also linked: ') + nm(root) + ' (' + clsText(G.c[root].cls) + ')') : null,
      h('p', { class: 'muted' }, t('res.kind'))));
    if (firstOpen && hasLesson(firstOpen)) {
      el.appendChild(h('div', { class: 'card' }, h('h3', null, t('res.startHere')), h('p', { style: 'margin:0 0 8px' }, nm(firstOpen)),
        h('button', { class: 'btn pri block', type: 'button', onclick: function () { go('lesson/' + firstOpen); } }, t('res.learn'))));
    } else if (firstOpen) {
      el.appendChild(soonCard(firstOpen));
    } else {
      el.appendChild(h('div', { class: 'card note' }, t('res.allDone')));
    }
    el.appendChild(h('h2', null, t('res.pathTitle')));
    el.appendChild(h('p', { class: 'muted small' }, t('res.pathSub')));
    el.appendChild(pathLadder(d));
    el.appendChild(h('div', { class: 'row' },
      h('button', { class: 'btn', type: 'button', onclick: function () { go('map/' + d.target); } }, t('res.onMap')),
      h('button', { class: 'btn', type: 'button', onclick: function () { go('print'); } }, MB.lang === 'hi' ? '🖨️ प्रिंट शीट' : '🖨️ Print sheet'),
      h('button', { class: 'btn', type: 'button', onclick: function () { go('stuck'); } }, t('res.again'))));
  }

  /* ================= LESSON ================= */
  VIEWS.lesson = function (el, args) {
    var id = args[0];
    if (lastFinish && lastFinish.id === id) return showFinish(el, lastFinish);
    if (!hasLesson(id)) { go('home'); return; }
    if (!run || run.id !== id) run = { id: id, i: 0, ss: {}, guess: null, like: null, t0: Date.now(), solved: {}, replay: {} };
    renderLesson(el);
  };

  /* One footer, one Next. The footer button is the only "Next" on the screen: while a stage is not finished it is grey and a line under it
     says what is left (B-009); when a task has several parts, a widget borrows it for "Next task" (ctx.offer) instead of showing a second button. */
  function renderLesson(el) {
    el.innerHTML = '';
    var id = run.id, les = D.lessons[id], name = STAGES[run.i], last = run.i === STAGES.length - 1;
    var before = !!run.solved[run.i];               // finished earlier in this run (the child came back with the back arrow)
    var replay = before && !!run.replay[run.i];
    var needsGuess = name === 'hook' && !!les.hook.guess && run.guess == null;
    var unlocked = before || (name === 'hook' && !needsGuess);
    var dots = h('div', { class: 'dots' });
    STAGES.forEach(function (x, i) { dots.appendChild(h('i', { class: i < run.i ? 'done' : i === run.i ? 'cur' : '' })); });
    el.appendChild(h('div', { class: 'lhead' },
      h('button', { class: 'iconbtn', type: 'button', 'aria-label': t('l.back'), title: t('l.back'), onclick: function () {
        if (run.i > 0) { run.i--; renderLesson(main); window.scrollTo(0, 0); }
        else { run = null; if (state.diag && state.diag.path.indexOf(id) >= 0) go('stuck/result'); else if (history.length > 1) history.back(); else go('home'); }
      } }, '←'),
      h('button', { class: 'iconbtn', type: 'button', 'aria-label': t('tab.home'), title: t('tab.home'), onclick: function () { run = null; go('home'); } }, '🏠'),
      dots));
    el.appendChild(h('div', { class: 'stagetitle' }, h('span', { class: 'num' }, run.i + 1), h('h2', null, t('stage.' + name))));
    var box = h('div', { class: 'stagebox' });
    el.appendChild(box);

    var nextLabel = last ? t('l.finish') : t('l.next'), nextFn = null;
    var back = h('button', { class: 'btn', type: 'button', 'aria-label': t('l.back'), onclick: function () { run.i--; renderLesson(main); window.scrollTo(0, 0); } }, '‹');
    back.style.flex = '0 0 64px'; back.hidden = run.i === 0;
    var next = h('button', { class: 'btn pri', type: 'button', disabled: !unlocked, onclick: onNext }, nextLabel);
    var why = h('p', { class: 'why', role: 'status' });
    function setWhy(str) { why.textContent = str || ''; }
    function lockNext(key, vars) { nextFn = null; next.disabled = true; next.textContent = nextLabel; setWhy(t(key, vars)); }
    setWhy('');
    if (!unlocked) lockNext(name === 'hook' ? 'why.guess' : name === 'like' ? 'why.like' : 'why.default');
    el.appendChild(h('div', { class: 'lfoot' }, h('div', { class: 'in' }, back, next, why)));

    var ctx = {
      replay: replay,
      unlock: function () { nextFn = null; next.disabled = false; next.textContent = nextLabel; setWhy(''); run.solved[run.i] = true; },
      offer: function (label, fn) { nextFn = fn; next.disabled = false; next.textContent = label; setWhy(''); },
      lock: function (key, vars) { if (!before) lockNext(key || 'why.default', vars); },
      why: function (key, vars) { if (next.disabled) setWhy(t(key, vars)); },
      score: function (first) { if (before) return; var sc = run.ss[run.i] = run.ss[run.i] || { ft: 0, total: 0 }; sc.total++; if (first) sc.ft++; }
    };
    if (!before) run.ss[run.i] = { ft: 0, total: 0 };

    if (name === 'hook') buildHook(box, les.hook, ctx);
    else if (name === 'like') buildLike(box, les, ctx);
    else if (before && !replay) {
      box.appendChild(h('div', { class: 'msg ok' }, '✓ ' + t('l.done')));
      box.appendChild(h('p', { class: 'muted' }, t('l.doneSub')));
      box.appendChild(h('button', { class: 'btn block', type: 'button', onclick: function () { run.replay[run.i] = true; renderLesson(main); window.scrollTo(0, 0); } }, t('l.again')));
    } else {
      var st = les[name];
      if (name !== 'methods') MB.W[st.widget](box, st.cfg, ctx);
      else MB.W.methods(box, st, ctx);
    }
    function onNext() {
      if (nextFn) { nextFn(); return; }
      if (last) return finishLesson();
      guardTaps(400); run.i++; renderLesson(main); window.scrollTo(0, 0);
    }
  }

  function buildHook(box, hk, ctx) {
    var scene = MB.scenes[hk.scene]({ labels: hk.labels ? L(hk.labels) : null });
    if (hk.guess) scene.style.height = '64px';   // smaller picture, so the question and its answers fit on a small phone (B-010)
    box.appendChild(scene);
    box.appendChild(h('h2', null, L(hk.title)));
    var story = MB.hx('p', { class: 'story' }, L(hk.text));
    box.appendChild(story);
    if (hk.guess) {
      var g = hk.guess, msg = h('div', { class: 'msg', role: 'status' });
      box.appendChild(MB.hx('p', { class: 'wprompt', style: 'margin-top:14px' }, L(g.q)));
      var grid = h('div', { class: 'optgrid' }), btns = [];
      g.options.forEach(function (o, i) {
        var b = h('button', { class: 'optbtn' + (run.guess === i ? ' picked' : ''), type: 'button', onclick: function () {
          run.guess = i; btns.forEach(function (x, j) { x.className = 'optbtn' + (j === i ? ' picked' : ''); });
          msg.className = 'msg ok'; msg.textContent = t('hook.saved');
          ctx.unlock();
        } });
        MB.html(b, L(o)); btns.push(b); grid.appendChild(b);
      });
      box.appendChild(grid); box.appendChild(msg);
      if (run.guess != null) { msg.className = 'msg ok'; msg.textContent = t('hook.saved'); }
      // the question and its answers must be on screen without scrolling: on a short phone the story moves below them (B-010)
      setTimeout(function () {
        if (!btns.length || !btns[btns.length - 1].isConnected) return;
        var foot = document.querySelector('.lfoot'), limit = foot ? foot.getBoundingClientRect().top : window.innerHeight - 110;
        if (btns[btns.length - 1].getBoundingClientRect().bottom > limit) box.appendChild(story);
      }, 0);
    }
  }

  function buildLike(box, les, ctx) {
    box.appendChild(h('p', { class: 'wprompt' }, t('like.q')));
    box.appendChild(h('p', { class: 'muted small' }, t('like.sub')));
    var items = les.methods.items, grid = h('div', { class: 'optgrid' }), btns = [], msg = h('div', { class: 'msg', role: 'status' });
    function pick(i, mid) {
      run.like = mid;
      btns.forEach(function (b, j) { b.className = 'optbtn' + (j === i ? ' picked' : '') + (b.getAttribute('data-ns') ? ' notsure' : ''); });
      msg.className = 'msg ok';
      msg.textContent = mid ? t('like.saved', { name: L(items[i].name) }) : t('like.saved0');
      ctx.unlock();
    }
    items.forEach(function (it, i) {
      var b = h('button', { class: 'optbtn', type: 'button', style: 'justify-content:flex-start;gap:12px', onclick: function () { pick(i, it.id); } }, MB.icon(it.viz.kind), h('span', null, L(it.name)));
      btns.push(b); grid.appendChild(b);
    });
    var ns = h('button', { class: 'optbtn notsure', 'data-ns': '1', type: 'button', onclick: function () { pick(items.length, null); } }, t('like.none'));
    btns.push(ns); grid.appendChild(ns);
    box.appendChild(grid); box.appendChild(msg);
    if (run.like !== null && run.like !== undefined) {
      var idx = items.map(function (x) { return x.id; }).indexOf(run.like);
      if (idx >= 0) pick(idx, run.like);
    }
  }

  function finishLesson() {
    var id = run.id, les = D.lessons[id], ft = 0, total = 0;
    Object.keys(run.ss).forEach(function (k) { ft += run.ss[k].ft; total += run.ss[k].total; });
    var level = (total === 0 || ft / total >= 0.6) ? 3 : 2;
    var before = lvl(id);
    setLvl(id, Math.max(level, before >= 2 ? before : 0));
    if (run.like) state.likes[id] = run.like;
    delete state.review[id];
    addMinutes(Math.max(1, Math.min(15, Math.round((Date.now() - run.t0) / 60000))));
    state.demo = false; save();
    var g = les.hook.guess;
    lastFinish = { id: id, level: lvl(id), like: run.like, guess: run.guess, hasGuess: !!g };
    run = null; guardTaps(600);
    main.innerHTML = ''; document.body.classList.remove('in-lesson');
    showFinish(main, lastFinish); window.scrollTo(0, 0);
  }

  function showFinish(el, f) {
    document.body.classList.remove('in-lesson');
    var les = D.lessons[f.id], g = les.hook.guess;
    var burst = s('svg', { viewBox: '0 0 150 150', 'aria-hidden': 'true' },
      s('circle', { cx: 75, cy: 78, r: 62, fill: 'rgba(255,214,107,.25)' }),
      s('polygon', { points: starPts(75, 80, 58, 26), fill: '#FFD66B', stroke: '#E08A00', 'stroke-width': 4, 'stroke-linejoin': 'round', class: 'starburst' }));
    el.appendChild(h('div', { class: 'celebrate' }, burst, h('h1', null, t('fin.title')),
      h('p', null, t(f.level === 3 ? 'fin.shining' : 'fin.glowing', { name: nm(f.id) }))));
    if (g) {
      var picked = f.guess != null ? L(g.options[f.guess]) : null;
      var box = h('div', { class: 'card' }, h('h3', null, t('fin.guess')));
      if (picked != null) box.appendChild(MB.hx('p', null, t('fin.yourGuess') + ' <b>' + fx(picked) + '</b>' + (f.guess === g.answer ? ' ✓' : '')));
      box.appendChild(MB.hx('p', null, L(g.reveal)));
      el.appendChild(box);
    }
    if (f.like) {
      var mi = les.methods.items.filter(function (x) { return x.id === f.like; })[0];
      el.appendChild(h('div', { class: 'card' }, MB.hx('p', { style: 'margin:0' }, t('fin.like', { name: L(mi.name) }))));
    }
    var nx = nextInPath();
    el.appendChild(h('div', { class: 'row' },
      nx && nx !== f.id ? h('button', { class: 'btn pri', type: 'button', onclick: function () { lastFinish = null; go('lesson/' + nx); } }, t('fin.next', { name: nm(nx) })) : null,
      h('button', { class: 'btn sun', type: 'button', onclick: function () { go('map/' + f.id); } }, t('fin.map')),
      h('button', { class: 'btn', type: 'button', onclick: function () { go('home'); } }, t('fin.home'))));
  }

  /* ================= STAR MAP ================= */
  var sheetEl = null, sheetOpener = null, sheetKeys = null;
  /* Sheets (B-023): focus moves in, Tab stays inside, Escape closes, focus goes back to what opened it. */
  function closeSheet(restore) {
    var had = !!sheetEl, op = sheetOpener;
    if (sheetEl && sheetEl.parentNode) sheetEl.parentNode.removeChild(sheetEl);
    sheetEl = null;
    if (sheetKeys) { document.removeEventListener('keydown', sheetKeys, true); sheetKeys = null; }
    if (restore !== false) {
      sheetOpener = null;
      if (had && op && document.body.contains(op)) { try { op.focus(); } catch (e) {} }
    }
  }
  function prepareSheet() {
    var was = !!sheetEl, op = sheetOpener;
    closeSheet(false);
    sheetOpener = was ? op : document.activeElement;
  }
  function mountSheet(bg, sheet) {
    sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('tabindex', '-1');
    document.body.appendChild(bg); sheetEl = bg;
    sheetKeys = function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
      if (e.key !== 'Tab') return;
      var all = sheet.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'), f = [];
      for (var i = 0; i < all.length; i++) if (all[i].offsetParent !== null || all[i].namespaceURI !== 'http://www.w3.org/1999/xhtml') f.push(all[i]);
      if (!f.length) { e.preventDefault(); return; }
      var first = f[0], lastEl = f[f.length - 1], act = document.activeElement;
      if (!sheet.contains(act)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && (act === first || act === sheet)) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && act === lastEl) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', sheetKeys, true);
    try { sheet.focus({ preventScroll: true }); } catch (e) { sheet.focus(); }
  }
  function wrapLabel(str, max) {
    var words = str.split(' '), lines = [], cur = '';
    words.forEach(function (w) { if (cur && (cur + ' ' + w).length > max) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; });
    if (cur) lines.push(cur);
    return lines.slice(0, 3);
  }

  VIEWS.map = function (el, args) {
    var lit = liveIds().filter(function (i) { return lvl(i) >= 2; }).length;
    el.appendChild(h('h1', null, t('map.title')));
    el.appendChild(h('p', { class: 'muted' }, t('map.sub', { a: lit, b: liveIds().length })));
    var wrap = h('div', { class: 'mapwrap' });
    var svg = s('svg', { viewBox: '0 0 360 650', class: 'mapsvg', role: 'group', 'aria-label': t('map.title') });
    wrap.appendChild(svg); el.appendChild(wrap);
    drawMap(svg, state.diag ? state.diag.path : []);
    var lg = h('div', { class: 'legend' });
    [[0, 'lvl.0'], [1, 'lvl.1'], [2, 'lvl.2'], [3, 'lvl.3']].forEach(function (x) { lg.appendChild(h('span', null, starIcon(x[0]), t(x[1]))); });
    lg.appendChild(h('span', null, starIcon(0, true), t('lvl.soon')));
    el.appendChild(lg);
    el.appendChild(h('p', { class: 'muted small' }, t('map.hint')));
    if (args[0] && G.c[args[0]]) openSheet(args[0]);
  };

  function drawMap(svg, path) {
    var seed = 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 70; i++) svg.appendChild(s('circle', { cx: rnd() * 360, cy: rnd() * 650, r: 0.5 + rnd() * 1.2, fill: '#fff', opacity: 0.25 + rnd() * 0.5, class: i % 5 === 0 ? 'twinkle' : null }));
    var onPath = {}; path.forEach(function (p) { onPath[p] = 1; });
    G.ids.forEach(function (id) {
      G.requires(id).forEach(function (r) {
        var a = G.c[r].pos, b = G.c[id].pos, bright = lvl(r) >= 2 && lvl(id) >= 2, hi = onPath[r] && onPath[id];
        svg.appendChild(s('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: hi ? '#FF8FB1' : bright ? '#FFD66B' : '#5B64B0', 'stroke-width': hi ? 3 : bright ? 2 : 1.2, 'stroke-opacity': hi ? 0.95 : bright ? 0.75 : 0.55, 'stroke-dasharray': hi ? '6 5' : null, class: hi ? 'dash' : null }));
      });
    });
    G.ids.forEach(function (id) {
      var c = G.c[id], x = c.pos[0], y = c.pos[1], l = lvl(id), planned = isPlanned(id);
      var g = s('g', { class: 'mnode', tabindex: 0, role: 'button', 'aria-label': nm(id) + ', ' + t(planned ? 'lvl.soon' : 'lvl.' + l), transform: 'translate(' + x + ' ' + y + ')' });
      g.appendChild(s('circle', { r: 27, fill: '#000', 'fill-opacity': 0 }));
      if (planned) g.appendChild(s('circle', { r: 10, fill: 'none', stroke: '#8C93C9', 'stroke-width': 1.6, 'stroke-dasharray': '2 3.5' }));
      else if (l === 0) g.appendChild(s('polygon', { points: starPts(0, 1, 11, 4.8), fill: 'none', stroke: '#9AA3E0', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }));
      else if (l === 1) {
        g.appendChild(s('circle', { r: 19, fill: 'none', stroke: '#FFB36B', 'stroke-width': 2, 'stroke-dasharray': '3 4', class: 'pulse' }));
        g.appendChild(s('polygon', { points: starPts(0, 1, 12, 5.2), fill: '#FF9F43', stroke: '#fff', 'stroke-width': 1, 'stroke-linejoin': 'round' }));
      } else if (l === 2) {
        g.appendChild(s('circle', { r: 19, fill: 'none', stroke: '#FFD66B', 'stroke-width': 2, 'stroke-opacity': 0.4 }));
        g.appendChild(s('polygon', { points: starPts(0, 1, 13, 5.8), fill: '#FFD66B', stroke: '#fff', 'stroke-width': 1, 'stroke-linejoin': 'round' }));
      } else {
        g.appendChild(s('circle', { r: 24, fill: 'none', stroke: '#FFF3B0', 'stroke-width': 3, 'stroke-opacity': 0.45, class: 'twinkle' }));
        g.appendChild(s('polygon', { points: starPts(0, 1, 15, 6.6), fill: '#FFF3B0', stroke: '#FFC83D', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }));
      }
      var lines = wrapLabel(sh(id), 10);   // 15 units x 0.822 (map 296 px wide at 320) = 12.3 px: the B-036 floor
      var half = Math.max.apply(null, lines.map(function (q) { return q.length; })) * 3.9 + 2, dx = Math.max(0, half - x, x + half - 360);   // keep the label inside the map
      lines.forEach(function (ln, k) { g.appendChild(s('text', { x: x < 180 ? dx : -dx, y: 29 + k * 16.5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, stroke: '#12163B', 'stroke-width': 3.5, 'paint-order': 'stroke', 'stroke-linejoin': 'round', fill: planned ? '#8C93C9' : l >= 2 ? '#FFF3C4' : '#C9CEF5' }, ln)); });
      g.addEventListener('click', function () { openSheet(id); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSheet(id); } });
      svg.appendChild(g);
    });
  }

  function openSheet(id) {
    prepareSheet();
    var c = G.c[id], l = lvl(id), planned = isPlanned(id);
    var bg = h('div', { class: 'sheetbg', onclick: function (e) { if (e.target === bg) closeSheet(); } });
    var sheet = h('div', { class: 'sheet', role: 'dialog', 'aria-label': nm(id) });
    bg.appendChild(sheet);
    sheet.appendChild(h('button', { class: 'iconbtn x', type: 'button', 'aria-label': t('close'), onclick: closeSheet }, '✕'));
    sheet.appendChild(h('div', { style: 'display:flex;gap:10px;align-items:center' }, starIcon(l, planned), h('h2', { style: 'margin:0' }, nm(id))));
    sheet.appendChild(h('div', { style: 'margin:8px 0' }, h('span', { class: 'badge cls' }, clsText(c.cls)), ' ',
      h('span', { class: 'badge' + (planned ? ' soon' : '') }, t(planned ? 'lvl.soon' : 'lvl.' + l)),
      !planned && state.review[id] ? ' ' : null, !planned && state.review[id] ? h('span', { class: 'badge soon' }, t('res.review')) : null));
    function chips(ids) {
      var w = h('div', { class: 'chips' });
      ids.forEach(function (x) { w.appendChild(h('button', { class: 'chip', type: 'button', onclick: function () { openSheet(x); } }, starIcon(lvl(x), isPlanned(x)), sh(x))); });
      return w;
    }
    var needs = G.requires(id), leads = G.unlocks(id);
    var sec = h('div', { class: 'sec' }, h('h3', null, t('sheet.needs')), needs.length ? chips(needs) : h('p', { class: 'muted small' }, t('sheet.none')));
    sheet.appendChild(sec);
    sheet.appendChild(h('div', { class: 'sec' }, h('h3', null, t('sheet.leads')), leads.length ? chips(leads) : h('p', { class: 'muted small' }, t('sheet.none'))));

    /* current books only: the choice of older editions lives in Settings, under the teacher's Advanced fold */
    var refSec = h('div', { class: 'sec' });
    refSec.appendChild(h('h3', null, t('sheet.ncert')));
    var rs = refs(id, 'ganita_2024');
    if (!rs.length) refSec.appendChild(h('p', { class: 'muted small' }, t('ref.none')));
    rs.forEach(function (r) { refSec.appendChild(h('div', { class: 'refrow' }, '📖 ' + refText(r) + ' ', r.v ? null : h('span', { class: 'badge draft' }, t('draft')), pdfLink(r))); });
    sheet.appendChild(refSec);

    var act = h('div', { class: 'row' });
    if (hasLesson(id)) act.appendChild(h('button', { class: 'btn pri', type: 'button', onclick: function () { closeSheet(); go('lesson/' + id); } }, t('sheet.learn')));
    else act.appendChild(h('button', { class: 'btn', type: 'button', disabled: true }, t('sheet.lessonSoon')));
    if (needs.length) act.appendChild(h('button', { class: 'btn', type: 'button', onclick: function () { closeSheet(); startDiag(id); } }, t('sheet.why')));
    sheet.appendChild(act);
    mountSheet(bg, sheet);
  }

  /* ================= PARENT REPORT ================= */
  var repLang = null;
  function withLang(lang, fn) { var prev = MB.lang; MB.lang = lang; try { return fn(); } finally { MB.lang = prev; } }

  /* The message is at most four short paragraphs. `anon` swaps the child's first name for "your child" (B-020). */
  function buildReport(lang, anon) {
    return withLang(lang, function () {
      var now = Date.now(), name = anon ? t('child.default') : who(), out = [];
      var weekAgo = now - 7 * 864e5;
      var loc = lang === 'hi' ? 'hi-IN' : 'en-IN', fmt = function (d) { return d.toLocaleDateString(loc, { day: 'numeric', month: 'short' }); };
      var days = 0, mins = 0, perDay = [];
      for (var i = 6; i >= 0; i--) {
        var v = state.minutes[dayKey(new Date(now - i * 864e5))] || 0;
        perDay.push(v); if (v > 0) days++; mins += v;
      }
      var p1 = [t('rep.hi'), '*' + t('rep.title', { name: name, a: fmt(new Date(now - 6 * 864e5)), b: fmt(new Date(now)) }) + '*'].join('\n');
      var p2 = [mins > 0 ? t('rep.time', { days: days, min: mins }) : t('rep.noTime', { name: name })];
      var litNow = G.ids.filter(function (id) { var m = state.mastery[id]; return !isPlanned(id) && m && m.l >= 2 && new Date(m.at).getTime() > weekAgo; });
      p2.push(litNow.length ? '⭐ ' + t('rep.lit', { list: litNow.map(nm).join(', ') }) : t('rep.noLit'));
      var d = state.diag, p3 = [], rt = null, allDone = false;
      if (d && new Date(d.at).getTime() > now - 21 * 864e5) {
        rt = d.roots[0]; allDone = d.path.every(function (x) { return isPlanned(x) || isDone(x); });
        if (d.path.length > 1) {
          p3.push(t('rep.stuck', { name: name, target: nm(d.target), root: nm(rt), cls: G.c[rt].cls }));
          p3.push(allDone ? t('rep.fixed', { name: name }) : t('rep.working', { name: name, root: nm(rt) }));
        } else p3.push(t('rep.stuckSame', { name: name, target: nm(d.target) }));
      }
      var counts = {};
      Object.keys(state.likes).forEach(function (cid) { var m = state.likes[cid]; if (m && D.lessons[cid]) { counts[m] = counts[m] || { n: 0, cid: cid }; counts[m].n++; } });
      var best = Object.keys(counts).sort(function (a, b) { return counts[b].n - counts[a].n; })[0];
      if (best) {
        var it = D.lessons[counts[best].cid].methods.items.filter(function (x) { return x.id === best; })[0];
        if (it) p2.push(t('rep.likes', { name: name, way: L(it.name) }));
      }
      var tipId = d && d.path.filter(function (x) { return !isDone(x) && !isPlanned(x); })[0];
      if (!tipId && d) tipId = d.roots[0];
      if (!tipId) tipId = 'fraction_meaning';
      var tip = L(G.c[tipId].tip);
      var p4 = ['🏠 ' + t('rep.home') + '\n' + tip, t('rep.private')].join('\n');   // sign-off on the next line, not its own block (B-016: at most 4 blocks)
      out.push(p1, p2.join(' '));
      if (p3.length) out.push(p3.join(' '));
      out.push(p4);
      // the one sentence a busy parent needs
      var summary;
      if (d && p3.length && d.path.length > 1 && !allDone) summary = t('par.sum.gap', { name: name, root: nm(rt), tip: tip });
      else if (d && p3.length && d.path.length > 1) summary = t('par.sum.fixed', { name: name, root: nm(rt) });
      else if (d && p3.length) summary = t('par.sum.same', { name: name, target: nm(d.target), tip: tip });
      else if (mins > 0) summary = t('par.sum.nodiag', { name: name, min: mins });
      else summary = t('rep.noTime', { name: name });
      return { text: out.join('\n\n'), summary: summary, perDay: perDay, mins: mins, days: days };
    });
  }

  function msgHTML(text) { return esc(text).replace(/\*([^*]+)\*/g, '<b>$1</b>'); }

  VIEWS.parent = function (el) {
    if (!repLang) repLang = MB.lang;
    el.appendChild(h('h1', null, t('par.title')));
    var holder = h('div');
    function draw() {
      holder.innerHTML = '';
      var rep = buildReport(repLang), mine = buildReport(MB.lang);
      var share = h('button', { class: 'btn pri', type: 'button', onclick: function () { shareText(rep.text); } }, t('par.share'));
      var anonBtn = h('button', { class: 'linkbtn', type: 'button', onclick: function () { shareText(buildReport(repLang, true).text); } }, t('par.shareAnon'));
      holder.appendChild(h('div', { class: 'summary' }, h('p', null, mine.summary), share));
      holder.appendChild(h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: function (e) { copyText(rep.text, e.target); } }, t('par.copy')), anonBtn));
      holder.appendChild(h('p', { class: 'muted small' }, t('par.shareNote', { name: who() })));
      var seg = h('div', { class: 'seg', role: 'group', 'aria-label': t('par.sendIn') });
      MB.LANGS.forEach(function (l) { seg.appendChild(chip(l.name, repLang === l.id, function () { repLang = l.id; draw(); })); });
      holder.appendChild(h('div', { class: 'sec' }, h('h3', null, t('par.sendIn')), seg));
      var time = new Date().toLocaleTimeString(repLang === 'hi' ? 'hi-IN' : 'en-IN', { hour: '2-digit', minute: '2-digit' });
      var bubble = h('div', { class: 'bubble', html: msgHTML(rep.text) + '<span class="time">' + esc(time) + ' ✓✓</span>' });
      holder.appendChild(h('details', { class: 'card faq' }, h('summary', null, t('par.full')),
        h('p', { class: 'muted small' }, t('par.sub')),
        h('div', { class: 'phone' }, h('div', { class: 'who' }, 'Pillalu Maths · ' + t('par.weekly')), bubble)));
      var mx = Math.max.apply(null, rep.perDay.concat([1]));
      var bars = h('div', { class: 'bar-mini' });
      rep.perDay.forEach(function (v) { bars.appendChild(h('i', { class: v > 0 ? 'on' : '', style: 'height:' + (6 + Math.round(54 * v / mx)) + 'px', title: t('par.minTitle', { n: v }) })); });
      holder.appendChild(h('div', { class: 'card' }, h('h3', null, t('par.glance')),
        h('p', { class: 'muted small' }, t('par.glanceSub', { days: rep.days, min: rep.mins })), bars));
    }
    el.appendChild(holder); draw();
    el.appendChild(h('div', { class: 'card note' }, h('b', null, t('par.privTitle')), h('br'), t('par.priv')));
  };

  function shareText(text) {
    try { if (navigator.share) { navigator.share({ text: text }); return; } } catch (e) {}
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  }
  function copyText(text, btn) {
    function ok() { var old = btn.textContent; btn.textContent = t('par.copied'); setTimeout(function () { btn.textContent = old; }, 1500); }
    try { if (navigator.clipboard) { navigator.clipboard.writeText(text).then(ok, ok); return; } } catch (e) {}
    ok();
  }

  /* ================= SETTINGS ================= */
  /* the "start again / delete" box: lives in the grown-ups' area (js/tabs.js), not in the child's Settings */
  function dataBox() {
    return h('div', { class: 'sec' }, h('h3', null, t('set.data')),
      h('p', { class: 'muted small' }, t('set.dataNote')),
      h('div', { class: 'row' },
        h('button', { class: 'btn sm', type: 'button', onclick: function () { if (confirm(t('set.confirm'))) { var r0 = state.role, n = state.name, c0 = state.cls; state = freshState(); state.role = r0; state.name = n; state.cls = c0; state.lang = MB.lang; save(); renderChrome(); route(); } } }, t('set.fresh'))),
      h('button', { class: 'btn block danger', style: 'margin-top:10px', type: 'button', onclick: function () { if (confirm(t('account.eraseSure'))) eraseAll(); } }, t('account.erase')));
  }
  function openSettings() {
    prepareSheet();
    var bg = h('div', { class: 'sheetbg', onclick: function (e) { if (e.target === bg) closeSheet(); } });
    var sheet = h('div', { class: 'sheet', role: 'dialog', 'aria-label': t('settings') });
    bg.appendChild(sheet);
    sheet.appendChild(h('button', { class: 'iconbtn x', type: 'button', 'aria-label': t('close'), onclick: closeSheet }, '✕'));
    sheet.appendChild(h('h2', null, t('settings')));
    if (MB.delight) sheet.appendChild(h('button', {
      class: 'btn sm', type: 'button', onclick: function () { closeSheet(); MB.delight.openFeedback(); }
    }, MB.T('Send Feedback', 'सुझाव भेजें')));
    var langSeg = h('div', { class: 'seg wrap' });
    MB.LANGS.forEach(function (l) { langSeg.appendChild(chip(l.name, MB.lang === l.id, function () { closeSheet(false); setLang(l.id); })); });
    sheet.appendChild(h('div', { class: 'sec' }, h('h3', null, t('set.lang')), langSeg, h('p', { class: 'muted small' }, t('set.langNote'))));
    /* Calm Evening Dark Mode (Brilliant.org style) */
    var thMode = getTheme(), thSeg = h('div', { class: 'seg' });
    [['light', MB.lang === 'hi' ? '☀️ दिन' : '☀️ Light'], ['dark', MB.lang === 'hi' ? '🌙 रात (Dark)' : '🌙 Dark'], ['auto', MB.lang === 'hi' ? 'ऑटो' : 'Auto']].forEach(function (x) {
      thSeg.appendChild(chip(x[1], thMode === x[0], function () { setTheme(x[0]); closeSheet(false); openSettings(); }));
    });
    sheet.appendChild(h('div', { class: 'sec' }, h('h3', null, MB.lang === 'hi' ? 'दिखावट (थीम)' : 'Appearance'), thSeg));
    if (MB.voice) sheet.appendChild(MB.voice.settings());
    var nameIn = h('input', { type: 'text', value: state.name || '', maxlength: 20, style: 'font:inherit;padding:10px;border:2px solid var(--line);border-radius:12px;width:100%', 'aria-label': t('set.name'),
      oninput: function () { state.name = nameIn.value.replace(/[<>&]/g, '').trim(); save(); } });
    sheet.appendChild(h('div', { class: 'sec' }, h('h3', null, t('set.name')), nameIn));
    if (state.role === 'teacher') {
      // which NCERT edition the links follow is a teacher's choice, not a child's
      var edSeg = h('div', { class: 'seg', style: 'flex-direction:column' });
      var drawEd = function () {
        edSeg.innerHTML = '';
        Object.keys(G.data.editions).forEach(function (ed) { edSeg.appendChild(chip(L(G.data.editions[ed].label), state.edition === ed, function () { state.edition = ed; save(); drawEd(); })); });
      };
      drawEd();
      sheet.appendChild(h('details', { class: 'sec' }, h('summary', null, t('set.advanced')), h('h3', null, t('set.edition')), edSeg, h('p', { class: 'muted small' }, t('set.editionNote'))));
    }
    // stage + class selector covering all 4 stages (Primary 1-5, Middle 6-8, Secondary 9-10, Higher Secondary 11-12)
    var clsSec = h('div', { class: 'sec' }, h('h3', null, t('onb.stage')));
    if (MB.stages && MB.stages.list) {
      MB.stages.list.forEach(function (sg) {
        var row = h('div', { class: 'clsrow wrap', style: 'margin:4px 0 8px' });
        sg.classes.forEach(function (n) {
          row.appendChild(chip(String(n), state.cls === n, function () { state.cls = n; save(); closeSheet(false); renderChrome(); go('home'); }));
        });
        clsSec.appendChild(h('div', { class: 'muted small', style: 'font-weight:800;margin-top:6px' }, sg.e + ' ' + L(sg.name) + ' (' + L(sg.range) + ')'));
        clsSec.appendChild(row);
      });
    } else {
      var clsSeg = h('div', { class: 'clsrow wrap' });
      for (var ci = 1; ci <= 12; ci++) (function (n) { clsSeg.appendChild(chip(String(n), state.cls === n, function () { state.cls = n; save(); closeSheet(false); renderChrome(); go('home'); })); })(ci);
      clsSec.appendChild(clsSeg);
    }
    sheet.appendChild(clsSec);
    sheet.appendChild(h('div', { class: 'sec' }, h('h3', null, t('set.data')), h('p', { class: 'muted small' }, t('set.dataNote'))));   // the delete / start-again buttons are in the 👪 grown-ups area
    sheet.appendChild(h('div', { class: 'set-legal' },
      h('a', { href: '#/about', onclick: function () { closeSheet(false); } }, MB.lang === 'hi' ? 'हमारे बारे में' : 'About Pillalu'),
      h('span', { 'aria-hidden': 'true' }, '·'),
      h('a', { href: '#/privacy', onclick: function () { closeSheet(false); } }, MB.lang === 'hi' ? 'गोपनीयता नीति' : 'Privacy Policy'),
      h('span', { 'aria-hidden': 'true' }, '·'),
      h('a', { href: '#/disclaimer', onclick: function () { closeSheet(false); } }, MB.lang === 'hi' ? 'अस्वीकरण' : 'Disclaimer')));
    mountSheet(bg, sheet);
  }

  /* ================= boot ================= */
  /* #/settings must open the gear sheet (not dump the child on Home with a lying URL). */
  VIEWS.settings = function (el) {
    try { VIEWS.home(el, []); } catch (e) { el.appendChild(h('p', { class: 'muted center' }, '…')); }
    setTimeout(function () { openSettings(); }, 0);
  };

  /* Small internal API so roles.js (welcome, sign-up, parent and teacher areas) can reuse the same helpers. */
  function sheetWith(label, kids) {
    prepareSheet();
    var bg = h('div', { class: 'sheetbg', onclick: function (e) { if (e.target === bg) closeSheet(); } });
    var sheet = h('div', { class: 'sheet', role: 'dialog', 'aria-label': label });
    bg.appendChild(sheet);
    sheet.appendChild(h('button', { class: 'iconbtn x', type: 'button', 'aria-label': t('close'), onclick: closeSheet }, '✕'));
    kids.forEach(function (k) { if (k) sheet.appendChild(k); });
    mountSheet(bg, sheet);
    return sheet;
  }
  MB.app = {
    VIEWS: VIEWS, TABS: TABS, HOME: HOME, D: D,
    st: function () { return state; }, G: function () { return G; },
    save: save, go: go, route: route, setLang: setLang, renderChrome: renderChrome,
    lvl: lvl, nm: nm, sh: sh, hasLesson: hasLesson, hasProbe: hasProbe, isPlanned: isPlanned, liveIds: liveIds,
    starIcon: starIcon, lessonList: lessonList, icon: icon, chip: chip, clsText: clsText, refs: refs, esc: esc, sheetWith: sheetWith, closeSheet: closeSheet,
    startDiag: startDiag, dayKey: dayKey, addMinutes: addMinutes, shareText: shareText, copyText: copyText, demoState: demoState, freshState: freshState, who: who,
    buildReport: buildReport, msgHTML: msgHTML, syncChapterConcepts: syncChapterConcepts, scheduleReview: scheduleReview, exportCode: exportCode, importCode: importCode, setTheme: setTheme,
    resetState: function (s2) { state = s2; save(); }, eraseAll: eraseAll, ensure: ensure,
    warmList: warmList, warmed: warmed,
    prof: function () { return prof; }, saveProf: saveProfiles, switchTo: switchTo, addChild: addChild, removeChild: removeChild, picked: picked, dataBox: dataBox
  };

  /* ================= THEME (Calm Evening Dark Mode) ================= */
  function getTheme() { try { return localStorage.getItem('mb.theme') || 'light'; } catch (e) { return 'light'; } }
  function applyTheme(mode) {
    var dark = mode === 'dark' || (mode === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }
  function setTheme(mode) {
    try { localStorage.setItem('mb.theme', mode); } catch (e) {}
    applyTheme(mode);
    if (MB.track) MB.track('theme_toggle', { theme: mode });
  }
  applyTheme(getTheme());

  function boot() {
    main = document.getElementById('app'); tabsEl = document.getElementById('tabs');
    if (MB.defs) MB.defs();
    D.lessons = {};   // fetched on demand (needsFor), so a cold visit stays small
    Promise.all([getJSON('data/graph.json'), getJSON('data/probes.json'), getJSON('data/ui.json'), getJSON('data/ncert.json')]).then(function (r) {
      D.probes = r[1]; MB.ui = r[2]; D.ncert = r[3];
      G = new window.MBGraph.Graph(r[0]); D.graphData = r[0];
    }).then(function () {
      prof = loadProfiles(); KEY = keyOf(prof.active);
      state = loadState();
      syncProfile();
      MB.lang = state.lang || 'en'; document.documentElement.lang = MB.lang;
      renderChrome();
      window.addEventListener('hashchange', route);
      window.addEventListener('popstate', route);
      // Clean SPA internal links (/maths, /maths/class7, /science/class1, /about, etc.)
      document.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.target && e.target.closest && e.target.closest('a[href]');
        if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
        var href = a.getAttribute('href') || '';
        if (href.charAt(0) === '/' && href.indexOf('//') !== 0 && href.indexOf('/admin') !== 0) {
          e.preventDefault();
          if (/^https?:$/.test(location.protocol) && window.history && history.pushState) {
            if (location.pathname !== href || location.hash) history.pushState(null, '', href);
            route();
          } else {
            location.hash = '#' + href;
          }
        }
      });
      // NCERT PDF or Exam Prep Karo with no internet: say so instead of a browser error page
      document.addEventListener('click', function (e) {
        var a = e.target && e.target.closest && e.target.closest('a[href*="ncert.nic.in"], a[href*="examprepkaro.education.gov.in"]');
        if (!a) return;
        if (navigator.onLine === false) { e.preventDefault(); toast('pdf.off'); }
        else if (MB.count) MB.count(a.href.indexOf('examprepkaro') >= 0 ? 'examprep' : 'pdf', { c: state.cls });
      });
      // another tab deleted the saved data (B-019): this tab must not write its old copy back
      window.addEventListener('storage', function (e) { if (e.storageArea === window.localStorage && (e.key === null || e.key === KEY) && e.newValue === null) erasedElsewhere(); });
      if (MB.visitPing) MB.visitPing(state.cls, MB.lang);   // one id-free 'here today' ping per phone per day (js/core.js)
      if (prof.list.length > 1 && !picked()) location.hash = '#/who';   // shared phone: ask who is learning, once per visit
      route();
      /* Lazy-load the dedicated Desktop Studio UI ONLY on laptops/computers (>= 1024px); zero bytes on phones */
      (function () {
        var deskLoaded = false;
        function maybeDesk() {
          if (deskLoaded || !(window.matchMedia && window.matchMedia('(min-width: 1024px)').matches)) return;
          deskLoaded = true;
          var lnk = document.createElement('link'); lnk.rel = 'stylesheet'; lnk.href = 'css/desktop.css';
          document.head.appendChild(lnk);
          loadScript('js/desktop.js').catch(function () {});
        }
        maybeDesk();
        if (window.matchMedia) {
          var mq = window.matchMedia('(min-width: 1024px)');
          if (mq.addEventListener) mq.addEventListener('change', maybeDesk);
        }
      })();
      if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(function () {});
    }).catch(function (err) {
      if (G && state) { showProblem(err); return; }   // data loaded fine: this is a bug or damaged saved data, not a missing web server
      main.innerHTML = '<div class="card"><h2>Could not load</h2><p>Pillalu needs to be opened from a web server (not by double-clicking the file). Run <code>sh serve.sh</code> in the project folder and open the address it prints.</p><p class="muted small">' + esc(err.message) + '</p></div>';
    });
  }
  document.addEventListener('DOMContentLoaded', boot);
})();
