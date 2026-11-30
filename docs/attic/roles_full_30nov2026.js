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
  V.welcome = function (el) {
    el.appendChild(h('div', { class: 'welcome' },
      h('div', { class: 'wlogo' }, A.starIcon(3), h('span', null, 'MathBridge')),
      h('h1', null, t('welcome.title')),
      h('p', { class: 'muted' }, t('welcome.sub'))));
    var cards = h('div', { class: 'rolecards' });
    ['student', 'parent', 'teacher'].forEach(function (r) {
      cards.appendChild(h('button', { class: 'rolecard r-' + r, type: 'button', onclick: function () { setRole(r); } },
        h('span', { class: 'emo', 'aria-hidden': 'true' }, EMO[r]),
        h('span', { class: 'grow' }, h('b', null, t('welcome.' + r + '.t')), h('span', { class: 'd' }, t('welcome.' + r + '.d'))),
        h('span', { class: 'go', 'aria-hidden': 'true' }, '›')));
    });
    el.appendChild(cards);
    el.appendChild(h('p', { class: 'muted small center' }, t('welcome.noAcct')));
    el.appendChild(h('div', { class: 'row' },
      h('button', { class: 'btn', type: 'button', onclick: function () { A.go('login'); } }, t('welcome.have')),
      h('button', { class: 'btn', type: 'button', onclick: function () { A.go('signup'); } }, t('welcome.make'))));
    el.appendChild(h('button', { class: 'linkbtn', type: 'button', onclick: sampleSheet }, t('onb.sample')));
  };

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

  V.signup = function (el, args) {
    var role = args[0] === 'teacher' ? 'teacher' : args[0] === 'student' ? 'student' : 'parent';
    var childCls = st().cls || null;
    el.appendChild(h('button', { class: 'back', type: 'button', onclick: function () { A.go('welcome'); } }, '‹ ' + t('close')));
    el.appendChild(h('h1', null, t('signup.title')));
    var seg = h('div', { class: 'seg' });
    ['parent', 'teacher', 'student'].forEach(function (r) { seg.appendChild(A.chip(t('role.' + r), role === r, function () { A.go('signup/' + r); })); });
    el.appendChild(h('div', { class: 'sec' }, h('h3', null, t('signup.who')), seg));

    if (role === 'student') {
      el.appendChild(h('div', { class: 'card note' }, t('signup.studentNote')));
      el.appendChild(h('button', { class: 'btn pri block', type: 'button', onclick: function () { setRole('student'); } }, t('signup.startNow')));
      return;
    }
    var nameIn = h('input', { type: 'text', maxlength: 30, autocomplete: 'name' });
    var childIn = h('input', { type: 'text', maxlength: 20 });
    var pinIn = h('input', { type: 'password', inputmode: 'numeric', pattern: '[0-9]*', maxlength: 4, autocomplete: 'off' });
    var adult = h('input', { type: 'checkbox' });
    var err = h('p', { class: 'err', role: 'alert' });
    var clsBox = h('div');
    function drawCls() { clsBox.innerHTML = ''; clsBox.appendChild(clsChips(childCls, function (n) { childCls = n; drawCls(); })); }
    drawCls();
    var form = h('div', { class: 'card' });
    form.appendChild(field(t('signup.name'), nameIn));
    if (role === 'parent') {
      form.appendChild(field(t('signup.childName'), childIn));
      form.appendChild(h('div', { class: 'field' }, h('span', { class: 'lbl' }, t('signup.childClass')), clsBox));
    }
    form.appendChild(field(t('signup.pin'), pinIn, t('signup.pinNote')));
    form.appendChild(h('label', { class: 'check' }, adult, h('span', null, t('signup.adult'))));
    form.appendChild(err);
    form.appendChild(h('button', { class: 'btn pri block', type: 'button', onclick: function () {
      var nm = clean(nameIn.value, 30), kid = clean(childIn.value, 20), pin = pinIn.value;
      if (!nm) { err.textContent = t('err.name'); return; }
      if (role === 'parent' && !kid) { err.textContent = t('err.name'); return; }
      if (!/^\d{4}$/.test(pin)) { err.textContent = t('err.pin'); return; }
      if (!adult.checked) { err.textContent = t('err.adult'); return; }
      var id = uid();
      hashPin(pin, id).then(function (hx) {
        var acc = loadAcc();
        acc.list.push({ id: id, role: role, name: nm, child: role === 'parent' ? kid : null, cls: childCls, pin: hx });
        acc.current = id; saveAcc(acc);
        applyAccount(acc.list[acc.list.length - 1], true);
      });
    } }, t('signup.create')));
    el.appendChild(form);
    el.appendChild(soonButtons());
  };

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

  V.login = function (el) {
    var acc = loadAcc();
    el.appendChild(h('button', { class: 'back', type: 'button', onclick: function () { A.go('welcome'); } }, '‹ ' + t('close')));
    el.appendChild(h('h1', null, t('login.title')));
    if (!acc.list.length) {
      el.appendChild(h('div', { class: 'card note' }, t('login.none')));
      el.appendChild(h('button', { class: 'btn pri block', type: 'button', onclick: function () { A.go('signup'); } }, t('welcome.make')));
      el.appendChild(soonButtons());
      return;
    }
    el.appendChild(h('h3', null, t('login.pick')));
    var list = h('div', { class: 'list' }), pinBox = h('div');
    acc.list.forEach(function (a) {
      list.appendChild(h('button', { class: 'item', type: 'button', onclick: function () { askPin(a); } },
        h('span', { class: 'emo' }, EMO[a.role]),
        h('div', { class: 'grow' }, h('div', { class: 't' }, a.name), h('div', { class: 'sub' }, t('role.' + a.role) + (a.child ? ' · ' + a.child : ''))),
        h('span', { class: 'go' }, '›')));
    });
    el.appendChild(list); el.appendChild(pinBox);
    function askPin(a) {
      pinBox.innerHTML = '';
      var pin = h('input', { type: 'password', inputmode: 'numeric', pattern: '[0-9]*', maxlength: 4, autocomplete: 'off', 'aria-label': t('login.pin') });
      var err = h('p', { class: 'err', role: 'alert' });
      function go() {
        hashPin(pin.value, a.id).then(function (hx) {
          if (hx !== a.pin) { err.textContent = t('login.wrong'); pin.value = ''; return; }
          var all = loadAcc(); all.current = a.id; saveAcc(all); applyAccount(a, false);
        });
      }
      pinBox.appendChild(h('div', { class: 'card' }, field(t('login.pin') + ' · ' + a.name, pin), err,
        h('button', { class: 'btn pri block', type: 'button', onclick: go }, t('login.go'))));
      pin.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
      pin.focus();
    }
    el.appendChild(soonButtons());
  };

  V.account = function (el) {
    var acc = loadAcc(), cur = null;
    acc.list.forEach(function (a) { if (a.id === acc.current) cur = a; });
    el.appendChild(h('h1', null, t('account.title')));
    var card = h('div', { class: 'card' });
    if (cur) card.appendChild(h('p', null, h('b', null, t('account.who', { name: cur.name })), ' · ' + t('role.' + cur.role)));
    else card.appendChild(h('p', null, t('account.guest')));
    var seg = h('div', { class: 'seg' });
    ['student', 'parent', 'teacher'].forEach(function (r) {
      seg.appendChild(A.chip(t('role.' + r), st().role === r, function () { setRole(r); }));
    });
    card.appendChild(h('h3', null, t('account.switch'))); card.appendChild(seg);
    el.appendChild(card);
    if (cur) el.appendChild(h('button', { class: 'btn block', type: 'button', onclick: function () {
      var a2 = loadAcc(); a2.current = null; saveAcc(a2); st().role = null; A.save(); A.renderChrome(); A.go('welcome');
    } }, t('account.logout')));
    else el.appendChild(h('div', { class: 'row' },
      h('button', { class: 'btn', type: 'button', onclick: function () { A.go('login'); } }, t('welcome.have')),
      h('button', { class: 'btn', type: 'button', onclick: function () { A.go('signup'); } }, t('welcome.make'))));
    if (acc.list.length) {
      var pl = h('div', { class: 'list' });
      acc.list.forEach(function (a) { pl.appendChild(h('div', { class: 'item static' }, h('span', { class: 'emo' }, EMO[a.role]), h('div', { class: 'grow' }, h('div', { class: 't' }, a.name), h('div', { class: 'sub' }, t('role.' + a.role) + (a.child ? ' · ' + a.child : ''))))); });
      el.appendChild(h('h3', { style: 'margin-top:14px' }, t('account.profiles'))); el.appendChild(pl);
    }
    el.appendChild(h('div', { class: 'card note', style: 'margin-top:14px' }, h('b', null, t('account.privTitle')), h('br'), t('account.priv')));
    el.appendChild(h('button', { class: 'btn block danger', type: 'button', onclick: function () {
      if (!confirm(t('account.eraseSure'))) return;
      A.eraseAll();
    } }, t('account.erase')));
  };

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
        if (mode === 'check' && pick > 1) { A.go('challenge/' + (pick - 1) + '/start'); return; }
        var need = pick <= 5 ? ['js/junior.js'] : pick <= 8 ? ['js/middle.js'] : ['js/middle.js', 'js/secondary.js'];
        A.ensure(need).then(function () {
          var ts = MB.shell ? MB.shell.topicsOf(pick) : [];
          if (ts.length) A.go(ts[0].learn); else A.route();   // straight into the first lesson, like Duolingo
        }, function () { A.route(); });
      }
      function crumbs() {
        var sg = pickStage && MB.stages ? MB.stages.get(pickStage) : null;
        var bits = [];
        if (sg) bits.push(sg.e + ' ' + L(sg.name));
        if (pick) bits.push(A.clsText(pick));
        if (daily) bits.push('⏱️ ' + daily + 'm');
        if (!bits.length) return null;
        return h('div', { class: 'onb-crumbs', 'aria-live': 'polite' }, bits.join(' · '));
      }
      function choice(cls, emo, title, sub, on, onclick) {
        return h('button', { class: 'mstage-card' + (on ? ' on' : '') + (cls ? ' ' + cls : ''), type: 'button', onclick: onclick },
          h('span', { class: 'pico c1', 'aria-hidden': 'true' }, emo), h('span', { class: 'grow' }, h('b', null, title), sub ? h('span', { class: 'd' }, sub) : null),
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
          wrap.appendChild(h('div', { class: 'onb-head' }, h('h1', null, TT('Where shall we start?', 'कहाँ से शुरू करें?')), h('p', null, TT('No sign-up needed. Your progress stays on this phone.', 'साइन-अप की ज़रूरत नहीं। तुम्हारी प्रगति इसी फ़ोन पर रहती है।'))));
          cards.appendChild(choice('onb-go', '▶', TT('Start Chapter 1 of ', 'शुरू करो: ') + A.clsText(pick), TT('Begin with the first chapter of your class', 'अपनी कक्षा के पहले अध्याय से'), false, function () { finish('start'); }));
          if (pick > 1) cards.appendChild(choice('onb-check', '🧭', TT('Check my starting point', 'मेरी शुरुआत जाँचो'), TT('8 quick questions from ', '8 छोटे सवाल: ') + A.clsText(pick - 1) + TT(' to find what to fix first', ', पहले क्या मज़बूत करना है'), false, function () { finish('check'); }));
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
  V.pchild = function (el) {
    var s = st(), name = A.who(), lit = A.liveIds().filter(function (i) { return A.lvl(i) >= 2; }).length, total = A.liveIds().length;
    el.appendChild(h('h1', null, t('pchild.title', { name: name })));
    if (s.cls) el.appendChild(h('p', { class: 'muted' }, A.clsText(s.cls)));
    el.appendChild(h('div', { class: 'card night' }, h('h3', null, t('pchild.stars', { a: lit, b: total })),
      h('button', { class: 'btn sun block', type: 'button', onclick: function () { A.go('map'); } }, t('home.openMap'))));
    var d = s.diag, gap = h('div', { class: 'card' }, h('h3', null, t('pchild.gap')));
    if (d) {
      var roots = (d.roots && d.roots.length ? d.roots : d.path.slice(0, 1)).map(function (id) { return A.nm(id); }).join(', ');
      gap.appendChild(h('p', null, t('pchild.gapText', { name: name, target: A.nm(d.target), c: roots })));
    } else gap.appendChild(h('p', null, t('pchild.gapNone', { name: name })));
    el.appendChild(gap);
    var nx = nextLessonFor(), tonight = h('div', { class: 'card' }, h('h3', null, t('pchild.tonight')));
    if (nx) {
      tonight.appendChild(h('p', null, t('pchild.tonightText', { name: name, lesson: L(A.D.lessons[nx].title) })));
      tonight.appendChild(h('button', { class: 'btn pri block', type: 'button', onclick: function () { A.go('lesson/' + nx); } }, t('book.open')));
    } else tonight.appendChild(h('p', null, t('pchild.none', { name: name })));
    el.appendChild(tonight);
    if (s.cls) {
      el.appendChild(h('h2', null, t('pchild.book')));
      el.appendChild(h('p', { class: 'muted small' }, t('pchild.bookSub', { name: name })));
      var list = h('div', { class: 'list' }), any = false;
      booksFor(s.cls).forEach(function (b) {
        b.chapters.forEach(function (c) {
          var ids = conceptsOf(c); if (!ids.length) return;
          var lv = bestLvl(ids); if (lv == null || lv < 1) return; any = true;
          list.appendChild(h('div', { class: 'item static chap' }, h('span', { class: 'chn' }, String(c.n)),
            h('div', { class: 'grow' }, h('div', { class: 't' }, c.title), h('div', { class: 'sub' }, ids.map(function (id) { return A.sh(id); }).join(' · '))), A.starIcon(lv)));
        });
      });
      if (any) el.appendChild(list);
    }
  };
  V.phelp = function (el) {
    el.appendChild(h('h1', null, t('phelp.title')));
    [1, 2, 3, 4, 5].forEach(function (i) { el.appendChild(h('div', { class: 'card' }, h('h3', null, t('phelp.' + i + 't')), h('p', { style: 'margin:0' }, t('phelp.' + i + 'd')))); });
    el.appendChild(h('h2', null, t('phelp.faq')));
    [1, 2, 3].forEach(function (i) { el.appendChild(h('details', { class: 'card faq' }, h('summary', null, t('phelp.q' + i)), h('p', { style: 'margin:8px 0 0' }, t('phelp.a' + i)))); });
  };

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

  V.tclass = function (el) {
    el.appendChild(h('h1', null, t('tclass.title')));
    var ids = Object.keys(SAMPLE.lv).sort(function (a, b) { return G().depth(a) - G().depth(b); }), n = SAMPLE.names.length, common = null;
    ids.forEach(function (id) { var low = SAMPLE.lv[id].filter(function (x) { return x < 2; }).length; if (!common && low * 2 >= n) common = { id: id, low: low }; });
    if (common) {   // the one answer first: the most common gap and the starter (B-015)
      var tip = G().c[common.id].tip, tipEl = null, moreBtn = null;
      if (tip) {
        // about three lines, then "More" (the text is cut in the data, not hidden by CSS)
        var full = L(tip), lim = MB.lang === 'hi' ? 100 : 115, short = full;
        if (full.length > lim + 20) short = full.slice(0, lim).replace(/\s+\S*$/, '') + '…';
        var open = false, label = h('b', null, t('tclass.try') + ': '), body = h('span', null, short);
        tipEl = h('p', { class: '' }, label, body);
        if (short !== full) moreBtn = h('button', { class: 'linkbtn', type: 'button', 'aria-expanded': 'false', onclick: function () {
          open = !open; body.textContent = open ? full : short;
          moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); moreBtn.textContent = t(open ? 'less' : 'more');
        } }, t('more'));
      }
      el.appendChild(h('div', { class: 'summary' }, h('p', null, h('span', { class: 'small' }, t('tclass.common')), t('tclass.commonText', { n: common.low, m: n, c: A.nm(common.id) }))));
      if (tipEl) el.appendChild(h('div', { class: 'card' }, tipEl, moreBtn));
    }
    el.appendChild(h('p', { class: 'muted small' }, t('tclass.sample')));
    el.appendChild(h('h2', null, t('tclass.grid')));
    el.appendChild(h('p', { class: 'muted small' }, t('tclass.legend')));
    var list = h('div', { class: 'list' });
    ids.forEach(function (id) {
      var dots = h('div', { class: 'dots' });
      SAMPLE.lv[id].forEach(function (l, i) { dots.appendChild(h('span', { class: 'dot lv' + l, title: SAMPLE.names[i] + ': ' + t('lvl.' + l) }, SAMPLE.names[i].charAt(0))); });
      list.appendChild(h('button', { class: 'item', type: 'button', onclick: function () { teachNotes(id); } },
        h('div', { class: 'grow' }, h('div', { class: 't' }, A.nm(id)), dots), h('span', { class: 'badge cls' }, A.clsText(G().c[id].cls))));
    });
    el.appendChild(list);
    el.appendChild(h('div', { class: 'card', style: 'margin-top:14px' }, h('h3', null, t('tclass.code')), h('div', { class: 'code' }, 'MB-4K7Q'), h('p', { class: 'muted small', style: 'margin:6px 0 0' }, t('tclass.codeNote'))));
  };
  V.tsyl = function (el, args) {
    var cls = parseInt(args[0], 10) || st().cls || 6;
    el.appendChild(h('h1', null, t('tsyl.title')));
    el.appendChild(h('p', { class: 'muted' }, t('tsyl.sub')));
    el.appendChild(clsChips(cls, function (n) { st().cls = n; A.save(); A.go('tsyl/' + n); }));
    renderBooks(el, cls, 'teacher');
  };
  V.tteach = function (el) {
    el.appendChild(h('h1', null, t('tteach.title')));
    el.appendChild(h('p', { class: 'muted' }, t('tteach.sub')));
    var list = h('div', { class: 'list' });
    G().ids.filter(A.hasLesson).sort(function (a, b) { return G().depth(a) - G().depth(b); }).forEach(function (id) {
      list.appendChild(h('button', { class: 'item', type: 'button', onclick: function () { teachNotes(id); } },
        h('div', { class: 'grow' }, h('div', { class: 't' }, L(A.D.lessons[id].title)), h('div', { class: 'sub' }, A.nm(id))), h('span', { class: 'badge cls' }, A.clsText(G().c[id].cls))));
    });
    el.appendChild(list);
  };
})();
