/* MathBridge shell: the parts every stage shares (28 Nov 2026 design: Duolingo flow + ThinkCraft look, kind to children).
   - Home: the "today" card (daily ring, gentle streak, 3 missions), "Your foundations", the winding path and the locked next class.
   - Games and quizzes: the answer dock, and "choose, then Check" from Class 3 (a stray tap is not an answer).
   The Practice, Family, Me and challenge screens are in js/tabs.js, loaded when opened.
   No ranks, no energy/hearts, no ads or trackers. Everything stays on this device until parent accounts arrive. */
(function () {
  'use strict';
  var MB = window.MB, A = MB.app, h = MB.h, L = MB.L, V = A.VIEWS;
  function T(en, hi) { return { en: en, hi: hi }; }
  function t(o, vars) { var s = L(o); if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; }); return s; }
  function st() { return A.st(); }
  function R(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R(i + 1), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function sfx(k, x) { var S = MB.junior && MB.junior.sfx; if (S && S[k]) S[k](x); }
  function speak(s, d) { if (MB.voice) MB.voice.say(s, d); }

  var W = {
    pickOne: T('Pick an answer first.', 'पहले एक उत्तर चुनो।'), check: T('Check', 'जाँचो'), startHere: T('Start', 'शुरू'), goOn: T('Next', 'अगला'), done: T('done', 'पूरा'), chalNode: T('Class {n} challenge', 'कक्षा {n} की चुनौती'),
    ring: T('{a} of {b} min today', 'आज {b} में से {a} मिनट'),
    streak: T('🔥 {n} days this week', '🔥 इस हफ़्ते {n} दिन'),
    streak1: T('🔥 1 day this week', '🔥 इस हफ़्ते 1 दिन'),
    streak0: T('Learn today to start your week', 'आज सीखो और हफ़्ता शुरू करो'),
    missions: T('Today’s missions', 'आज के मिशन'),
    mLesson: T('Finish 1 chapter or game', '1 अध्याय या खेल पूरा करो'),
    mBridge: T('Fix 1 bridge', '1 पुल मज़बूत करो'),
    mMinutes: T('Learn for {n} minutes', '{n} मिनट सीखो'),
    allDone: T('All done for today. Super! 🎉', 'आज के सारे मिशन पूरे। शाबाश! 🎉'),
    found: T('🧱 Your foundations', '🧱 तुम्हारी नींव'),
    foundSub: T('Earlier ideas this class is built on. Make them strong first.', 'इस कक्षा के पीछे के पुराने विचार। पहले इन्हें मज़बूत करो।'),
    foundLoad: T('Check my Primary foundations', 'मेरी प्राथमिक नींव जाँचो'),
    locked: T('🔒 Class {n}', '🔒 कक्षा {n}'),
    lockSub: T('Opens when {p}% of Class {c} chapters have 2+ stars ({a} of {b} so far), or pass the Class challenge.', 'कक्षा {c} के {p}% अध्यायों में 2+ तारे होने पर खुलेगी (अभी {b} में से {a}), या कक्षा चुनौती पास करो।'),
    unlocked: T('🔓 Class {n} is open!', '🔓 कक्षा {n} खुल गई!'),
    unlockedSub: T('Peek at the next class any time from Me → Change class.', 'अगली कक्षा कभी भी देखो: मैं → कक्षा बदलो।'),
    takeChal: T('🏆 Take the Class {n} challenge', '🏆 कक्षा {n} की चुनौती दो')
  };

  /* ---------- topics of any class, from whichever stage code is loaded ---------- */
  function jr() { return MB.junior; }
  function md() { return MB.middle; }
  function topicsOf(c) {
    var out = [];
    if (c <= 5 && jr()) jr().topics.forEach(function (tp) { if (tp.cls === c) out.push(wrap(tp, 'j')); });
    if (c >= 6 && md()) md().topics.forEach(function (tp) { if (tp.cls === c) out.push(wrap(tp, 'm')); });
    return out;
  }
  function find(id) {
    var i, x;
    if (jr()) for (i = 0; i < jr().topics.length; i++) if (jr().topics[i].id === id) return wrap(jr().topics[i], 'j');
    if (md() && (x = md().byId[id])) return wrap(x, 'm');
    return null;
  }
  function wrap(tp, kind) {
    return { id: tp.id, e: tp.e, t: tp.t, cls: tp.cls, ch: tp.ch, needs: tp.needs, kind: kind, raw: tp,
      best: kind === 'j' ? jr().best(tp.id) : md().best(tp.id),
      learn: kind === 'j' ? 'play/' + tp.id : 'mlearn/' + tp.id, quiz: kind === 'j' ? 'play/' + tp.id : 'mplay/' + tp.id };
  }
  /* ---------- progress, minutes, unlocking ---------- */
  function minutes(dayOffset) { var d = new Date(); d.setDate(d.getDate() - (dayOffset || 0)); return (st().minutes || {})[A.dayKey(d)] || 0; }
  function todayKey() { return A.dayKey(new Date()); }
  function goalMin() { var g = st().daily; return g === 5 || g === 10 || g === 15 ? g : 10; }
  function daysThisWeek() { var n = 0; for (var i = 0; i < 7; i++) if (minutes(i) > 0) n++; return n; }
  function progress(c) { var ts = topicsOf(c), done = ts.filter(function (x) { return x.best >= 2; }).length; return { done: done, total: ts.length, pct: ts.length ? done / ts.length : 0 }; }
  function passed(c) { var p = st().passed; return !!(p && p[c]); }
  function isUnlocked(c) { return passed(c - 1) || progress(c - 1).pct >= 0.8; }   // is class c open, judged by class c-1
  function playedToday(ids) {
    var day = todayKey(), recs = [];
    if (st().junior && st().junior.p) recs.push(st().junior.p);
    if (st().middle && st().middle.p) recs.push(st().middle.p);
    return recs.some(function (p) { return Object.keys(p).some(function (id) { return (!ids || ids[id]) && p[id] && p[id].at && A.dayKey(new Date(p[id].at)) === day; }); });
  }
  function weakMap() { var w = st().weak; return w && typeof w === 'object' && !Array.isArray(w) ? w : (st().weak = {}); }

  /* foundations: earlier-class ideas this class is built on, plus anything the starting-point check flagged */
  function foundations(c) {
    // only what matters now: flagged by the starting-point check, behind a chapter the child found hard (1 star),
    // or behind the next chapter. A brand-new child is not shown a wall of "weak" ideas.
    var seen = {}, out = [], w = weakMap(), ts = topicsOf(c);
    function add(x) { if (x && x.cls < c && x.best < 2 && !seen[x.id]) { seen[x.id] = 1; out.push(x); } }
    Object.keys(w).forEach(function (id) { add(find(id)); });
    ts.forEach(function (tp) { if (tp.best === 1 && tp.needs) add(find(tp.needs)); });
    var nx = ts.filter(function (x) { return x.best < 2; })[0];
    if (nx && nx.needs) add(find(nx.needs));
    return out.slice(0, 4);
  }
  function stars(n) { var b = h('span', { class: 'jstars', 'aria-label': n + ' / 3' }); for (var i = 0; i < 3; i++) b.appendChild(h('span', { class: i < n ? 'on' : '', 'aria-hidden': 'true' }, '★')); return b; }

  /* ---------- Home pieces (called by junior.js playHome and middle.js middleHome) ---------- */
  function todayCard(el) {
    var goal = goalMin(), m = minutes(0), pct = Math.min(1, m / goal), days = daysThisWeek();
    var c = st().cls, f = foundations(c), nextUp = topicsOf(c).filter(function (x) { return !x.best; })[0] || topicsOf(c).filter(function (x) { return x.best < 3; })[0];
    var ring = h('div', { class: 'tring', role: 'img', 'aria-label': t(W.ring, { a: m, b: goal }) },
      MB.s('svg', { viewBox: '0 0 36 36', 'aria-hidden': 'true' },
        MB.s('circle', { cx: 18, cy: 18, r: 15.5, fill: 'none', stroke: '#E9E2D0', 'stroke-width': 4 }),
        !pct ? null : MB.s('circle', { cx: 18, cy: 18, r: 15.5, fill: 'none', stroke: 'var(--sun,#FFB020)', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-dasharray': (pct * 97.4).toFixed(1) + ' 97.4', transform: 'rotate(-90 18 18)' })),
      h('b', null, String(m)), h('small', null, '/' + goal + 'm'));
    var ms = [
      [t(W.mLesson), playedToday(null), nextUp ? nextUp.learn : 'practice'],
      [t(W.mBridge), f.length ? playedToday(f.reduce(function (o, x) { o[x.id] = 1; return o; }, {})) : null, f.length ? f[0].learn : ''],
      [t(W.mMinutes, { n: goal }), m >= goal, 'practice']
    ]
    .map(function (x, i) { return x.concat(['📗', '🧱', '⏱️'][i]); }).filter(function (x) { return x[1] !== null; });
    var list = h('ul', { class: 'tmissions' });
    ms.forEach(function (x) { list.appendChild(h('li', { class: x[1] ? 'done' : '' }, h('a', { href: '#/' + x[2] }, h('span', { class: 'tick', 'aria-hidden': 'true' }, x[1] ? '✓' : x[3]), h('span', { class: 'grow' }, x[0]), x[1] ? null : h('span', { class: 'go', 'aria-hidden': 'true' }, '›')))); });
    var all = ms.every(function (x) { return x[1]; });
    el.appendChild(h('div', { class: 'card today' },
      h('div', { class: 'today-top' }, h('div', { class: 'grow' }, h('b', null, t(W.missions)), h('span', { class: 'muted small' }, days === 1 ? t(W.streak1) : days ? t(W.streak, { n: days }) : t(W.streak0))), ring),
      all ? h('p', { class: 'tall' }, t(W.allDone)) : list));
  }
  function foundationsBlock(el, c, open) {
    var f = foundations(c);
    if (!f.length) {
      if (c === 6 && !jr()) {   // Class 6 builds on Primary ideas; that code is only fetched when asked
        el.appendChild(h('button', { class: 'btn block tfoundbtn', type: 'button', onclick: function (e) { e.target.disabled = true; A.ensure(['js/junior.js']).then(function () { A.route(); }); } }, '🧱 ' + t(W.foundLoad)));
      }
      return;
    }
    var box = h('div', { class: 'card tfound' }, h('h2', null, t(W.found)), h('p', { class: 'muted small' }, t(W.foundSub)));
    var row = h('div', { class: 'tfrow' });
    f.forEach(function (x) {
      row.appendChild(h('a', { class: 'tfnode', href: '#/' + x.learn }, h('span', { class: 'e', 'aria-hidden': 'true' }, x.e), h('span', { class: 't' }, L(x.t)), h('span', { class: 'muted small' }, A.clsText(x.cls)), stars(x.best)));
    });
    box.appendChild(row);
    el.appendChild(box);
  }
  function nextClassBlock(el, c) {
    if (c >= 12) return;
    var n = c + 1, p = progress(c), open = isUnlocked(n);
    var bar = h('div', { class: 'tbar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(Math.min(1, p.pct / 0.8) * 100) }, h('i', { style: 'width:' + Math.round(Math.min(1, p.pct / 0.8) * 100) + '%' }));
    var box = h('div', { class: 'card tnext' + (open ? ' open' : '') },
      h('h2', null, open ? t(W.unlocked, { n: n }) : t(W.locked, { n: n })),
      h('p', { class: 'muted small' }, open ? t(W.unlockedSub) : t(W.lockSub, { p: 80, c: c, a: p.done, b: p.total })));
    if (!open) box.appendChild(bar);
    if (!open && p.total) box.appendChild(h('a', { class: 'btn pri block', href: '#/challenge/' + c }, t(W.takeChal, { n: c })));
    el.appendChild(box);
  }

  /* ---------- the winding path (Home): one round 3D stepping stone per chapter/game + milestone chests ----------
     items: [{ id, e, t, best, n (chapter number, optional) }]; nextId glows with a bouncing START bubble; open(item) on tap */
  var XS = [16, 36, 64, 84, 64, 36];
  function path(el, items, nextId, open, from, trophy) {
    var box = h('div', { class: 'ppath' }), k0 = from || 0;
    var rows = [];
    items.forEach(function (it, idx) {
      rows.push({ kind: 'node', it: it });
      if ((idx + 1) % 4 === 0 && idx < items.length - 1 && st().cls <= 8) {
        var unlocked = items.slice(idx - 3, idx + 1).every(function (x) { return x.best >= 1; });
        rows.push({ kind: 'chest', unlocked: unlocked, n: (idx + 1) / 4 });
      }
    });
    if (trophy) rows.push({ kind: 'trophy', cls: trophy });
    var all = rows.length;
    function link(i, lit) {
      if (i >= all - 1) return null;
      var a = XS[(k0 + i) % 6], b = XS[(k0 + i + 1) % 6];
      return MB.s('svg', { class: 'plink' + (lit ? ' lit' : ''), viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, MB.s('path', { d: 'M' + a + ' 0 C' + a + ' 60 ' + b + ' 40 ' + b + ' 100' }));
    }
    function row(i, tag, attrs, cls, emo, kids, lit, badge) {
      var x = XS[(k0 + i) % 6];
      attrs.class = 'pnode' + (x > 50 ? ' rt' : '') + cls; attrs.style = '--x:' + (x > 50 ? 100 - x : x) + '%';
      var bub = h('span', { class: 'pbub', 'aria-hidden': 'true' }, emo);
      if (badge) bub.appendChild(badge);
      box.appendChild(h('div', { class: 'prow' }, link(i, lit), h(tag, attrs, bub, h.apply(null, ['span', { class: 'plab' }].concat(kids)))));
    }
    rows.forEach(function (r, i) {
      if (r.kind === 'node') {
        var it = r.it, now = it.id === nextId;
        var tip = now ? h('span', { class: 'pstart-tip' }, t(it.best ? W.goOn : W.startHere)) : null;
        row(i, 'button', { type: 'button', onclick: function () { sfx('tap'); open(it); } },
          (now ? ' now' : '') + (it.best >= 2 ? ' done' : it.best ? ' part' : ''), it.e,
          [now ? h('span', { class: 'pgo' }, t(it.best ? W.goOn : W.startHere)) : null, h('span', { class: 't' }, (it.n ? it.n + '. ' : '') + L(it.t)), stars(it.best)],
          it.best >= 2, tip);
      } else if (r.kind === 'chest') {
        row(i, 'div', { class: 'pchest-row' }, ' pchest' + (r.unlocked ? ' done' : ''), r.unlocked ? '🎉' : '🎁',
          [h('span', { class: 't muted small' }, r.unlocked ? (MB.lang === 'hi' ? 'पड़ाव पूरा! ⭐' : 'Checkpoint reached! ⭐') : (MB.lang === 'hi' ? 'पड़ाव ' + r.n : 'Milestone ' + r.n))],
          r.unlocked);
      } else {
        row(i, 'a', { href: '#/challenge/' + r.cls }, ' ptro' + (passed(r.cls) ? ' done' : ''), '🏆', [h('span', { class: 't' }, t(W.chalNode, { n: r.cls }) + (passed(r.cls) ? ' ✓' : ''))]);
      }
    });
    el.appendChild(box);
  }

  /* ---------- answering: the dock at the bottom (feedback + button), and "choose, then Check" from Class 3 ---------- */
  function dock(feed, wrap) { return h('div', { class: 'jdock' }, feed, wrap); }
  function checker(wrap, judge, feed) {   // returns { tap, done }: Classes 1-2 answer with one tap, older children confirm with Check
    if (!(st().cls >= 3)) return { tap: judge, done: function () {} };
    var cur = null, val;
    var c = h('button', { class: 'btn pri block jcheck', type: 'button', onclick: function () {
      if (!cur) { feed.className = 'jfeed try'; feed.textContent = t(W.pickOne); sfx('hint'); return; }
      var b = cur; choose(null); judge(b, val);
    } }, t(W.check));
    function choose(b) {
      if (cur) { cur.classList.remove('sel'); cur.setAttribute('aria-pressed', 'false'); }
      cur = b;
      if (b) { b.classList.add('sel'); b.setAttribute('aria-pressed', 'true'); }
    }
    wrap.appendChild(c);
    return { tap: function (b, v) { val = v; choose(b); sfx('tap'); feed.className = 'jfeed'; feed.textContent = ''; }, done: function () { if (c.parentNode) c.parentNode.removeChild(c); } };
  }

  /* Spaced-review queue: topics whose due date has arrived (3d -> 7d -> 30d), or 1-star topics played over a day ago */
  function dueReviews(c) {
    var now = Date.now(), out = [], s = st();
    var pMap = c <= 5 ? (s.junior && s.junior.p) : (s.middle && s.middle.p);
    if (!pMap) return out;
    topicsOf(c).forEach(function (tp) {
      var rec = pMap[tp.id];
      if (!rec || !rec.n) return;
      var dueMs = rec.due ? new Date(rec.due).getTime() : (rec.at ? new Date(rec.at).getTime() + (rec.b >= 2 ? 3 : 1) * 864e5 : 0);
      if (dueMs && dueMs <= now) out.push(tp);
    });
    return out;
  }

  /* ---------- 1-Tap Rough-Work Scratchpad (Khan Academy style, 100% offline canvas) ---------- */
  var padWrap = null, padCanvas = null, padCtx = null, padStrokes = [], padColor = '#4F46E5', padGrid = false;
  function clearScratch() {
    padStrokes = [];
    if (padCtx && padCanvas) padCtx.clearRect(0, 0, padCanvas.width, padCanvas.height);
    if (padWrap) padWrap.hidden = true;
  }
  function redrawPad() {
    if (!padCtx || !padCanvas) return;
    padCtx.clearRect(0, 0, padCanvas.width, padCanvas.height);
    padCtx.lineCap = 'round'; padCtx.lineJoin = 'round';
    padStrokes.forEach(function (st) {
      if (!st.pts.length) return;
      padCtx.strokeStyle = st.col; padCtx.lineWidth = 3;
      padCtx.beginPath();
      padCtx.moveTo(st.pts[0][0], st.pts[0][1]);
      for (var i = 1; i < st.pts.length; i++) padCtx.lineTo(st.pts[i][0], st.pts[i][1]);
      padCtx.stroke();
    });
  }
  function openScratch() {
    if (!padWrap) {
      padCanvas = h('canvas', { class: 'pad-canvas' });
      var hi = MB.lang === 'hi';
      var col1 = h('button', { class: 'pad-dot on', type: 'button', style: 'background:#4F46E5', 'aria-label': 'Blue ink', onclick: function () { padColor = '#4F46E5'; col1.classList.add('on'); col2.classList.remove('on'); } });
      var col2 = h('button', { class: 'pad-dot', type: 'button', style: 'background:#E11D48', 'aria-label': 'Red ink', onclick: function () { padColor = '#E11D48'; col2.classList.add('on'); col1.classList.remove('on'); } });
      var gridBtn = h('button', { class: 'pad-btn', type: 'button', 'aria-label': 'Grid', onclick: function () { padGrid = !padGrid; padWrap.classList.toggle('grid', padGrid); gridBtn.classList.toggle('on', padGrid); } }, '#');
      var undoBtn = h('button', { class: 'pad-btn', type: 'button', 'aria-label': 'Undo', onclick: function () { padStrokes.pop(); redrawPad(); } }, '↩');
      var clrBtn = h('button', { class: 'pad-btn', type: 'button', 'aria-label': 'Clear', onclick: function () { padStrokes = []; redrawPad(); } }, '🗑️');
      var closeBtn = h('button', { class: 'pad-btn pad-done', type: 'button', onclick: function () { padWrap.hidden = true; } }, hi ? '✓ बंद' : '✓ Done');
      var bar = h('div', { class: 'pad-bar' }, h('span', { class: 'pad-lbl' }, hi ? '✏️ रफ़ काम' : '✏️ Scratchpad'), col1, col2, gridBtn, undoBtn, clrBtn, closeBtn);
      padWrap = h('div', { class: 'pad-overlay', hidden: 'hidden' }, bar, padCanvas);
      document.body.appendChild(padWrap);

      var drawing = false, cur = null;
      function pt(e) {
        var r = padCanvas.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
      }
      padCanvas.addEventListener('pointerdown', function (e) {
        e.preventDefault(); drawing = true;
        try { padCanvas.setPointerCapture(e.pointerId); } catch (x) {}
        cur = { col: padColor, pts: [pt(e)] };
        padStrokes.push(cur);
      });
      padCanvas.addEventListener('pointermove', function (e) {
        if (!drawing || !cur) return;
        e.preventDefault();
        var p = pt(e); cur.pts.push(p);
        var prev = cur.pts[cur.pts.length - 2];
        padCtx.strokeStyle = cur.col; padCtx.lineWidth = 3; padCtx.lineCap = 'round';
        padCtx.beginPath(); padCtx.moveTo(prev[0], prev[1]); padCtx.lineTo(p[0], p[1]); padCtx.stroke();
      });
      function endDraw() { drawing = false; cur = null; }
      padCanvas.addEventListener('pointerup', endDraw);
      padCanvas.addEventListener('pointercancel', endDraw);
    }
    var show = padWrap.hidden;
    padWrap.hidden = !show;
    if (show) {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = padCanvas.getBoundingClientRect();
      if (padCanvas.width !== Math.round(r.width * dpr) || padCanvas.height !== Math.round(r.height * dpr)) {
        padCanvas.width = Math.max(1, Math.round(r.width * dpr));
        padCanvas.height = Math.max(1, Math.round(r.height * dpr));
        padCtx = padCanvas.getContext('2d');
        padCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      redrawPad();
    }
  }
  function scratchBtn() {
    return h('button', { class: 'iconbtn pad-trig', type: 'button', title: MB.lang === 'hi' ? 'रफ़ काम' : 'Scratchpad', 'aria-label': MB.lang === 'hi' ? 'रफ़ काम' : 'Scratchpad', onclick: openScratch }, '✏️');
  }

  /* ---------- Olympiad bites: a short puzzle, trick or fact for each NCERT chapter (data/bites.json, keyed by the NCERT pdf code).
     Fetched only when a chapter summary or end screen shows one; the answer stays hidden until tapped. ---------- */
  var BITES = null, bitesP = null;
  function bite(pdf, which) {
    var box = h('div', { class: 'card bite', hidden: 'hidden' });
    if (!pdf) return box;
    if (!bitesP) bitesP = fetch('data/bites.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) { BITES = d; return d; }, function () { bitesP = null; return {}; });
    bitesP.then(function (d) {
      var list = d && d[pdf]; if (!list || !list.length) return;
      var b = list[Math.min(which || 0, list.length - 1)], hi = MB.lang === 'hi';
      var kind = { puzzle: ['🧩', 'Olympiad puzzle', 'ओलंपियाड पहेली'], trick: ['⚡', 'Quick trick', 'झटपट तरीका'], fact: ['🌟', 'Did you know?', 'क्या तुम जानते हो?'] }[b.k] || ['🧠', 'Olympiad bite', 'ओलंपियाड झलक'];
      box.appendChild(h('div', { class: 'bite-tag' }, kind[0] + ' ' + (hi ? kind[2] : kind[1])));
      box.appendChild(MB.hx('p', { class: 'bite-q' }, L(b.q)));
      if (b.a) {
        var ans = MB.hx('p', { class: 'bite-a', hidden: 'hidden' }, L(b.a));
        var btn = h('button', { class: 'btn sm', type: 'button', 'aria-expanded': 'false', onclick: function () {
          ans.hidden = !ans.hidden; btn.setAttribute('aria-expanded', ans.hidden ? 'false' : 'true');
          btn.textContent = ans.hidden ? (hi ? '💡 उत्तर देखो' : '💡 Show answer') : (hi ? 'उत्तर छिपाओ' : 'Hide answer');
          if (!ans.hidden) { sfx('pop'); if (MB.count) MB.count('bite', { c: st().cls }); }
        } }, hi ? '💡 उत्तर देखो' : '💡 Show answer');
        box.appendChild(btn); box.appendChild(ans);
      }
      box.hidden = false;
    });
    return box;
  }

  /* ---------- Starting-point check card on Home (for Classes 2-10 who skipped or haven't taken it yet) ---------- */
  function startCheckCard(el, c) {
    var s = st();
    if (!(c >= 2 && c <= 10)) return;
    var prev = c - 1;
    if (s.startChecked && s.startChecked[prev]) return;
    if (s.startSkipped && s.startSkipped[prev]) return;
    var hi = MB.lang === 'hi';
    var card = h('div', { class: 'card start-check-card' },
      h('div', { class: 'sc-top' },
        h('span', { class: 'pico c2', 'aria-hidden': 'true' }, '🧭'),
        h('div', { class: 'grow' },
          h('b', null, hi ? 'अपनी शुरुआत जाँचो (8 छोटे सवाल)' : 'Check your starting point (8 quick questions)'),
          h('p', { class: 'muted small', style: 'margin:2px 0 0' }, hi
            ? A.clsText(prev) + ' से 8 छोटे सवाल — पहले क्या मज़बूत करना है, बिना अंकों के जानो।'
            : '8 quick questions from ' + A.clsText(prev) + ' to spot any gaps to fix first — no marks.'))),
      h('div', { class: 'row', style: 'margin-top:10px' },
        h('a', { class: 'btn pri sm', href: '#/challenge/' + prev + '/start' }, hi ? '🧭 शुरुआत जाँचो ▶' : '🧭 Start 8-question check ▶'),
        h('button', { class: 'btn sm', type: 'button', onclick: function () {
          if (!s.startSkipped || typeof s.startSkipped !== 'object') s.startSkipped = {};
          s.startSkipped[prev] = 1; A.save();
          if (card.parentNode) card.parentNode.removeChild(card);
        } }, hi ? 'अभी नहीं' : 'Not now')));
    el.appendChild(card);
  }

  MB.shell = { bite: bite, path: path, dock: dock, checker: checker, scratchBtn: scratchBtn, clearScratch: clearScratch, parts: { t: t, st: st, R: R, shuffle: shuffle, sfx: sfx, speak: speak, stars: stars, jr: jr, md: md, weakMap: weakMap, foundations: foundations, passed: passed, progress: progress, minutes: minutes, daysThisWeek: daysThisWeek },
     today: todayCard, foundations: foundationsBlock, nextClass: nextClassBlock, startCheck: startCheckCard, topicsOf: topicsOf, find: find, isUnlocked: isUnlocked, dueReviews: dueReviews, words: W };
})();
