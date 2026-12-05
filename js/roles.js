/* MathBridge roles: welcome gate, local demo accounts, student textbook, parent area, teacher area.
   Loaded after app.js; uses the small API app.js exposes as MB.app. No backend: accounts live on this phone only. */
(function () {
  'use strict';
  var MB = window.MB, A = MB.app, h = MB.h, t = MB.t, L = MB.L, V = A.VIEWS;
  function st() { return A.st(); }
  function G() { return A.G(); }
  function NC() { return A.D.ncert; }

  /* ================= local demo accounts (prototype only) ================= */
  var ACC = 'mathbridge.accounts.v1';
  function loadAcc() { try { var o = JSON.parse(localStorage.getItem(ACC)); if (o && o.list) return o; } catch (e) {} return { list: [], current: null }; }
  function saveAcc(o) { try { localStorage.setItem(ACC, JSON.stringify(o)); } catch (e) {} }
  /* A 4-digit PIN is a convenience gate between family members, not a security boundary. */
  function hashPin(pin, salt) {
    var s = 'mb1|' + salt + '|' + pin;
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) {
        return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
      });
    }
    var n = 7; for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) | 0;
    return Promise.resolve('x' + n);
  }
  function uid() { return 'a' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
  function clean(str, max) { return String(str || '').replace(/[<>&"]/g, '').trim().slice(0, max || 30); }

  function setRole(r) {
    st().role = r; A.save(); A.renderChrome(); A.go(A.HOME[r]);
  }
  var EMO = { student: '🎒', parent: '👪', teacher: '🏫' };

  function clsChips(cur, fn, max) {
    var w = h('div', { class: 'clsrow wrap', role: 'group', 'aria-label': t('book.pick') });
    for (var i = 1; i <= (max || 10); i++) (function (n) { w.appendChild(A.chip(String(n), cur === n, function () { fn(n); })); })(i);
    return w;
  }
  function field(label, input, note) {
    return h('label', { class: 'field' }, h('span', { class: 'lbl' }, label), input, note ? h('span', { class: 'muted small' }, note) : null);
  }

  /* ================= WELCOME ================= */

  function sampleSheet() {
    var box = h('div', { class: 'list' });
    ['student', 'parent', 'teacher'].forEach(function (r) {
      box.appendChild(h('button', { class: 'item', type: 'button', onclick: function () {
        var d = A.demoState(); d.role = r; d.lang = MB.lang; A.resetState(d); A.closeSheet(); A.renderChrome(); A.go(A.HOME[r]);
      } }, h('span', { class: 'emo' }, EMO[r]), h('div', { class: 'grow' }, h('div', { class: 't' }, t('role.' + r)))));
    });
    A.sheetWith(t('onb.sample'), [h('h2', null, t('onb.sample')), h('p', { class: 'muted small' }, t('onb.sampleNote')), box]);
  }

  /* ================= SIGN UP / LOG IN / ACCOUNT (local demo) ================= */
  function soonButtons() {
    return h('div', { class: 'soon' },
      h('button', { class: 'btn block', type: 'button', disabled: true, 'aria-disabled': 'true' }, 'G  ' + t('signup.google')),
      h('button', { class: 'btn block', type: 'button', disabled: true, 'aria-disabled': 'true' }, '✉  ' + t('signup.email')),
      h('p', { class: 'muted small' }, t('signup.demoNote')));
  }


  /* Put a parent's child profile (name, class) onto the working state. A demo state is replaced, real progress is kept. */
  function applyAccount(a, isNew) {
    var s = st();
    if (a.role === 'parent') {
      if (isNew && s.demo) { var f = A.freshState(); f.lang = MB.lang; A.resetState(f); s = st(); }
      if (isNew || !s.name) { s.name = a.child || s.name; }
      if (a.cls) s.cls = a.cls;
    }
    setRole(a.role);
  }



  /* ================= STUDENT: first-run setup + textbook ================= */
  var oldHome = V.home;
  V.home = function (el, args) {
    var s = st();
    if (!s.cls) {   // first visit (Duolingo-style, no sign-up): stage -> class -> goal -> daily minutes -> start or starting-point check
      var step = 0, pickStage = null, pick = null, goal = null, daily = null, NSTEP = 5;
      var picoCls = ['c4', 'c1', 'c5', 'c2'];
      var wrap = h('div', { class: 'onb-wrap' });
      el.appendChild(wrap);
      function TT(en, hi) { return MB.lang === 'hi' ? hi : en; }
      var GOALS = [['catch', '🧱', TT('Catch up', 'पीछे छूटा पूरा करना'), TT('Fix the ideas I missed', 'जो छूट गया उसे पक्का करना')],
        ['keep', '📗', TT('Keep up with class', 'कक्षा के साथ चलना'), TT('Understand each chapter', 'हर अध्याय समझना')],
        ['ahead', '🚀', TT('Get ahead', 'आगे बढ़ना'), TT('Learn the next things early', 'अगली चीज़ें पहले सीखना')],
        ['exam', '📝', TT('Prepare for an exam', 'परीक्षा की तैयारी'), TT('Practise and revise', 'अभ्यास और दोहराना')]];
      var DAILY = [[5, TT('5 min a day', 'रोज़ 5 मिनट'), TT('Easy', 'आसान')], [10, TT('10 min a day', 'रोज़ 10 मिनट'), TT('Regular', 'नियमित')], [15, TT('15 min a day', 'रोज़ 15 मिनट'), TT('Serious', 'गंभीर')]];
      function finish(mode) {
        if (!pick) return;
        s.cls = pick; s.goal = goal || 'keep'; s.daily = daily || 10; A.save(); A.renderChrome();
        if (MB.count) MB.count('start', { c: pick, g: s.goal, m: mode, l: MB.lang });
        if (mode === 'check' && pick > 1) { A.go('challenge/' + (pick - 1) + '/start'); return; }
        var need = pick <= 5 ? ['js/junior.js'] : pick <= 8 ? ['js/middle.js'] : ['js/middle.js', 'js/secondary.js'];
        A.ensure(need).then(function () {
          var ts = MB.shell ? MB.shell.topicsOf(pick) : [];
          if (ts.length) A.go(ts[0].learn); else A.route();   // straight into the first lesson, like Duolingo
        }, function () { A.route(); });
      }
      function crumbs() {
        var sg = pickStage && MB.stages ? MB.stages.get(pickStage) : null;
        var gObj = null;
        GOALS.forEach(function (g) { if (g[0] === goal) gObj = g; });
        var bits = [];
        if (sg) bits.push(sg.e + ' ' + L(sg.name));
        if (pick) bits.push(A.clsText(pick));
        if (gObj) bits.push(gObj[1] + ' ' + gObj[2]);
        if (daily) bits.push('⏱️ ' + daily + 'm');
        if (!bits.length) return null;
        return h('div', { class: 'onb-crumbs', 'aria-live': 'polite' }, bits.join(' · '));
      }
      function choice(cls, emo, title, sub, on, onclick, badgeText) {
        return h('button', { class: 'mstage-card' + (on ? ' on' : '') + (cls ? ' ' + cls : ''), type: 'button', onclick: onclick },
          h('span', { class: 'pico c1', 'aria-hidden': 'true' }, emo),
          h('span', { class: 'grow' },
            badgeText ? h('span', { class: 'onb-rec' }, badgeText) : null,
            h('b', null, title),
            sub ? h('span', { class: 'd' }, sub) : null),
          h('span', { class: 'muted', 'aria-hidden': 'true' }, '›'));
      }
      function draw() {
        wrap.innerHTML = '';
        var dots = h('div', { class: 'onb-dots', 'aria-hidden': 'true' });
        for (var i = 0; i < NSTEP; i++) dots.appendChild(h('i', { class: i < step ? 'done' : i === step ? 'on' : '' }));
        wrap.appendChild(h('div', { class: 'onb-top' },
          step > 0 ? h('button', { class: 'iconbtn', type: 'button', 'aria-label': t('l.back'), onclick: function () { step--; draw(); } }, '‹') : h('span', { style: 'width:44px;flex:none' }),
          dots,
          h('span', { style: 'width:44px;flex:none' })));
        var cr = crumbs(); if (cr) wrap.appendChild(cr);
        var cards = h('div', { class: 'mstage-cards' });
        if (step === 0) {
          wrap.appendChild(h('div', { class: 'onb-head' }, h('h1', null, t('onb.stage')), h('p', null, t('onb.stagePick'))));
          (MB.stages ? MB.stages.list : []).forEach(function (sg, idx) {
            cards.appendChild(h('button', {
              class: 'mstage-card' + (pickStage === sg.id ? ' on' : ''),
              type: 'button',
              onclick: function () { pickStage = sg.id; if (sg.classes.indexOf(pick) < 0) pick = null; step = 1; draw(); }
            },
              h('span', { class: 'pico ' + picoCls[idx % picoCls.length], 'aria-hidden': 'true' }, sg.e),
              h('span', { class: 'grow' }, h('b', null, L(sg.name) + ' · ' + L(sg.range)), h('span', { class: 'd' }, L(sg.desc))),
              !sg.ready ? h('span', { class: 'badge soon' }, t('soon')) : h('span', { class: 'muted', 'aria-hidden': 'true' }, '›')));
          });
          wrap.appendChild(cards);
        } else if (step === 1) {
          var sg0 = MB.stages.get(pickStage);
          wrap.appendChild(h('div', { class: 'onb-head' },
            h('h1', null, t('onb.class')),
            h('p', null, sg0.e + ' ' + L(sg0.name) + ' · ' + L(sg0.desc))));
          var grid = h('div', { class: 'onb-clsgrid', role: 'group', 'aria-label': t('onb.class') });
          sg0.classes.forEach(function (n) {
            grid.appendChild(h('button', { class: 'onb-clsbtn' + (pick === n ? ' on' : ''), type: 'button', onclick: function () { pick = n; step = 2; draw(); } }, A.clsText(n)));
          });
          wrap.appendChild(grid);
        } else if (step === 2) {
          wrap.appendChild(h('div', { class: 'onb-head' }, h('h1', null, TT('What do you want from maths?', 'गणित में तुम क्या चाहते हो?')), h('p', null, TT('We will suggest the right next step.', 'हम सही अगला कदम सुझाएँगे।'))));
          GOALS.forEach(function (g) { cards.appendChild(choice('', g[1], g[2], g[3], goal === g[0], function () { goal = g[0]; step = 3; draw(); })); });
          wrap.appendChild(cards);
        } else if (step === 3) {
          wrap.appendChild(h('div', { class: 'onb-head' }, h('h1', null, TT('How much time each day?', 'रोज़ कितना समय?')), h('p', null, TT('Small and regular beats long and rare. You can change it later.', 'थोड़ा और रोज़, लंबे और कभी-कभी से बेहतर है। बाद में बदल सकते हो।'))));
          DAILY.forEach(function (d) { cards.appendChild(choice('', '⏱️', d[1], d[2], daily === d[0], function () { daily = d[0]; step = 4; draw(); })); });
          wrap.appendChild(cards);
        } else {
          var preferCheck = goal === 'catch' && pick > 1;
          wrap.appendChild(h('div', { class: 'onb-head' },
            h('h1', null, TT('Where shall we start?', 'कहाँ से शुरू करें?')),
            h('p', null, preferCheck
              ? TT('Since you chose Catch up, start with 8 quick questions to spot any gaps first.', 'तुमने पीछे छूटा पूरा करना चुना है — पहले 8 छोटे सवालों से कमियाँ ढूँढो।')
              : TT('No sign-up needed. Your progress stays on this phone.', 'साइन-अप की ज़रूरत नहीं। तुम्हारी प्रगति इसी फ़ोन पर रहती है।'))));
          var goCard = choice('onb-go', '▶',
            TT('Start Chapter 1 of ', 'शुरू करो: ') + A.clsText(pick),
            TT('Begin with the first chapter of your class', 'अपनी कक्षा के पहले अध्याय से'),
            !preferCheck,
            function () { finish('start'); },
            !preferCheck ? TT('Recommended', 'सुझाया गया') : null);
          var checkCard = pick > 1 ? choice('onb-check', '🧭',
            TT('Check my starting point', 'मेरी शुरुआत जाँचो'),
            TT('8 quick questions from ', '8 छोटे सवाल: ') + A.clsText(pick - 1) + TT(' to find what to fix first', ', पहले क्या मज़बूत करना है'),
            preferCheck,
            function () { finish('check'); },
            preferCheck ? TT('Recommended for Catch up', 'पीछे छूटा पूरा करने के लिए सही') : null) : null;
          if (preferCheck && checkCard) {
            cards.appendChild(checkCard);
            cards.appendChild(goCard);
          } else {
            cards.appendChild(goCard);
            if (checkCard) cards.appendChild(checkCard);
          }
          wrap.appendChild(cards);
        }
      }
      draw();
      return;
    }
    oldHome(el, args);
  };

  function conceptsOf(c) { return (c.concepts || []).filter(function (id) { return G().c[id]; }); }
  function bestLvl(ids) {
    var best = 0, live = false;
    ids.forEach(function (id) { if (!A.isPlanned(id)) { live = true; best = Math.max(best, A.lvl(id)); } });
    return live ? best : null;
  }
  function booksFor(cls) { return NC().books.filter(function (b) { return b.cls === cls; }); }

  function chapterSheet(b, c, mode) {
    var ids = conceptsOf(c), kids = [];
    kids.push(h('div', { style: 'margin-top:4px' }, h('span', { class: 'badge cls' }, A.clsText(b.cls)), ' ', h('span', { class: 'badge' }, t('ch') + ' ' + c.n)));
    kids.push(h('h2', { style: 'margin:8px 0 2px' }, c.title));
    kids.push(h('p', { class: 'muted small' }, b.title + (c.strand ? ' · ' + c.strand : '')));
    var mch = MB.middle && MB.middle.byPdf && MB.middle.byPdf[c.pdf];
    if (mch) {
      kids.push(h('button', { class: 'btn pri block', style: 'margin:8px 0 10px', type: 'button', onclick: function () { A.closeSheet(); A.go('mlearn/' + mch.id); } }, '▶ ' + t('book.open') + ' · ' + L(mch.t)));
    }
    if (ids.length) {
      kids.push(h('h3', null, t('book.ideas')));
      var list = h('div', { class: 'list' });
      ids.forEach(function (id) {
        var live = !A.isPlanned(id);
        list.appendChild(h('div', { class: 'item static' }, A.starIcon(A.lvl(id), !live),
          h('div', { class: 'grow' }, h('div', { class: 't' }, A.nm(id))),
          A.hasLesson(id) ? h('button', { class: 'btn sm pri', type: 'button', onclick: function () { A.closeSheet(); A.go('lesson/' + id); } }, t('book.open'))
            : h('span', { class: 'badge soon' }, t('book.noLesson'))));
      });
      kids.push(list);
      if (mode === 'student') {
        var probeId = null; ids.forEach(function (id) { if (!probeId && A.hasProbe(id)) probeId = id; });
        if (probeId) kids.push(h('button', { class: 'btn block', style: 'margin-top:10px', type: 'button', onclick: function () { A.closeSheet(); A.startDiag(probeId); } }, t('book.stuck')));
      }
    } else {
      kids.push(h('p', { class: 'muted' }, t('book.unmapped')));
    }
    kids.push(h('p', null, h('a', { class: 'btn block', href: 'https://ncert.nic.in/textbook/pdf/' + c.pdf + '.pdf', target: '_blank', rel: 'noopener' }, '📖 ' + t('openpdf') + ' · NCERT')));
    A.sheetWith(c.title, kids);
  }

  function renderBooks(el, cls, mode) {
    var bs = booksFor(cls), linked = {}, lit = 0, total = 0, chaps = 0, mapped = 0;
    bs.forEach(function (b) { b.chapters.forEach(function (c) { chaps++; var ids = conceptsOf(c); if (ids.length) mapped++; ids.forEach(function (id) { if (!A.isPlanned(id) && !linked[id]) { linked[id] = 1; total++; if (A.lvl(id) >= 2) lit++; } }); }); });
    if (mode === 'student' && total) el.appendChild(h('p', { class: 'muted small' }, t('book.lit', { a: lit, b: total })));
    if (mode === 'teacher') el.appendChild(h('p', { class: 'muted small' }, t('tsyl.cover', { a: mapped, b: chaps })));
    bs.forEach(function (b) {
      el.appendChild(h('h2', { class: 'bookh' }, b.title));
      var list = h('div', { class: 'list' });
      b.chapters.forEach(function (c) {
        var ids = conceptsOf(c), lv = bestLvl(ids);
        var sub = mode === 'teacher' && ids.length ? ids.map(function (id) { return A.sh(id); }).join(' · ') : (c.strand || (ids.length ? ids.map(function (id) { return A.sh(id); }).join(' · ') : ''));
        list.appendChild(h('div', { class: 'chaprow' }, h('button', { class: 'item chap', type: 'button', onclick: function () { chapterSheet(b, c, mode); } },
          h('span', { class: 'chn' }, String(c.n)),
          h('div', { class: 'grow' }, h('div', { class: 't' }, c.title), sub ? h('div', { class: 'sub' }, sub) : null),
          lv == null ? null : A.starIcon(lv)),
          c.pdf ? h('a', { class: 'pdf chappdf', href: 'https://ncert.nic.in/textbook/pdf/' + c.pdf + '.pdf', target: '_blank', rel: 'noopener', 'aria-label': t('openpdf') + ': ' + c.title }, '📄 PDF') : null));
      });
      el.appendChild(list);
    });
    el.appendChild(h('p', { class: 'muted small', style: 'margin-top:12px' }, t('book.source')));
  }

  V.book = function (el, args) {
    var s = st(), cls = parseInt(args[0], 10) || s.cls || 6;
    if (cls > 10) cls = 10;
    el.appendChild(h('h1', null, t('book.title')));
    el.appendChild(h('p', { class: 'muted' }, t('book.sub')));
    el.appendChild(h('p', { class: 'pdfnote' }, t('pdf.note')));
    el.appendChild(clsChips(cls, function (n) { A.go('book/' + n); }));   // browsing only: the child's own class stays (B-086)
    renderBooks(el, cls, 'student');
  };

  /* ================= PARENT ================= */
  function nextLessonFor() {
    var d = st().diag; if (!d) return null;
    for (var i = 0; i < d.path.length; i++) {
      var id = d.path[i], m = st().mastery[id], done = !!m && m.l >= 2 && m.at > d.at;
      if (!done && A.hasLesson(id)) return id;
    }
    return null;
  }

  /* ================= TEACHER ================= */
  var SAMPLE = { names: ['Asha', 'Bilal', 'Chitra', 'Dev', 'Esha', 'Farhan'], lv: {
    equal_share: [3, 3, 3, 3, 2, 3], division: [3, 3, 2, 3, 2, 2], fraction_meaning: [3, 2, 3, 2, 2, 1], factors_multiples: [2, 2, 1, 3, 2, 1],
    equiv_frac: [1, 0, 2, 1, 1, 0], add_like: [2, 1, 2, 1, 0, 1], add_unlike: [0, 0, 1, 0, 0, 0], mult_frac: [0, 0, 0, 1, 0, 0] } };

  function teachNotes(id) {
    var les = A.D.lessons[id], c = G().c[id], kids = [];
    kids.push(h('div', { style: 'margin-top:4px' }, h('span', { class: 'badge cls' }, A.clsText(c.cls))));
    kids.push(h('h2', { style: 'margin:8px 0' }, A.nm(id)));
    if (les && les.hook && les.hook.title) kids.push(h('div', { class: 'sec' }, h('h3', null, t('tteach.why')), h('p', null, L(les.hook.title))));
    if (c.tip) kids.push(h('div', { class: 'sec' }, h('h3', null, t('tteach.try')), h('p', null, L(c.tip))));
    if (les && les.methods && les.methods.items) {
      var m = h('div', { class: 'chips' });
      les.methods.items.forEach(function (x) { m.appendChild(h('span', { class: 'chip on' }, L(x.name))); });
      kids.push(h('div', { class: 'sec' }, h('h3', null, t('tteach.methods')), m));
    }
    var need = G().requires(id);
    if (need.length) kids.push(h('div', { class: 'sec' }, h('h3', null, t('tteach.needs')), h('div', { class: 'chips' }, need.map(function (x) { return h('span', { class: 'chip' }, A.starIcon(0), A.sh(x)); }))));
    var rs = A.refs(id);
    if (rs.length) {
      var rl = h('div', { class: 'sec' }, h('h3', null, t('sheet.ncert')));
      rs.forEach(function (r) { rl.appendChild(h('div', { class: 'refrow' }, '📖 ' + A.clsText(r.cls) + ' · ' + r.book + ' · ' + t('ch') + ' ' + r.ch + ' · ' + r.title + ' ', r.pdf ? h('a', { class: 'pdflink pdf', href: 'https://ncert.nic.in/textbook/pdf/' + r.pdf + '.pdf', target: '_blank', rel: 'noopener' }, t('openpdf')) : null)); });
      kids.push(rl);
    }
    if (A.hasLesson(id)) kids.push(h('button', { class: 'btn pri block', type: 'button', onclick: function () { A.closeSheet(); A.go('lesson/' + id); } }, t('tteach.open')));
    A.sheetWith(A.nm(id), kids);
  }

})();
