/* MathBridge tabs: the Class challenge and starting-point check, and the Practice, Family and Me tabs.
   Loaded by js/app.js only when one of them opens (keeps the first load small). Uses the shared parts in js/shell.js. */
(function () {
  'use strict';
  var MB = window.MB, A = MB.app, h = MB.h, L = MB.L, V = A.VIEWS, S = MB.shell, P = S.parts;
  function T(en, hi) { return { en: en, hi: hi }; }
  var t = P.t, st = P.st, R = P.R, shuffle = P.shuffle, sfx = P.sfx, speak = P.speak, stars = P.stars, jr = P.jr, md = P.md;
  var topicsOf = S.topicsOf, find = S.find, weakMap = P.weakMap, foundations = P.foundations, passed = P.passed, progress = P.progress, minutes = P.minutes, daysThisWeek = P.daysThisWeek;

  var W = {
    pSetTitle: T('Set a grown-ups’ PIN', 'बड़ों का पिन बनाओ'), pNote: T('This area is for parents and guardians. Choose 4 digits and remember them.', 'यह जगह माता-पिता और अभिभावकों के लिए है। 4 अंक चुनो और याद रखो।'),
    pNew: T('Choose 4 digits', '4 अंक चुनो'), pAgain: T('Type them again', 'फिर से डालो'), pMismatch: T('They did not match. Start again.', 'मेल नहीं खाए। फिर से शुरू करो।'),
    pEnter: T('Grown-ups only', 'सिर्फ़ बड़ों के लिए'), pEnterSub: T('Enter your 4-digit PIN.', 'अपना 4 अंकों का पिन डालो।'), pWrong: T('Not right. Try again.', 'सही नहीं। फिर कोशिश करो।'),
    pWait: T('Too many tries. Wait a minute.', 'बहुत कोशिशें हो गईं। एक मिनट रुको।'), pForgot: T('Forgot the PIN?', 'पिन भूल गए?'),
    pForgotNote: T('Until sign-in arrives, the PIN can only be cleared on this phone. Type RESET to clear it.', 'साइन-इन आने तक पिन सिर्फ़ इसी फ़ोन पर हटाया जा सकता है। हटाने के लिए RESET लिखो।'),
    pClear: T('Clear PIN', 'पिन हटाओ'), pDel: T('Delete', 'मिटाओ'),
    kids: T('Children on this phone', 'इस फ़ोन पर बच्चे'), kidN: T('Child {n}', 'बच्चा {n}'), open: T('Open', 'खोलो'), here: T('Using now', 'अभी चल रहा'), remove: T('Remove', 'हटाओ'),
    removeQ: T('Remove {name} and all their progress from this phone?', '{name} और उसकी सारी प्रगति इस फ़ोन से हटाएँ?'),
    addName: T('Nickname', 'उपनाम'), addGo: T('Add a child', 'बच्चा जोड़ो'), addNote: T('Only a nickname. They pick their class next.', 'सिर्फ़ उपनाम। कक्षा वे आगे चुनेंगे।'),
    changePin: T('Change PIN', 'पिन बदलो'), lockNow: T('Lock now', 'अभी बंद करो'), whoTitle: T('Who’s learning?', 'आज कौन सीख रहा है?'), switchKid: T('Switch child', 'बच्चा बदलो'),
    tenQ: T('10 questions', '10 सवाल'), fWeak1: T('🧱 1 idea to strengthen', '🧱 1 विचार मज़बूत करना है'), replay: T('Make an idea stronger', 'एक विचार मज़बूत करो'),
    takeChal: T('🏆 Take the Class {n} challenge', '🏆 कक्षा {n} की चुनौती दो'),
    chalTitle: T('Class {n} challenge', 'कक्षा {n} की चुनौती'),
    chalIntro: T('10 questions from all of Class {n}. Get 8 right to open Class {m}. No time limit.', 'पूरी कक्षा {n} से 10 सवाल। 8 सही करो और कक्षा {m} खोलो। कोई समय सीमा नहीं।'),
    startTitle: T('Find your starting point', 'अपनी शुरुआत ढूँढो'),
    startIntro: T('{k} quick questions from Class {n}. It only shows which ideas to fix first: no marks.', 'कक्षा {n} से {k} छोटे सवाल। यह बस बताएगा कि पहले क्या मज़बूत करें: कोई अंक नहीं।'),
    go: T('Let’s go ▶', 'चलो ▶'),
    qOf: T('Question {i} of {n}', 'सवाल {i} / {n}'),
    right: T('Right!', 'सही!'),
    wrong: T('Not this time. The answer is {a}.', 'इस बार नहीं। उत्तर है {a}।'),
    next2: T('Next ▶', 'आगे ▶'),
    finish: T('See result ▶', 'नतीजा देखो ▶'),
    score: T('{a} of {b} right', '{b} में से {a} सही'),
    pass: T('🎉 You passed! Class {m} is now open.', '🎉 तुम पास हो गए! कक्षा {m} अब खुल गई।'),
    fail: T('Good try! Get 8 right to pass. Practise the ideas below, then try again.', 'अच्छी कोशिश! पास होने के लिए 8 सही चाहिए। नीचे के विचार अभ्यास करो, फिर दोबारा कोशिश करो।'),
    strong: T('Strong ✓', 'मज़बूत ✓'),
    fixFirst: T('Fix first 🧱', 'पहले मज़बूत करो 🧱'),
    startLearn: T('Start learning ▶', 'सीखना शुरू करो ▶'),
    again: T('Try again', 'फिर से कोशिश करो'),
    home: T('Home', 'होम'),
    noQ: T('This class has no questions here yet.', 'इस कक्षा के सवाल अभी यहाँ नहीं हैं।'),
    pTitle: T('Practice', 'अभ्यास'),
    pSub: T('Games and labs never run out. Play as much as you like.', 'खेल और लैब कभी ख़त्म नहीं होते। जितना चाहो खेलो।'),
    pGames: T('Games for Class {n}', 'कक्षा {n} के खेल'),
    pQuiz: T('Chapter quizzes', 'अध्याय क्विज़'),
    pLabs: T('👆 Maths Labs', '👆 गणित लैब'),
    pStories: T('📖 Stories', '📖 कहानियाँ'),
    pGap: T('🔎 Find my gap', '🔎 मेरी कमी ढूँढो'),
    pMistake: T('🕵️ Spot the mistake', '🕵️ ग़लती पकड़ो'),
    pBig: T('Bigger lessons', 'बड़े पाठ'),
    fTitle: T('Family', 'परिवार'),
    fSub: T('How {name} is doing, on this phone.', '{name} इस फ़ोन पर कैसा कर रहा/रही है।'),
    fChild: T('your child', 'आपका बच्चा'),
    fStars: T('⭐ {n} stars', '⭐ {n} तारे'),
    fDone: T('📗 {a} of {b} Class {c} chapters with 2+ stars', '📗 कक्षा {c} के {b} में से {a} अध्यायों में 2+ तारे'),
    fWeek: T('This week', 'इस हफ़्ते'),
    fWeak: T('🧱 {n} ideas to strengthen', '🧱 {n} विचार मज़बूत करने हैं'),
    fAcc: T('👪 Parent account: coming soon', '👪 अभिभावक खाता: जल्द आ रहा है'),
    fAccSub: T('Soon a parent can sign in with Google or email to keep progress safe across phones and add more children. Today everything stays only on this phone.', 'जल्द ही अभिभावक Google या ईमेल से साइन इन करके प्रगति हर फ़ोन पर सुरक्षित रख सकेंगे और और बच्चे जोड़ सकेंगे। अभी सब कुछ सिर्फ़ इसी फ़ोन पर रहता है।'),
    fPriv: T('No ads, no Google trackers, no ranks. Progress stays on this phone. We never sell a child’s data.', 'कोई विज्ञापन नहीं, कोई Google ट्रैकर नहीं, कोई रैंक नहीं। प्रगति इसी फ़ोन पर रहती है। हम बच्चे का डेटा कभी नहीं बेचते।'),
    meName: T('My name (optional)', 'मेरा नाम (वैकल्पिक)'),
    meAvatar: T('Pick your buddy', 'अपना साथी चुनो'),
    meClass: T('Change class', 'कक्षा बदलो'),
    meStars: T('Stars', 'तारे'),
    meDays: T('Days this week', 'इस हफ़्ते के दिन'),
    meChap: T('Chapters', 'अध्याय'),
    meSticker: T('🏅 My stickers', '🏅 मेरे स्टिकर'),
    meMap: T('🗺️ My star map', '🗺️ मेरा तारा-नक्शा'),
    meCareer: T('🎯 My dream career', '🎯 मेरा सपनों का करियर'),
    meSettings: T('⚙️ Settings', '⚙️ सेटिंग्स'),
    explorer: T('Maths explorer', 'गणित खोजी')
  };

  function makeQ(tp) {
    for (var k = 0; k < 12; k++) {
      var q = null;
      try {
        if (tp.kind === 'j') { var g = Array.isArray(tp.raw.g) ? tp.raw.g[R(tp.raw.g.length)] : tp.raw.g; q = jr().gen[g](tp.raw.lv); }
        else if (md().gen[tp.id]) q = md().gen[tp.id]();
      } catch (e) { q = null; }
      if (q && q.opts && q.opts.length > 1) return q;   // a test needs answer choices (build-style questions are for the games)
    }
    return null;
  }

  /* ---------- the Class challenge and the starting-point check (one quiz runner for every stage) ---------- */
  V.challenge = function (el, args) {
    var c = parseInt(args && args[0], 10), mode = args && args[1] === 'start' ? 'start' : 'chal';
    if (!(c >= 1 && c <= 12)) { A.go('home'); return; }
    var pool = topicsOf(c);
    var N = mode === 'start' ? Math.min(8, pool.length) : Math.min(10, Math.max(pool.length, 0) ? 10 : 0);
    if (!pool.length || !N) { el.appendChild(h('div', { class: 'card note' }, t(W.noQ))); el.appendChild(h('a', { class: 'btn pri block', href: '#/home' }, t(W.home))); return; }
    var order = shuffle(pool), plan = [];
    for (var i = 0; i < N; i++) plan.push(order[i % order.length]);
    var top = h('div', { class: 'jtop' }), body = h('div', { class: 'jbody' }), k = 0, right = 0, res = {}, hist = [], screen = 'intro', viewIdx = -1;
    el.appendChild(top); el.appendChild(body);
    function goBackStep() {
      if (screen === 'rev') {
        if (viewIdx > 0) review(viewIdx - 1);
        else intro();
      } else if (screen === 'ask') {
        if (hist.length > 0) review(hist.length - 1);
        else intro();
      } else if (screen === 'end') {
        if (hist.length > 0) review(hist.length - 1);
        else intro();
      } else {
        if (history.length > 1) history.back(); else A.go('home');
      }
    }
    function bar() {
      top.innerHTML = '';
      top.appendChild(h('button', { class: 'iconbtn', type: 'button', 'aria-label': MB.lang === 'hi' ? 'पीछे' : 'Back', title: MB.lang === 'hi' ? 'पीछे' : 'Back', onclick: goBackStep }, '←'));
      top.appendChild(h('a', { class: 'iconbtn', href: '#/home', 'aria-label': t(W.home), title: t(W.home) }, '🏠'));
      top.appendChild(h('span', { class: 'jtitle' }, mode === 'start' ? t(W.startTitle) : t(W.chalTitle, { n: c })));
      var d = h('div', { class: 'tprog', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': N, 'aria-valuenow': k, 'aria-label': t(W.qOf, { i: Math.min(k + 1, N), n: N }) }, h('i', { style: 'width:' + Math.round(k / N * 100) + '%' }));
      top.appendChild(d);
      if (S.scratchBtn) top.appendChild(S.scratchBtn());
    }
    function review(idx) {
      screen = 'rev'; viewIdx = idx; bar(); body.innerHTML = '';
      var rec = hist[idx];
      if (!rec) { intro(); return; }
      body.className = 'jbody' + (rec.q.pic ? ' haspic' : '');
      body.appendChild(h('p', { class: 'muted small tfrom' }, (MB.lang === 'hi' ? 'सवाल ' : 'Reviewing Q') + (idx + 1) + ' / ' + N + ' · ' + rec.tp.e + ' ' + L(rec.tp.t)));
      body.appendChild(h('div', { class: 'jqcard' }, MB.hx('p', { class: 'jsay' }, L(rec.q.say))));
      var opts = h('div', { class: 'jopts' + (rec.q.wide ? ' wide' : '') });
      rec.q.opts.forEach(function (v) {
        var shown = rec.q.show ? rec.q.show(v) : String(v);
        var cls = 'jopt';
        if (String(v) === String(rec.q.ans)) cls += ' right';
        else if (String(v) === String(rec.picked)) cls += ' wrong';
        var b = h('button', { class: cls, type: 'button', disabled: 'disabled' });
        if (typeof shown === 'string') MB.html(b, shown); else b.appendChild(shown);
        opts.appendChild(b);
      });
      body.appendChild(opts);
      body.appendChild(h('div', { class: 'row', style: 'margin-top:12px' },
        h('button', { class: 'btn', type: 'button', onclick: goBackStep }, '← ' + (idx > 0 ? (MB.lang === 'hi' ? 'पिछला सवाल' : 'Previous Q') : (MB.lang === 'hi' ? 'शुरुआत' : 'Intro'))),
        h('button', { class: 'btn pri', type: 'button', onclick: function () { if (idx + 1 < hist.length) review(idx + 1); else if (k >= N) end(); else ask(); } }, idx + 1 < hist.length ? (MB.lang === 'hi' ? 'अगला सवाल →' : 'Next Q →') : (k >= N ? t(W.finish) : (MB.lang === 'hi' ? 'जारी रखो ▶' : 'Resume ▶')))));
    }
    function intro() {
      screen = 'intro'; bar(); body.innerHTML = '';
      var msg = mode === 'start' ? t(W.startIntro, { k: N, n: c }) : t(W.chalIntro, { n: c, m: c + 1 });
      body.appendChild(h('div', { class: 'card jend' }, h('div', { class: 'tbig', 'aria-hidden': 'true' }, mode === 'start' ? '🧭' : '🏆'), h('h1', null, mode === 'start' ? t(W.startTitle) : t(W.chalTitle, { n: c })), h('p', null, msg)));
      body.appendChild(h('button', { class: 'btn pri block', type: 'button', onclick: ask }, t(W.go)));
      speak(msg, 300);
    }
    function ask() {
      screen = 'ask';
      if (S.clearScratch) S.clearScratch();
      bar(); body.innerHTML = '';
      var tp = plan[k], q = makeQ(tp), done = false;
      if (!q) { res[tp.id] = res[tp.id] || 0; k++; if (k >= N) end(); else ask(); return; }
      body.className = 'jbody' + (q.pic ? ' haspic' : '');
      body.appendChild(h('p', { class: 'muted small tfrom' }, tp.e + ' ' + L(tp.t)));
      body.appendChild(h('div', { class: 'jqcard' }, MB.hx('p', { class: 'jsay' }, L(q.say))));
      if (q.pic && q.pic.nodeType) body.appendChild(h('div', { class: 'jpic' }, q.pic));
      var opts = h('div', { class: 'jopts' + (q.wide ? ' wide' : '') + (q.opts.length === 3 ? ' three' : '') }), feed = h('p', { class: 'jfeed', role: 'status', 'aria-live': 'polite' }), btns = [], wrap = h('div', { class: 'jnextwrap' }), chk = S.checker(wrap, judge, feed);
      q.opts.forEach(function (v) {
        var shown = q.show ? q.show(v) : String(v), b = h('button', { class: 'jopt', type: 'button' });
        if (typeof shown === 'string') MB.html(b, shown); else b.appendChild(shown);
        if (q.label) b.setAttribute('aria-label', q.label(v));
        b.addEventListener('click', function () { if (!done) chk.tap(b, v); });
        btns.push([b, v]); opts.appendChild(b);
      });
      function judge(b, v) {
          done = true; chk.done();
          var ok = String(v) === String(q.ans);
          if (ok) { right++; b.classList.add('right'); feed.className = 'jfeed good'; feed.textContent = t(W.right); sfx('good'); }
          else {
            b.classList.add('wrong'); feed.className = 'jfeed try'; sfx('bad');
            btns.forEach(function (x) { if (String(x[1]) === String(q.ans)) x[0].classList.add('right', 'reveal'); });
            var a = q.show ? q.show(q.ans) : String(q.ans); feed.textContent = t(W.wrong, { a: typeof a === 'string' ? a.replace(/<[^>]+>/g, '') : String(q.ans) });
          }
          res[tp.id] = (res[tp.id] || 0) + (ok ? 1 : 0) - (ok ? 0 : 10);
          hist.push({ q: q, tp: tp, picked: v, ok: ok });
          btns.forEach(function (x) { x[0].disabled = true; });
          var last = k >= N - 1;
          setTimeout(function () { wrap.appendChild(h('button', { class: 'btn pri block jnext', type: 'button', onclick: function () { k++; if (k >= N) end(); else ask(); } }, t(last ? W.finish : W.next2))); }, 320);   // an impatient second tap on Check must not skip the feedback
      }
      body.appendChild(opts); body.appendChild(S.dock(feed, wrap));
      sfx('whoosh');
    }
    function end() {
      screen = 'end'; k = N; bar(); body.innerHTML = ''; body.className = 'jbody';
      var s = st(), strongL = [], weakL = [];
      Object.keys(res).forEach(function (id) { var x = find(id); if (!x) return; (res[id] > 0 ? strongL : weakL).push(x); });
      if (mode === 'start') {
        var w = weakMap(); weakL.forEach(function (x) { w[x.id] = 1; }); strongL.forEach(function (x) { delete w[x.id]; });
        if (!s.startChecked || typeof s.startChecked !== 'object') s.startChecked = {};
        s.startChecked[c] = Date.now();
        if (s.startSkipped) delete s.startSkipped[c];
      } else if (right >= 8) { if (!s.passed || typeof s.passed !== 'object') s.passed = {}; s.passed[c] = 1; }
      if (A.addMinutes) A.addMinutes(3);
      A.save();
      var won = mode === 'chal' && right >= 8;
      var hi = MB.lang === 'hi';
      var startSummary = weakL.length
        ? (hi ? 'नीचे "पहले मज़बूत करो" वाले विचारों से शुरू करो — हमने इन्हें तुम्हारे होम पर भी सहेज दिया है।' : 'Start with the ideas under “Fix first” below — we also saved them to your Home screen.')
        : (hi ? 'बुनियाद बहुत अच्छी है! तुम सीधे अपनी कक्षा के अध्यायों से शुरू कर सकते हो।' : 'Great foundation! You are ready to jump straight into your class chapters.');
      body.appendChild(h('div', { class: 'card jend' }, h('div', { class: 'tbig', 'aria-hidden': 'true' }, won ? '🔓' : mode === 'start' ? '🧭' : '💪'),
        h('h1', null, t(W.score, { a: right, b: N })),
        h('p', null, mode === 'start' ? startSummary : won ? t(W.pass, { m: c + 1 }) : t(W.fail))));
      function listOf(title, arr) {
        if (!arr.length) return;
        var box = h('div', { class: 'card' }, h('h2', null, title)), row = h('div', { class: 'tfrow' });
        arr.forEach(function (x) { row.appendChild(h('a', { class: 'tfnode', href: '#/' + x.learn }, h('span', { class: 'e', 'aria-hidden': 'true' }, x.e), h('span', { class: 't' }, L(x.t)), stars(x.best))); });
        box.appendChild(row); body.appendChild(box);
      }
      listOf(t(W.fixFirst), weakL); listOf(t(W.strong), strongL);
      if (won || mode === 'start') { sfx('win'); }
      body.appendChild(h('a', { class: 'btn pri block', href: '#/home' }, mode === 'start' ? t(W.startLearn) : t(W.home)));
      if (mode === 'chal' && !won) body.appendChild(h('button', { class: 'btn block', type: 'button', onclick: function () { A.route(); } }, '↻ ' + t(W.again)));
    }
    intro();
  };

  /* ---------- Practice tab ---------- */
  var LAB_CH = { m6_ch6: '🏠', m7_p1_ch4: '⚖️', m8_p2_ch2: '🪜', s9_p2_ch13: '🛺', s9_p2_ch14: '🛢️', s9_p1_ch7: '🎲', s10_ch9: '🗼', s10_ch14: '🎲', s10_ch12: '📦' };
  V.practice = function (el) {
    var c = st().cls || 1, ts = topicsOf(c);
    el.appendChild(h('h1', null, '🧪 ' + t(W.pTitle)));
    el.appendChild(h('p', { class: 'muted' }, t(W.pSub)));
    var weak = foundations(c).concat(ts.filter(function (x) { return x.best > 0 && x.best < 3; }))[0];
    var due = S.dueReviews ? S.dueReviews(c) : [];
    if (due.length) {
      var dCard = h('div', { class: 'card due-card' },
        h('h2', { style: 'margin:0 0 4px' }, MB.lang === 'hi' ? '🧠 दोहराने का समय (' + due.length + ')' : '🧠 Due for 5-min review (' + due.length + ')'),
        h('p', { class: 'muted small', style: 'margin:0 0 10px' }, MB.lang === 'hi' ? 'दिमाग़ में पक्का रखने के लिए इन्हें एक बार फिर आज़माओ।' : 'Quick spaced review to lock these into long-term memory.'));
      var dRow = h('div', { class: 'tfrow' });
      due.slice(0, 4).forEach(function (x) {
        dRow.appendChild(h('a', { class: 'tfnode', href: '#/' + x.quiz }, h('span', { class: 'e', 'aria-hidden': 'true' }, x.e), h('span', { class: 't' }, L(x.t)), stars(x.best)));
      });
      dCard.appendChild(dRow);
      el.appendChild(dCard);
    }
    var quick = h('div', { class: 'pquick' });
    quick.appendChild(h('a', { class: 'pcard', href: '#/gym' }, h('span', { class: 'pico c5', 'aria-hidden': 'true' }, '🏋️'),
      h('b', null, MB.lang === 'hi' ? '2-मिनट मैथ्स जिम' : '2-Min Math Gym'),
      h('span', { class: 'muted small' }, MB.lang === 'hi' ? 'रोज़ाना दिमागी अभ्यास' : 'Daily mental maths')));
    quick.appendChild(h('a', { class: 'pcard', href: '#/playground' }, h('span', { class: 'pico c1', 'aria-hidden': 'true' }, '🧱'),
      h('b', null, MB.lang === 'hi' ? 'मैथ्स प्लेग्राउंड' : 'Maths Playground'),
      h('span', { class: 'muted small' }, MB.lang === 'hi' ? 'भिन्न दीवार और लैब्स' : 'Fraction Wall & Labs')));
    quick.appendChild(h('a', { class: 'pcard', href: '#/concepts' }, h('span', { class: 'pico c4', 'aria-hidden': 'true' }, '📘'),
      h('b', null, MB.lang === 'hi' ? 'कॉन्सेप्ट गाइड' : 'Concept Deep-Dives'),
      h('span', { class: 'muted small' }, MB.lang === 'hi' ? 'लाइव चित्र और सूत्र शीट' : 'Interactive guides & formulas')));
    quick.appendChild(h('a', { class: 'pcard', href: '#/science' }, h('span', { class: 'pico c2', 'aria-hidden': 'true' }, '🔬'),
      h('b', null, MB.lang === 'hi' ? 'विज्ञान लैब्स और पुल' : 'Science Labs & Bridges'),
      h('span', { class: 'muted small' }, MB.lang === 'hi' ? 'कक्षा 6–10 · भौतिकी, रसायन, जीव' : 'Classes 6–10 · Physics, Chem, Bio')));
    if (weak) quick.appendChild(h('a', { class: 'pcard', href: '#/' + weak.quiz }, h('span', { class: 'pico c3', 'aria-hidden': 'true' }, '🔁'), h('b', null, t(W.replay)), h('span', { class: 'muted small' }, weak.e + ' ' + L(weak.t))));
    if (c >= 2 && c <= 10) {
      var scDone = !!(st().startChecked && st().startChecked[c - 1]);
      quick.appendChild(h('a', { class: 'pcard', href: '#/challenge/' + (c - 1) + '/start' },
        h('span', { class: 'pico c2', 'aria-hidden': 'true' }, '🧭'),
        h('b', null, MB.lang === 'hi' ? 'शुरुआत जाँचो' : 'Starting-point check'),
        h('span', { class: 'muted small' }, scDone
          ? (MB.lang === 'hi' ? '✓ पूरा · फिर से जाँचो' : '✓ Done · retake anytime')
          : (MB.lang === 'hi' ? A.clsText(c - 1) + ' से 8 सवाल' : '8 questions from ' + A.clsText(c - 1)))));
    }
    if (c < 12 && ts.length) quick.appendChild(h('a', { class: 'pcard', href: '#/challenge/' + c }, h('span', { class: 'pico c2', 'aria-hidden': 'true' }, '🏆'), h('b', null, t(W.takeChal, { n: c }).replace('🏆 ', '')), h('span', { class: 'muted small' }, passed(c) ? '✓' : t(W.tenQ))));
    if (c <= 5) quick.appendChild(h('a', { class: 'pcard', href: '#/learn' }, h('span', { class: 'pico c1', 'aria-hidden': 'true' }, '📖'), h('b', null, t(W.pStories).replace('📖 ', ''))));
    else {
      quick.appendChild(h('a', { class: 'pcard', href: '#/mistake' }, h('span', { class: 'pico c6', 'aria-hidden': 'true' }, '🕵️'), h('b', null, t(W.pMistake).replace('🕵️ ', ''))));
      quick.appendChild(h('a', { class: 'pcard', href: '#/stuck' }, h('span', { class: 'pico c4', 'aria-hidden': 'true' }, '🔎'), h('b', null, t(W.pGap).replace('🔎 ', ''))));
    }
    el.appendChild(quick);
    if (c >= 6) {
      var labs = Object.keys(LAB_CH).map(find).filter(function (x) { return x && x.cls <= c + 1; });
      if (labs.length) {
        el.appendChild(h('h2', { class: 'mgroup' }, t(W.pLabs)));
        var lg = h('div', { class: 'pgrid' });
        labs.forEach(function (x) { lg.appendChild(h('a', { class: 'pgame', href: '#/' + x.learn }, h('span', { class: 'e', 'aria-hidden': 'true' }, LAB_CH[x.id]), h('span', { class: 't' }, L(x.t)), h('span', { class: 'muted small' }, A.clsText(x.cls)))); });
        el.appendChild(lg);
      }
    }
    if (ts.length) {
      el.appendChild(h('h2', { class: 'mgroup' }, c <= 5 ? t(W.pGames, { n: c }) : t(W.pQuiz)));
      var g = h('div', { class: 'pgrid' });
      ts.forEach(function (x) { g.appendChild(h('a', { class: 'pgame', href: '#/' + x.quiz }, h('span', { class: 'e', 'aria-hidden': 'true' }, x.e), h('span', { class: 't' }, L(x.t)), stars(x.best))); });
      el.appendChild(g);
    }
    if (c >= 4 && c <= 5 && A.lessonList && A.D.lessons && Object.keys(A.D.lessons).length) A.lessonList(el, t(W.pBig));
  };

  /* ---------- Family: the grown-ups' area, behind a 4-digit PIN (a speed bump for children, not strong security) ---------- */
  function unlocked() { try { var t0 = +sessionStorage.getItem('mb.parent'); return t0 > 0 && Date.now() - t0 < 600000; } catch (e) { return false; } }
  function unlock() { try { sessionStorage.setItem('mb.parent', String(Date.now())); } catch (e) {} }
  function lock() { try { sessionStorage.removeItem('mb.parent'); } catch (e) {} }
  function pinHash(salt, pin) { return MB.hash('mbpin:' + salt + ':' + pin); }
  var bad = 0, until = 0;
  function keypad(onDone) {
    var val = '', dots = h('div', { class: 'pindots', role: 'img' }), msg = h('p', { class: 'pinmsg', role: 'status', 'aria-live': 'polite' }), pad = h('div', { class: 'pinpad' });
    function paint() { dots.innerHTML = ''; for (var i = 0; i < 4; i++) dots.appendChild(h('i', { class: i < val.length ? 'on' : '' })); dots.setAttribute('aria-label', val.length + ' / 4'); }
    function reset(m) { val = ''; paint(); msg.textContent = m || ''; }
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].forEach(function (k) {
      if (!k) { pad.appendChild(h('span')); return; }
      pad.appendChild(h('button', { class: 'pinkey', type: 'button', 'aria-label': k === '⌫' ? t(W.pDel) : k, onclick: function () {
        if (k === '⌫') val = val.slice(0, -1); else if (val.length < 4) val += k;
        msg.textContent = ''; paint();
        if (val.length === 4) { var v = val; setTimeout(function () { onDone(v, reset); }, 120); }
      } }, k));
    });
    paint();
    return h('div', { class: 'pinbox' }, dots, msg, pad);
  }
  function pinSet(el) {
    var pr = A.prof(), first = null, holder = h('div');
    el.appendChild(h('h1', null, '🔒 ' + t(W.pSetTitle))); el.appendChild(h('p', { class: 'muted' }, t(W.pNote))); el.appendChild(holder);
    function ask(note) {
      holder.innerHTML = '';
      holder.appendChild(h('p', { class: 'pinask' }, t(first ? W.pAgain : W.pNew)));
      var kp = keypad(function (v, reset) {
        if (!first) { first = v; ask(); return; }
        if (v !== first) { first = null; ask(t(W.pMismatch)); return; }
        var salt = ''; for (var i = 0; i < 6; i++) salt += '0123456789abcdef'.charAt(R(16));
        pr.salt = salt; pr.pin = pinHash(salt, v); A.saveProf(); unlock(); sfx('good'); A.route();
      });
      holder.appendChild(kp);
      if (note) kp.querySelector('.pinmsg').textContent = note;
    }
    ask();
  }
  function pinEnter(el) {
    var pr = A.prof();
    el.appendChild(h('h1', null, '🔒 ' + t(W.pEnter))); el.appendChild(h('p', { class: 'muted' }, t(W.pEnterSub)));
    el.appendChild(keypad(function (v, reset) {
      if (Date.now() < until) { reset(t(W.pWait)); return; }
      if (pinHash(pr.salt, v) === pr.pin) { bad = 0; unlock(); A.route(); return; }
      sfx('bad');
      if (++bad >= 5) { bad = 0; until = Date.now() + 60000; reset(t(W.pWait)); } else reset(t(W.pWrong));
    }));
    var box = h('div', { class: 'card pinforgot', hidden: 'hidden' }), inp = h('input', { type: 'text', maxlength: 5, autocomplete: 'off', 'aria-label': 'RESET', placeholder: 'RESET' });
    box.appendChild(h('p', { class: 'muted small' }, t(W.pForgotNote))); box.appendChild(inp);
    box.appendChild(h('button', { class: 'btn block', type: 'button', onclick: function () { if (inp.value.trim().toUpperCase() === 'RESET') { pr.pin = ''; pr.salt = ''; A.saveProf(); A.route(); } } }, t(W.pClear)));
    el.appendChild(h('button', { class: 'linkbtn', type: 'button', onclick: function () { box.hidden = !box.hidden; if (!box.hidden) inp.focus(); } }, t(W.pForgot)));
    el.appendChild(box);
  }
  function kidName(x, i) { return x.name || t(W.kidN, { n: i + 1 }); }
  function familyBody(el) {
    var s = st(), c = s.cls || 1, p = progress(c), total = 0, pr = A.prof();
    topicsOf(c).forEach(function (x) { total += x.best; });
    el.appendChild(h('h1', null, '👪 ' + t(W.fTitle)));
    el.appendChild(h('p', { class: 'muted' }, t(W.fSub, { name: s.name || t(W.fChild) })));
    var week = h('div', { class: 'fweek', 'aria-label': t(W.fWeek) });
    for (var i = 6; i >= 0; i--) { var m = minutes(i), d = new Date(); d.setDate(d.getDate() - i); week.appendChild(h('div', { class: 'fday' }, h('i', { class: m ? '' : 'none', style: 'height:' + Math.min(100, m * 6) + '%' }), h('small', null, d.toLocaleDateString(MB.lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'narrow' })))); }
    el.appendChild(h('div', { class: 'card fsum' },
      h('p', null, A.clsText(c) + ' · ' + t(W.fStars, { n: total })),
      h('p', null, t(W.fDone, { a: p.done, b: p.total, c: c })),
      foundations(c).length ? h('p', null, foundations(c).length === 1 ? t(W.fWeak1) : t(W.fWeak, { n: foundations(c).length })) : null,
      h('b', null, t(W.fWeek)), week));

    /* Restored Weekly WhatsApp Parent Report + 2-Minute Paper/Home Activity */
    if (A.buildReport) {
      var repLang = MB.lang;
      var repBox = h('div', { class: 'card' });
      function drawRep() {
        repBox.innerHTML = '';
        var rep = A.buildReport(repLang), mine = A.buildReport(MB.lang);
        repBox.appendChild(h('h2', { style: 'margin:0 0 6px' }, '💬 ' + MB.t('par.title')));
        repBox.appendChild(h('p', { style: 'margin:0 0 10px' }, mine.summary));
        repBox.appendChild(h('div', { class: 'row', style: 'margin-top:0' },
          h('button', { class: 'btn pri', type: 'button', onclick: function () { A.shareText(rep.text); } }, MB.t('par.share')),
          h('button', { class: 'btn', type: 'button', onclick: function (e) { A.copyText(rep.text, e.target); } }, MB.t('par.copy'))));
        var seg = h('div', { class: 'seg', style: 'margin-top:10px', role: 'group', 'aria-label': MB.t('par.sendIn') });
        MB.LANGS.forEach(function (l) { seg.appendChild(A.chip(l.name, repLang === l.id, function () { repLang = l.id; drawRep(); })); });
        repBox.appendChild(seg);
        repBox.appendChild(h('button', { class: 'linkbtn', type: 'button', onclick: function () { A.shareText(A.buildReport(repLang, true).text); } }, MB.t('par.shareAnon')));
        var time = new Date().toLocaleTimeString(repLang === 'hi' ? 'hi-IN' : 'en-IN', { hour: '2-digit', minute: '2-digit' });
        var bubble = h('div', { class: 'bubble', html: A.msgHTML(rep.text) + '<span class="time">' + A.esc(time) + ' ✓✓</span>' });
        repBox.appendChild(h('details', { class: 'faq', style: 'margin-top:8px' }, h('summary', null, MB.t('par.full')),
          h('div', { class: 'phone', style: 'margin-top:8px' }, h('div', { class: 'who' }, 'Pillalu Maths · ' + MB.t('par.weekly')), bubble)));
        repBox.appendChild(h('a', { class: 'btn block', style: 'margin-top:10px', href: '#/print' }, MB.lang === 'hi' ? '🖨️ शिक्षक / अभिभावक 1-पेज प्रिंट शीट' : '🖨️ Teacher / Parent 1-page printable gap sheet'));
      }
      drawRep();
      el.appendChild(repBox);
    }

    /* One-tap Backup / Restore Progress Code (protects against Safari 7-day wipe or phone switch) */
    if (A.exportCode && A.importCode) {
      var bkCard = h('div', { class: 'card' },
        h('h2', { style: 'margin:0 0 4px' }, MB.lang === 'hi' ? '💾 प्रगति बैकअप / रीस्टोर' : '💾 Backup & Restore Progress'),
        h('p', { class: 'muted small', style: 'margin:0 0 10px' }, MB.lang === 'hi'
          ? 'अपने बच्चे के तारे सुरक्षित रखने के लिए कोड कॉपी करके WhatsApp या Notes में सेव करें। नए फ़ोन पर यही कोड पेस्ट करें।'
          : 'Copy a backup code to WhatsApp or Notes so stars are never lost if browser data clears or you switch phones.'));
      var bkMsg = h('p', { class: 'muted small', role: 'status', style: 'margin:8px 0 0;font-weight:700' });
      var copyBtn = h('button', { class: 'btn pri block', type: 'button', onclick: function (e) {
        var code = A.exportCode();
        A.copyText(code, e.target);
        bkMsg.textContent = MB.lang === 'hi' ? 'कोड कॉपी हो गया! इसे WhatsApp या Notes में सेव कर लें।' : 'Backup code copied! Save it in WhatsApp or Notes.';
      } }, MB.lang === 'hi' ? '📋 बैकअप कोड कॉपी करें' : '📋 Copy backup code');
      var restoreIn = h('input', { type: 'text', class: 'backup-inp', placeholder: 'MB1-...', 'aria-label': MB.lang === 'hi' ? 'बैकअप कोड' : 'Backup code' });
      var restoreBtn = h('button', { class: 'btn', type: 'button', onclick: function () {
        if (A.importCode(restoreIn.value)) {
          bkMsg.textContent = MB.lang === 'hi' ? '✓ प्रगति वापस आ गई!' : '✓ Progress restored!';
          setTimeout(function () { A.route(); }, 500);
        } else {
          bkMsg.textContent = MB.lang === 'hi' ? 'यह कोड सही नहीं है। पूरा MB1-... कोड पेस्ट करें।' : 'Invalid code. Paste the full MB1-... code.';
        }
      } }, MB.lang === 'hi' ? 'रीस्टोर करें' : 'Restore');
      bkCard.appendChild(copyBtn);
      bkCard.appendChild(h('div', { class: 'faddrow', style: 'margin-top:10px' }, restoreIn, restoreBtn));
      bkCard.appendChild(bkMsg);
      el.appendChild(bkCard);
    }
    var kids = h('div', { class: 'card fkids' }, h('h2', null, t(W.kids))), list = h('div', { class: 'list' });
    pr.list.forEach(function (x, i) {
      var on = x.id === pr.active;
      list.appendChild(h('div', { class: 'item fkid' + (on ? ' on' : '') },
        h('span', { class: 'meav small', 'aria-hidden': 'true' }, x.avatar || '⭐'),
        h('div', { class: 'grow' }, h('div', { class: 't' }, kidName(x, i)), h('div', { class: 'muted small' }, (x.cls ? A.clsText(x.cls) + ' · ' : '') + (on ? t(W.here) : ''))),
        on ? null : h('button', { class: 'btn sm', type: 'button', onclick: function () { A.switchTo(x.id); } }, t(W.open)),
        pr.list.length > 1 ? h('button', { class: 'btn sm danger', type: 'button', style: 'margin-top:0', onclick: function () { if (confirm(t(W.removeQ, { name: kidName(x, i) }))) A.removeChild(x.id); } }, t(W.remove)) : null));
    });
    kids.appendChild(list);
    if (pr.list.length < 8) {
      var nm = h('input', { type: 'text', maxlength: 20, 'aria-label': t(W.addName), placeholder: t(W.addName) });
      kids.appendChild(h('div', { class: 'faddrow' }, nm, h('button', { class: 'btn pri', type: 'button', onclick: function () { A.addChild(nm.value); } }, '+ ' + t(W.addGo))));
      kids.appendChild(h('p', { class: 'muted small' }, t(W.addNote)));
    }
    el.appendChild(kids);
    el.appendChild(h('div', { class: 'card note' }, h('h3', null, t(W.fAcc)), h('p', { style: 'margin:0' }, t(W.fAccSub))));
    el.appendChild(h('p', { class: 'muted small' }, '🔒 ' + t(W.fPriv)));
    el.appendChild(A.dataBox());
    el.appendChild(h('div', { class: 'row' },
      h('button', { class: 'btn', type: 'button', onclick: function () { pr.pin = ''; pr.salt = ''; el.innerHTML = ''; pinSet(el); } }, t(W.changePin)),
      h('button', { class: 'btn pri', type: 'button', onclick: function () { lock(); A.go('home'); } }, '🔒 ' + t(W.lockNow))));
  }
  V.family = function (el) {
    var pr = A.prof();
    if (unlocked()) { unlock(); familyBody(el); return; }
    if (!pr.pin) pinSet(el); else pinEnter(el);
  };

  /* ---------- Who's learning? (shown once per visit when two or more children share the phone) ---------- */
  V.who = function (el) {
    var pr = A.prof();
    if (pr.list.length < 2) { A.go('home'); return; }
    el.appendChild(h('h1', null, t(W.whoTitle)));
    var grid = h('div', { class: 'whogrid' });
    pr.list.forEach(function (x, i) {
      grid.appendChild(h('button', { class: 'whocard' + (x.id === pr.active ? ' on' : ''), type: 'button', onclick: function () { A.switchTo(x.id); } },
        h('span', { class: 'meav', 'aria-hidden': 'true' }, x.avatar || '⭐'), h('b', null, kidName(x, i)), h('span', { class: 'muted small' }, x.cls ? A.clsText(x.cls) : ' ')));
    });
    el.appendChild(grid);
    el.appendChild(h('a', { class: 'btn block', href: '#/family' }, '👪 ' + t(W.fTitle)));
  };

  /* ---------- Me tab ---------- */
  var AVATARS = ['⭐', '🦁', '🐯', '🐼', '🦊', '🐸', '🐵', '🦉', '🐢', '🐬', '🚀', '🌻'];
  V.me = function (el) {
    var s = st(), c = s.cls || 1, total = 0, done = 0;
    topicsOf(c).forEach(function (x) { total += x.best; if (x.best >= 2) done++; });
    var av = AVATARS.indexOf(s.avatar) >= 0 ? s.avatar : '⭐';
    el.appendChild(h('div', { class: 'card mehero' }, h('span', { class: 'meav', 'aria-hidden': 'true' }, av),
      h('div', { class: 'grow' }, h('h1', null, s.name || t(W.explorer)), h('span', { class: 'muted' }, A.clsText(c))),
      h('button', { class: 'chip', type: 'button', onclick: function () { if (MB.stages && MB.stages.openSheet) MB.stages.openSheet(); } }, t(W.meClass) + ' ✎')));
    el.appendChild(h('div', { class: 'mestats' },
      h('div', null, h('b', null, String(total)), h('small', null, t(W.meStars))),
      h('div', null, h('b', null, String(daysThisWeek())), h('small', null, t(W.meDays))),
      h('div', null, h('b', null, done + '/' + topicsOf(c).length), h('small', null, t(W.meChap)))));
    var nameIn = h('input', { type: 'text', maxlength: 20, value: s.name || '', 'aria-label': t(W.meName), placeholder: t(W.meName),
      oninput: function () { s.name = nameIn.value.replace(/[<>&]/g, '').trim(); A.save(); } });
    el.appendChild(h('label', { class: 'mefield' }, h('b', null, t(W.meName)), nameIn));
    var avRow = h('div', { class: 'meavs', role: 'group', 'aria-label': t(W.meAvatar) });
    AVATARS.forEach(function (a) { avRow.appendChild(h('button', { class: 'meavbtn' + (a === av ? ' on' : ''), type: 'button', 'aria-pressed': a === av ? 'true' : 'false', 'aria-label': a, onclick: function () { s.avatar = a; A.save(); sfx('pop'); A.route(); } }, a)); });
    el.appendChild(h('div', { class: 'mefield' }, h('b', null, t(W.meAvatar)), avRow));
    var links = h('div', { class: 'list melinks' });
    function link(href, label) { links.appendChild(h('a', { class: 'item', href: href }, h('div', { class: 'grow' }, h('div', { class: 't' }, label)), h('span', { 'aria-hidden': 'true' }, '›'))); }
    if (A.prof().list.length > 1) link('#/who', '👪 ' + t(W.switchKid));
    if (c <= 5) { link('#/stickers', t(W.meSticker)); link('#/learn', t(W.pStories)); }
    else { link('#/map', t(W.meMap)); link('#/careers', t(W.meCareer)); }
    link('#/about', MB.lang === 'hi' ? 'ℹ️ हमारे बारे में (Pillalu)' : 'ℹ️ About Pillalu');
    link('#/privacy', MB.lang === 'hi' ? '🛡️ गोपनीयता और बाल सुरक्षा' : '🛡️ Privacy & Child Safety');
    link('#/disclaimer', MB.lang === 'hi' ? '⚖️ अस्वीकरण और NCERT सूचना' : '⚖️ Disclaimer & NCERT Notice');
    el.appendChild(links);
    el.appendChild(h('button', { class: 'btn block', type: 'button', style: 'margin-top:10px', onclick: function () { var g = document.querySelector('#hdr button.iconbtn'); if (g) g.click(); } }, t(W.meSettings)));
    if (MB.install && MB.install.available && MB.install.available()) el.appendChild(h('button', { class: 'btn block', type: 'button', style: 'margin-top:10px', onclick: MB.install.open }, '📲 ' + L(T('Add to home screen', 'होम स्क्रीन पर जोड़ें'))));
  };

  /* ---------- Teacher / Parent 1-Page Printable Gap & Home-Activity Sheet (#/print) ---------- */
  V.print = function (el) {
    var s = st(), c = s.cls || 6, G = A.G(), d = s.diag, hi = MB.lang === 'hi';
    var p = progress(c), f = foundations(c), total = 0, weekMin = 0;
    topicsOf(c).forEach(function (x) { total += x.best; });
    for (var i = 0; i < 7; i++) weekMin += minutes(i);
    var dateStr = new Date().toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

    el.appendChild(h('div', { class: 'row no-print', style: 'margin:0 0 12px' },
      h('button', { class: 'btn pri', type: 'button', onclick: function () { window.print(); } }, hi ? '🖨️ प्रिंट करें / PDF सेव करें' : '🖨️ Print / Save PDF'),
      h('button', { class: 'btn', type: 'button', onclick: function () { history.length > 1 ? history.back() : A.go('home'); } }, hi ? '← वापस' : '← Back')));

    var sheet = h('div', { class: 'card print-sheet' });
    sheet.appendChild(h('div', { class: 'print-head' },
      h('div', null,
        h('h1', { style: 'margin:0;font-size:1.35rem' }, 'Pillalu · ' + (hi ? 'गणित प्रगति और गैप शीट' : 'Maths Gap & Home Activity Sheet')),
        h('p', { class: 'muted small', style: 'margin:4px 0 0' }, (s.name || (hi ? 'विद्यार्थी' : 'Student')) + ' · ' + A.clsText(c) + ' · ' + dateStr)),
      h('div', { class: 'print-kpis' },
        h('span', { class: 'badge cls' }, '⭐ ' + total),
        h('span', { class: 'badge' }, '📗 ' + p.done + '/' + p.total),
        h('span', { class: 'badge' }, '⏱️ ' + weekMin + (hi ? ' मिनट/सप्ताह' : ' min/wk')))));

    /* Section 1: Bridge path / Gaps */
    var gapSec = h('div', { class: 'print-sec' },
      h('h2', null, hi ? '1. पहचान की गई कमियाँ (पहले क्या मज़बूत करें)' : '1. Identified Gaps (What to Strengthen First)'));
    var conceptIds = [];
    if (d && d.path && d.path.length) {
      gapSec.appendChild(h('p', { class: 'small', style: 'margin:0 0 6px' }, hi
        ? 'लक्ष्य: ' + A.nm(d.target) + ' · शुरुआत का कदम: ' + A.nm(d.roots[0])
        : 'Goal: ' + A.nm(d.target) + ' · Root starting step: ' + A.nm(d.roots[0])));
      var ol = h('ol', { class: 'print-list' });
      d.path.forEach(function (id) {
        conceptIds.push(id);
        var lit = A.lvl(id) >= 2;
        ol.appendChild(h('li', null, h('b', null, A.nm(id)), ' (' + A.clsText(G.c[id].cls) + ') — ', lit ? (hi ? '✓ पूरा' : '✓ Lit') : (hi ? 'अभ्यास बाकी' : 'Needs practice')));
      });
      gapSec.appendChild(ol);
    } else if (f.length) {
      var ul = h('ul', { class: 'print-list' });
      f.forEach(function (x) { ul.appendChild(h('li', null, x.e + ' ', h('b', null, L(x.t)), ' (' + A.clsText(x.cls) + ')')); });
      gapSec.appendChild(ul);
    } else {
      gapSec.appendChild(h('p', { class: 'muted small' }, hi
        ? 'अभी कोई कमी दर्ज नहीं है। बच्चा "कहाँ अटकन आ रही है?" जाँच से अपना पुल बना सकता है।'
        : 'No gaps recorded yet. Run "Why am I stuck?" to build a personalised prerequisite bridge.'));
    }
    sheet.appendChild(gapSec);

    /* Section 2: 2-Minute Paper & Home Activities (offline, zero phone needed) */
    if (!conceptIds.length && G) {
      conceptIds = G.ids.filter(function (id) { return G.c[id].cls <= c + 1 && A.lvl(id) < 2 && G.c[id].tip; }).slice(0, 3);
      if (!conceptIds.length) conceptIds = ['equal_share', 'fraction_meaning', 'ratio_intro'];
    }
    var tipSec = h('div', { class: 'print-sec' },
      h('h2', null, hi ? '2. घर या कक्षा में 2-मिनट की कागज़/रोटी गतिविधि (बिना फ़ोन)' : '2. 2-Minute Paper / Home Activities (No Phone Needed)'));
    var tipList = h('ul', { class: 'print-list' });
    conceptIds.slice(0, 4).forEach(function (id) {
      if (G.c[id] && G.c[id].tip) {
        var rs = A.refs(id, 'ganita_2024');
        var refStr = rs.length ? (' [' + A.clsText(rs[0].cls) + ' · ' + rs[0].book + ' Ch ' + rs[0].ch + ']') : '';
        tipList.appendChild(h('li', null, h('b', null, A.nm(id) + ': '), L(G.c[id].tip), refStr ? h('span', { class: 'muted small' }, refStr) : null));
      }
    });
    tipSec.appendChild(tipList);
    sheet.appendChild(tipSec);

    sheet.appendChild(h('p', { class: 'muted small', style: 'margin:14px 0 0;border-top:1px solid var(--line);padding-top:8px' }, hi
      ? 'Pillalu गणित (pillalu.in) · मुफ़्त, ऑफ़लाइन NCERT गणित · कोई अंक नहीं, कोई रैंक नहीं।'
      : 'Pillalu Maths (pillalu.in) · Free, offline NCERT maths · No marks, no ranks, zero ads.'));
    el.appendChild(sheet);
  };

  /* ---------- 2-Minute Daily "Math Gym" (#/gym) — Cuemath mental fitness + Duolingo gentle combos, zero timer stress ---------- */
  /* attempt salts every draw so a locked Math.random (e2e / unlucky streak) still yields unique prompts. */
  function gymQ(cls, attempt) {
    var hi = MB.lang === 'hi';
    attempt = Math.max(0, attempt | 0);
    function rn(n, salt) { return (R(n) + attempt * 3 + (salt || 0)) % n; }
    function pick(a, salt) { return a[rn(a.length, salt || 0)]; }
    function makeOpts(ans, deltas) {
      var set = {}; set[String(ans)] = 1;
      var out = [ans];
      deltas.forEach(function (d) {
        var v = ans + d;
        if (out.length < 4 && !set[String(v)] && (ans >= 0 ? v >= 0 : true)) { set[String(v)] = 1; out.push(v); }
      });
      var k = 1;
      while (out.length < 4) { var v2 = ans + k++; if (!set[String(v2)]) { set[String(v2)] = 1; out.push(v2); } }
      return shuffle(out).map(String);
    }
    var a, b, ans, q, why;
    if (cls <= 2) {
      var mode = rn(3, 1);
      if (mode === 0) {
        a = 1 + rn(9, 2); ans = 10 - a;
        q = a + ' + ? = 10';
        why = hi ? a + ' और ' + ans + ' मिलकर 10 बनाते हैं।' : a + ' and ' + ans + ' make a friendly 10.';
      } else if (mode === 1) {
        a = 2 + rn(9, 3); ans = a * 2;
        q = (hi ? 'दोगुना करो: ' : 'Double: ') + a + ' + ' + a + ' = ?';
        why = hi ? a + ' का दोगुना ' + ans + ' होता है।' : 'Doubling ' + a + ' gives ' + ans + '.';
      } else {
        a = 6 + rn(12, 4); b = 2 + rn(7, 5); ans = a + b;
        q = a + ' + ' + b + ' = ?';
        why = hi ? a + ' से ' + b + ' आगे गिनने पर ' + ans + ' आता है।' : 'Counting ' + b + ' on from ' + a + ' lands on ' + ans + '.';
      }
      return { q: q, ans: String(ans), opts: makeOpts(ans, [1, -1, 2, -2, 3]), why: why };
    }
    if (cls <= 5) {
      var m3 = rn(4, 1);
      if (m3 === 0) {
        a = 3 + rn(9, 2); b = 3 + rn(9, 3);
        if (a === 7 && b === 6) b = 5;   /* avoid exact mult_tables probe 7 × 6 */
        if (a === 6 && b === 7) a = 5;
        ans = a * b;
        q = a + ' × ' + b + ' = ?';
        why = hi ? a + ' का पहाड़ा ' + b + ' बार = ' + ans + '।' : a + ' groups of ' + b + ' = ' + ans + '.';
      } else if (m3 === 1) {
        a = 2 + rn(8, 4); ans = 2 + rn(9, 5); b = a * ans;
        q = a + ' × ? = ' + b;
        why = hi ? b + ' ÷ ' + a + ' = ' + ans + '।' : b + ' ÷ ' + a + ' = ' + ans + '.';
      } else if (m3 === 2) {
        ans = 12 + rn(28, 6); a = ans * 2;
        q = (hi ? a + ' का आधा = ?' : 'Half of ' + a + ' = ?');
        why = hi ? a + ' ÷ 2 = ' + ans + '।' : a + ' ÷ 2 = ' + ans + '.';
      } else {
        a = 24 + rn(45, 7); b = 9 + rn(19, 8); ans = a + b;
        q = a + ' + ' + b + ' = ?';
        why = hi ? 'दहाई और इकाई अलग जोड़ो: ' + ans + '।' : 'Add tens, then ones: ' + ans + '.';
      }
      return { q: q, ans: String(ans), opts: makeOpts(ans, [a || 2, -(a || 2), 1, -1, 10, -10]), why: why };
    }
    if (cls <= 8) {
      var m6 = rn(4, 1);
      if (m6 === 0) {
        a = -(4 + rn(12, 2)); b = 5 + rn(16, 3); ans = a + b;
        q = '(' + a + ') + ' + b + ' = ?';
        why = hi ? 'संख्या रेखा पर ' + a + ' से ' + b + ' दाईं ओर चलो → ' + ans + '।' : 'Start at ' + a + ' on the number line and move +' + b + ' → ' + ans + '.';
        return { q: q, ans: String(ans), opts: makeOpts(ans, [-ans * 2 || 2, 2, -2, 4, -4]), why: why };
      } else if (m6 === 1) {
        a = 6 + rn(10, 4); ans = a * a;
        q = a + '² = ?';
        why = a + ' × ' + a + ' = ' + ans + '.';
        return { q: q, ans: String(ans), opts: makeOpts(ans, [a, -a, 2, -2, 10]), why: why };
      } else if (m6 === 2) {
        var pct = pick([10, 20, 25, 50], 5); b = pick([40, 60, 80, 100, 120, 200], 6); ans = (pct * b) / 100;
        q = pct + '% ' + (hi ? 'का ' : 'of ') + b + ' = ?';
        why = hi ? pct + '% = ' + pct + '/100, इसलिए (' + pct + ' × ' + b + ') ÷ 100 = ' + ans + '।' : pct + '% = ' + pct + '/100, so (' + pct + ' × ' + b + ') ÷ 100 = ' + ans + '.';
        return { q: q, ans: String(ans), opts: makeOpts(ans, [5, -5, 10, -10, 2]), why: why };
      } else {
        a = 2 + rn(7, 7); ans = 2 + rn(11, 8); b = a * ans;
        q = a + 'x = ' + b + ' → x = ?';
        why = hi ? 'दोनों तरफ़ ' + a + ' से भाग दो: ' + b + ' ÷ ' + a + ' = ' + ans + '।' : 'Divide both sides by ' + a + ': ' + b + ' ÷ ' + a + ' = ' + ans + '.';
        return { q: q, ans: String(ans), opts: makeOpts(ans, [1, -1, 2, -2, a]), why: why };
      }
    }
    var m9 = rn(4, 1);
    if (m9 === 0) {
      ans = 11 + rn(10, 2); a = ans * ans;
      q = '√' + a + ' = ?';
      why = ans + ' × ' + ans + ' = ' + a + '.';
      return { q: q, ans: String(ans), opts: makeOpts(ans, [1, -1, 2, -2]), why: why };
    } else if (m9 === 1) {
      /* Avoid tan 45° / sin 30° / cos 60° alone: secondary Class 10 practice asks those almost verbatim. */
      var trig = pick([['cos 30°', '√3/2'], ['sin 45°', '1/√2'], ['cos 45°', '1/√2'], ['tan 30°', '1/√3'], ['tan 60°', '√3'], ['cos 90°', '0']], 3);
      var trigOpts = shuffle([trig[1], '0', '1/2', '1', '√3/2', '1/√2', '1/√3', '√3'].filter(function (x, i, a) { return a.indexOf(x) === i; })).slice(0, 4);
      if (trigOpts.indexOf(trig[1]) < 0) trigOpts[0] = trig[1];
      return { q: trig[0] + ' = ?', ans: trig[1], opts: shuffle(trigOpts),
        why: hi ? 'मानक त्रिकोणमिति सारणी से: ' + trig[0] + ' = ' + trig[1] + '।' : 'From standard trig values: ' + trig[0] + ' = ' + trig[1] + '.' };
    } else if (m9 === 2) {
      a = 2 + rn(4, 4); b = 2 + rn(3, 5); ans = Math.pow(a, b);
      q = a + (b === 2 ? '²' : b === 3 ? '³' : '⁴') + ' = ?';
      why = hi ? a + ' को ' + b + ' बार गुणा करने पर ' + ans + ' आता है।' : 'Multiplying ' + a + ' by itself ' + b + ' times gives ' + ans + '.';
      return { q: q, ans: String(ans), opts: makeOpts(ans, [a, -a, 2, -2, a * 2]), why: why };
    } else {
      ans = 2 + rn(9, 6); a = 2 + rn(5, 7); b = 1 + rn(9, 8); var rhs = a * ans + b;
      q = a + 'x + ' + b + ' = ' + rhs + ' → x = ?';
      why = hi ? 'पहले ' + b + ' घटाओ (' + (rhs - b) + '), फिर ' + a + ' से भाग दो → ' + ans + '।' : 'Subtract ' + b + ' (' + (rhs - b) + '), then divide by ' + a + ' → ' + ans + '.';
      return { q: q, ans: String(ans), opts: makeOpts(ans, [1, -1, 2, -2]), why: why };
    }
  }

  V.gym = function (el) {
    var c = st().cls || 6, hi = MB.lang === 'hi', N = 8, k = 0, right = 0, combo = 0, bestCombo = 0, t0 = Date.now();
    var seen = {}, hist = [], viewIdx = -1, top = h('div', { class: 'jtop' }), body = h('div', { class: 'jbody' });
    el.appendChild(top); el.appendChild(body);
    function gymBack() {
      if (viewIdx > 0) reviewGym(viewIdx - 1);
      else if (viewIdx === 0) { if (history.length > 1) history.back(); else A.go('home'); }
      else if (hist.length > 0) reviewGym(hist.length - 1);
      else if (history.length > 1) history.back();
      else A.go('home');
    }
    function drawTop() {
      top.innerHTML = '';
      top.appendChild(h('button', { class: 'iconbtn', type: 'button', 'aria-label': hi ? 'पीछे' : 'Back', title: hi ? 'पीछे' : 'Back', onclick: gymBack }, '←'));
      top.appendChild(h('a', { class: 'iconbtn', href: '#/home', 'aria-label': t(W.home), title: t(W.home) }, '🏠'));
      top.appendChild(h('span', { class: 'jtitle' }, '🏋️ ' + (hi ? 'मैथ्स जिम · ' : 'Math Gym · ') + A.clsText(c)));
      top.appendChild(h('div', { class: 'tprog', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': N, 'aria-valuenow': k, 'aria-label': (k + 1) + ' / ' + N }, h('i', { style: 'width:' + Math.round(k / N * 100) + '%' })));
      if (S.scratchBtn) top.appendChild(S.scratchBtn());
    }
    function reviewGym(idx) {
      viewIdx = idx; drawTop(); body.innerHTML = '';
      var rec = hist[idx]; if (!rec) { ask(); return; }
      body.appendChild(h('p', { class: 'muted small center', style: 'margin:0 0 6px' }, (hi ? 'पिछला सवाल ' : 'Reviewing Q') + (idx + 1) + ' / ' + N));
      body.appendChild(h('div', { class: 'jqcard' }, h('p', { class: 'jsay', style: 'font-size:1.55rem;text-align:center' }, rec.q.q)));
      var opts = h('div', { class: 'jopts' });
      rec.q.opts.forEach(function (v) {
        var cls = 'jopt' + (String(v) === String(rec.q.ans) ? ' right' : String(v) === String(rec.picked) ? ' wrong' : '');
        opts.appendChild(h('button', { class: cls, type: 'button', disabled: 'disabled' }, v));
      });
      body.appendChild(opts);
      body.appendChild(h('p', { class: 'muted small center', style: 'margin:6px 0 0' }, '💡 ' + rec.q.why));
      body.appendChild(h('div', { class: 'row', style: 'margin-top:12px' },
        h('button', { class: 'btn', type: 'button', onclick: gymBack }, '← ' + (idx > 0 ? (hi ? 'पिछला सवाल' : 'Previous Q') : (hi ? 'वापस' : 'Back'))),
        h('button', { class: 'btn pri', type: 'button', onclick: function () { if (idx + 1 < hist.length) reviewGym(idx + 1); else { viewIdx = -1; if (k >= N) end(); else ask(); } } }, idx + 1 < hist.length ? (hi ? 'अगला →' : 'Next →') : (hi ? 'जारी रखो ▶' : 'Resume ▶'))));
    }
    function nextGymQ() {
      var q, key, n = 0;
      for (n = 0; n < 48; n++) {
        q = gymQ(c, n + Object.keys(seen).length * 7);
        key = String(q.q) + '|' + String(q.ans);
        if (!seen[key]) { seen[key] = 1; return q; }
      }
      /* Absolute fallback: never repeat even if every salted draw collides. */
      var i = Object.keys(seen).length + 2;
      q = { q: i + ' + ' + (i + 3) + ' = ?', ans: String(2 * i + 3), opts: makeOptsFallback(2 * i + 3), why: i + ' + ' + (i + 3) + ' = ' + (2 * i + 3) + '.' };
      seen[String(q.q) + '|' + q.ans] = 1;
      return q;
    }
    function makeOptsFallback(ans) {
      return [String(ans), String(ans + 1), String(ans - 1), String(ans + 2)];
    }
    function ask() {
      viewIdx = -1;
      if (S.clearScratch) S.clearScratch();
      drawTop(); body.innerHTML = '';
      var q = nextGymQ(), done = false;
      body.appendChild(h('p', { class: 'muted small center gym-qmeta', style: 'margin:0 0 6px' },
        (hi ? 'सवाल ' + (k + 1) + ' / ' + N + ' · अभी तक सही: ' + right : 'Question ' + (k + 1) + ' of ' + N + ' · Correct so far: ' + right)));
      if (combo >= 2) body.appendChild(h('div', { class: 'gym-combo pop' }, '🔥 ' + combo + (hi ? ' लगातार सही!' : ' in a row!')));
      body.appendChild(h('div', { class: 'jqcard' }, h('p', { class: 'jsay', style: 'font-size:1.55rem;text-align:center' }, q.q)));
      var opts = h('div', { class: 'jopts' }), feed = h('p', { class: 'jfeed', role: 'status', 'aria-live': 'polite' }), whyBox = h('p', { class: 'muted small center', style: 'margin:4px 0 0' }), wrap = h('div', { class: 'jnextwrap' }), btns = [];
      q.opts.forEach(function (v) {
        var b = h('button', { class: 'jopt', type: 'button', onclick: function () {
          if (done) return; done = true;
          var ok = String(v) === String(q.ans);
          if (ok) {
            right++; combo++; if (combo > bestCombo) bestCombo = combo;
            b.classList.add('right'); feed.className = 'jfeed good';
            feed.textContent = combo >= 3 ? (hi ? '🔥 लगातार ' + combo + ' सही!' : '🔥 ' + combo + ' in a row! Sharp!') : t(W.right);
            sfx('good');
          } else {
            combo = 0; b.classList.add('wrong'); feed.className = 'jfeed try'; sfx('bad');
            btns.forEach(function (x) { if (String(x[1]) === String(q.ans)) x[0].classList.add('right', 'reveal'); });
            feed.textContent = t(W.wrong, { a: q.ans });
          }
          whyBox.textContent = '💡 ' + q.why;
          hist.push({ q: q, picked: v, ok: ok });
          btns.forEach(function (x) { x[0].disabled = true; });
          setTimeout(function () {
            wrap.appendChild(h('button', { class: 'btn pri block jnext', type: 'button', onclick: function () { k++; if (k >= N) end(); else ask(); } }, t(k >= N - 1 ? W.finish : W.next2)));
          }, 260);
        } }, v);
        btns.push([b, v]); opts.appendChild(b);
      });
      body.appendChild(opts); body.appendChild(whyBox); body.appendChild(S.dock(feed, wrap));
    }
    function end() {
      k = N; drawTop(); body.innerHTML = '';
      var secs = Math.max(5, Math.round((Date.now() - t0) / 1000));
      if (A.addMinutes) A.addMinutes(2);
      A.save(); sfx('win');
      var level = right >= 7 ? (hi ? 'मज़बूत (Proficient)' : 'Proficient') : right >= 5 ? (hi ? 'परिचित (Familiar)' : 'Familiar') : (hi ? 'शुरुआत (Attempted)' : 'Attempted');
      var nudge = right >= 7
        ? (hi ? 'शानदार लय! कल फिर 2 मिनट दो।' : 'Great rhythm — come back tomorrow for another 2 minutes.')
        : (hi ? 'टिप: एक और सेट खेलो जब तक यह आसान और मज़बूत न लगे।' : 'Tip: play one more set until this feels fluent — depth beats rushing ahead.');
      body.appendChild(h('div', { class: 'card jend' },
        h('div', { class: 'tbig', 'aria-hidden': 'true' }, right >= 6 ? '🏋️' : '💪'),
        h('h1', null, t(W.score, { a: right, b: N })),
        h('p', { class: 'badge', style: 'display:inline-block;margin:4px 0 8px' }, level),
        h('p', { class: 'muted' }, (hi ? 'समय: ' + secs + ' सेकंड · सबसे लंबी लय: ' + bestCombo : 'Pace: ' + secs + 's · Best streak: ' + bestCombo + ' in a row')),
        h('p', { class: 'muted small' }, nudge)));
      body.appendChild(h('button', { class: 'btn pri block', type: 'button', onclick: function () { A.route(); } }, '↻ ' + (hi ? (right < 7 ? 'मज़बूती तक एक और सेट' : 'एक और सेट करें') : (right < 7 ? 'One more set for fluency' : 'Play another 2-min set'))));
      body.appendChild(h('a', { class: 'btn block', style: 'margin-top:8px', href: '#/practice' }, hi ? '← अभ्यास पर वापस' : '← Back to Practice'));
    }
    ask();
  };

  /* ---------- Open Maths Playground (#/playground) — Interactive Fraction Wall (Mathigon Polypad style) + All Labs ---------- */
  V.playground = function (el) {
    var hi = MB.lang === 'hi';
    el.appendChild(h('div', { class: 'row', style: 'margin:0 0 8px;align-items:center' },
      h('button', { class: 'btn sm', style: 'flex:none', type: 'button', onclick: function () { if (history.length > 1) history.back(); else A.go('home'); } }, hi ? '← पीछे' : '← Back'),
      h('a', { class: 'btn sm', style: 'flex:none', href: '#/home' }, hi ? '🏠 होम' : '🏠 Home'),
      h('h1', { style: 'margin:0;font-size:1.35rem' }, '🧱 ' + (hi ? 'मैथ्स प्लेग्राउंड' : 'Maths Playground'))));
    el.appendChild(h('p', { class: 'muted small', style: 'margin:0 0 12px' }, hi
      ? 'कोई भी टुकड़े छुओ, तुलना करो और पैटर्न खुद खोजो — कोई अंक या दबाव नहीं।'
      : 'Tap any fraction tiles to compare sizes and discover equivalent fractions — open sandbox, zero pressure.'));

    /* Interactive Fraction Wall */
    var DENS = [1, 2, 3, 4, 5, 6, 8, 10, 12];
    var COLS = ['#4F46E5', '#0284C7', '#0D9488', '#16A34A', '#CA8A04', '#EA580C', '#E11D48', '#9333EA', '#2563EB'];
    var active = {};   // key "d:i" -> true
    var readEl = h('div', { class: 'fw-read' });
    var wall = h('div', { class: 'fwall' });

    function gcd(a, b) { return b ? gcd(b, a % b) : a; }
    function updateRead() {
      var num = 0, den = 120, parts = [];
      DENS.forEach(function (d) {
        var cnt = 0;
        for (var i = 0; i < d; i++) if (active[d + ':' + i]) cnt++;
        if (cnt) { parts.push(cnt + '/' + d); num += cnt * (den / d); }
      });
      if (!parts.length) {
        readEl.innerHTML = hi ? 'नीचे किसी भी पट्टी को छुओ और जोड़ देखो!' : 'Tap any tiles below to compare lengths and see their total!';
        return;
      }
      var g = gcd(num, den), sn = num / g, sd = den / g;
      var dec = (num / den).toFixed(2).replace(/\.?0+$/, '');
      var pct = Math.round((num / den) * 100);
      readEl.innerHTML = '<b>' + parts.join(' + ') + ' = ' + (sd === 1 ? sn : sn + '/' + sd) + '</b>' +
        ' <span class="muted small">(' + dec + ' · ' + pct + '%)</span>';
    }
    DENS.forEach(function (d, ri) {
      var row = h('div', { class: 'fw-row' });
      for (var i = 0; i < d; i++) (function (d, i) {
        var key = d + ':' + i;
        var tile = h('button', { class: 'fw-tile', type: 'button', style: '--fwc:' + COLS[ri], onclick: function () {
          active[key] = !active[key];
          tile.classList.toggle('on', !!active[key]);
          sfx('tap'); updateRead();
        } }, d === 1 ? '1' : '1/' + d);
        row.appendChild(tile);
      })(d, i);
      wall.appendChild(row);
    });
    updateRead();
    el.appendChild(h('div', { class: 'card' },
      h('div', { class: 'row', style: 'margin:0 0 8px;align-items:center' },
        h('h2', { style: 'margin:0;flex:1' }, hi ? 'भिन्न दीवार (Fraction Wall)' : 'Interactive Fraction Wall'),
        h('button', { class: 'btn sm', style: 'flex:none', type: 'button', onclick: function () {
          active = {}; var ts = wall.querySelectorAll('.fw-tile.on');
          for (var j = 0; j < ts.length; j++) ts[j].classList.remove('on');
          updateRead();
        } }, hi ? 'साफ़ करें' : 'Clear')),
      readEl, wall));

    /* All 9 Interactive Labs in one open grid */
    var labs = Object.keys(LAB_CH).map(find).filter(Boolean);
    if (labs.length) {
      el.appendChild(h('h2', { class: 'mgroup' }, hi ? '👆 सभी इंटरैक्टिव गणित लैब्स' : '👆 All Interactive Maths Labs'));
      var lg = h('div', { class: 'pgrid' });
      labs.forEach(function (x) {
        lg.appendChild(h('a', { class: 'pgame', href: '#/' + x.learn },
          h('span', { class: 'e', 'aria-hidden': 'true' }, LAB_CH[x.id]),
          h('span', { class: 't' }, L(x.t)),
          h('span', { class: 'muted small' }, A.clsText(x.cls))));
      });
      el.appendChild(lg);
    }
  };

  /* ---------- Standards Pages: About Pillalu (#/about), Disclaimer (#/disclaimer), Privacy Policy (#/privacy) ---------- */
  function legalBack() {
    var hi = MB.lang === 'hi';
    return h('button', {
      class: 'back', type: 'button', style: 'margin:0 0 10px',
      onclick: function () { if (history.length > 1) history.back(); else A.go('home'); }
    }, hi ? '← वापस' : '← Back');
  }
  function legalNav(active) {
    var hi = MB.lang === 'hi';
    return h('div', { class: 'chips', style: 'margin:0 0 14px' },
      h('a', { class: 'chip' + (active === 'about' ? ' on' : ''), href: '#/about', style: 'text-decoration:none' }, hi ? 'ℹ️ हमारे बारे में' : 'ℹ️ About'),
      h('a', { class: 'chip' + (active === 'privacy' ? ' on' : ''), href: '#/privacy', style: 'text-decoration:none' }, hi ? '🛡️ गोपनीयता नीति' : '🛡️ Privacy Policy'),
      h('a', { class: 'chip' + (active === 'disclaimer' ? ' on' : ''), href: '#/disclaimer', style: 'text-decoration:none' }, hi ? '⚖️ अस्वीकरण' : '⚖️ Disclaimer'));
  }

  V.about = function (el) {
    var hi = MB.lang === 'hi';
    el.appendChild(legalBack());
    el.appendChild(legalNav('about'));
    el.appendChild(h('div', { class: 'card legal-hero' },
      h('img', { src: 'icons/icon.svg', class: 'legal-logo', alt: 'Pillalu logo' }),
      h('div', { class: 'grow' },
        h('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px' },
          h('span', { class: 'badge cls' }, 'PILLALU.IN'),
          h('span', { class: 'subj-pill' }, hi ? 'गणित + विज्ञान · लाइव' : 'Maths + Science · Live')),
        h('h1', { style: 'margin:4px 0 4px' }, 'Pillalu'),
        h('p', { class: 'muted', style: 'margin:0' }, hi
          ? '"पिल्ललु" (Pillalu) का अर्थ तेलुगु में "बच्चे" होता है — भारत के हर बच्चे के लिए मुफ़्त, शांत और ऑफ़लाइन NCERT ब्रिज-मैपिंग मंच। अभी गणित (कक्षा 1–10) और विज्ञान (कक्षा 6–10) लाइव हैं; आगे अंग्रेज़ी और सामाजिक विज्ञान जुड़ेंगे।'
          : '"Pillalu" means "children" in Telugu — an independent, free-forever NCERT concept bridge-mapping platform for Indian kids. Maths (Classes 1–10) and Science (Classes 6–10) are live now, with English and Social Science coming next.'))));

    el.appendChild(h('div', { class: 'card legal-card' },
      h('h2', { style: 'margin-top:0' }, hi ? 'Pillalu पर विषय' : 'Subjects on Pillalu'),
      h('div', { class: 'subj-grid' },
        h('a', { class: 'subj-chip live', href: '#/home', style: 'text-decoration:none;color:inherit' },
          h('span', { class: 'subj-ico', 'aria-hidden': 'true' }, '📐'),
          h('div', { class: 'grow' },
            h('b', null, hi ? 'गणित (Maths)' : 'Maths'),
            h('span', { class: 'muted small' }, hi ? 'कक्षा 1–10 · NCERT · लाइव' : 'Classes 1–10 · NCERT · Live Now'))),
        h('a', { class: 'subj-chip live', href: '#/science', style: 'text-decoration:none;color:inherit' },
          h('span', { class: 'subj-ico', 'aria-hidden': 'true' }, '🔬'),
          h('div', { class: 'grow' },
            h('b', null, hi ? 'विज्ञान (Science)' : 'Science'),
            h('span', { class: 'muted small' }, hi ? 'कक्षा 6–10 · लाइव प्रयोगशाला' : 'Classes 6–10 · Live Labs & Bridges'))),
        h('div', { class: 'subj-chip upcoming' },
          h('span', { class: 'subj-ico', 'aria-hidden': 'true' }, '📖'),
          h('div', { class: 'grow' },
            h('b', null, hi ? 'अंग्रेज़ी (English)' : 'English'),
            h('span', { class: 'muted small' }, hi ? 'जल्द आ रहा है' : 'Coming soon'))),
        h('div', { class: 'subj-chip upcoming' },
          h('span', { class: 'subj-ico', 'aria-hidden': 'true' }, '🌍'),
          h('div', { class: 'grow' },
            h('b', null, hi ? 'सामाजिक विज्ञान' : 'Social Science'),
            h('span', { class: 'muted small' }, hi ? 'जल्द आ रहा है' : 'Coming soon'))))));

    el.appendChild(h('div', { class: 'card legal-card' },
      h('h2', { style: 'margin-top:0' }, hi ? 'हमने Pillalu क्यों बनाया?' : 'Why we built Pillalu'),
      h('p', { style: 'margin:0' }, hi
        ? 'हर विषय — चाहे गणित हो या विज्ञान — एक ज़ंजीर की तरह है। जब कक्षा 7 या 10 के किसी विद्यार्थी को भिन्न, समीकरण, प्रकाश या परमाणु कठिन लगते हैं, तो असली कमी अक्सर पिछली कक्षा के किसी पुराने विचार में छिपी होती है। Pillalu वही छिपी कड़ी (ब्रिज) ढूँढता है और उसे चित्रों, प्रयोगों और शांत अभ्यास से पक्का करता है।'
        : 'Every NCERT subject — Maths, Science, and beyond — is a chain. When a Class 7 or Class 10 student struggles with fractions, equations, circuits, or atoms, the real gap often sits quietly in an earlier class. Pillalu maps that prerequisite bridge and rebuilds it visually — step by step, without marks or judgement.')));

    var pillars = hi ? [
      ['🌱', 'हमेशा के लिए मुफ़्त', 'कोई सब्सक्रिप्शन नहीं, कोई लॉक किए गए अध्याय नहीं, कोई विज्ञापन नहीं।'],
      ['🧠', 'शोध-आधारित शिक्षा', 'कॉग्निटिव लोड थ्योरी, CRA (ठोस → चित्र → प्रतीक), स्पेस्ड रिव्यू और तनाव-मुक्त फीडबैक पर आधारित।'],
      ['📵', 'ऑफ़लाइन-फर्स्ट PWA', 'एक बार खुलने के बाद बिना इंटरनेट या धीमे 2G/3G नेटवर्क पर भी सहजता से चलता है।'],
      ['🇮🇳', 'द्विभाषी और NCERT संरेखित', 'कक्षा 1–10 (गणित प्रकाश, गणित मंजरी, मैथ्स मेला) के लिए अंग्रेज़ी और हिंदी में तैयार।']
    ] : [
      ['🌱', 'Free Forever, Non-Commercial', 'Zero paywalls, zero subscriptions, zero ads, and zero manipulative streaks or hearts lockouts.'],
      ['🧠', 'Grounded in Cognitive Research', 'Built on Concrete-Representational-Abstract (CRA), Cognitive Load Theory, spaced retrieval, and anti-anxiety warm feedback.'],
      ['📵', 'Offline-First Everywhere', 'Designed for real Indian phones and shared family laptops — installs as a PWA and works smoothly offline.'],
      ['🇮🇳', 'Bilingual & NCERT-Aligned', 'English and Hindi learning across Classes 1–10 (Joyful Maths, Maths Mela, Ganita Prakash, Ganita Manjari & Class 10).']
    ];
    var grid = h('div', { class: 'legal-grid' });
    pillars.forEach(function (p) {
      grid.appendChild(h('div', { class: 'card legal-card' },
        h('div', { style: 'font-size:1.6rem;margin-bottom:6px', 'aria-hidden': 'true' }, p[0]),
        h('h3', { style: 'margin:0 0 4px' }, p[1]),
        h('p', { class: 'muted small', style: 'margin:0' }, p[2])));
    });
    el.appendChild(grid);

    el.appendChild(h('div', { class: 'card legal-card' },
      h('h2', { style: 'margin-top:0' }, hi ? 'निर्माता और संपर्क' : 'Creator & Contact'),
      h('p', { style: 'margin:0 0 8px' }, hi
        ? 'Pillalu (pillalu.in) एक स्वतंत्र भारतीय शिक्षा पहल है, जिसे माता-पिता, शिक्षकों और विद्यार्थियों की मदद के लिए बनाया गया है।'
        : 'Pillalu (pillalu.in) is an independent Indian educational initiative crafted to help students, parents, and teachers close foundational learning gaps peacefully.'),
      h('p', { class: 'muted small', style: 'margin:0' }, hi
        ? 'वेबसाइट: https://pillalu.in · अस्वीकरण और गोपनीयता नीति ऊपर दिए गए टैब में पढ़ें।'
        : 'Website: https://pillalu.in · Read our Privacy Policy and Disclaimer using the tabs above.')));
  };

  V.disclaimer = function (el) {
    var hi = MB.lang === 'hi';
    el.appendChild(legalBack());
    el.appendChild(legalNav('disclaimer'));
    el.appendChild(h('div', { class: 'card legal-card' },
      h('h1', null, hi ? '⚖️ अस्वीकरण और NCERT सूचना' : '⚖️ Disclaimer & Legal Notice'),
      h('p', { class: 'muted small' }, hi ? 'अंतिम अद्यतन: दिसंबर 2026 · pillalu.in' : 'Last updated: December 2026 · pillalu.in'),

      h('h2', null, hi ? '1. स्वतंत्र शैक्षिक पहल (NCERT / CBSE से संबद्ध नहीं)' : '1. Independent Educational Initiative (No Official Affiliation)'),
      h('p', null, hi
        ? 'Pillalu (pillalu.in) एक स्वतंत्र, गैर-व्यावसायिक और मुफ़्त शैक्षिक वेबसाइट है। यह NCERT (राष्ट्रीय शैक्षिक अनुसंधान और प्रशिक्षण परिषद), CBSE, शिक्षा मंत्रालय या भारत सरकार से किसी भी प्रकार से संबद्ध, अनुमोदित या प्रायोजित नहीं है।'
        : 'Pillalu (pillalu.in) is an independent, non-commercial, free educational resource. It is NOT affiliated with, endorsed by, sponsored by, or officially connected to NCERT, CBSE, the Ministry of Education, or any government body.'),

      h('h2', null, hi ? '2. NCERT पाठ्यपुस्तक संदर्भ और बाहरी लिंक' : '2. NCERT Textbooks, Chapter Titles & External Links'),
      h('p', null, hi
        ? 'इस ऐप में दिखाए गए पाठ्यपुस्तकों के नाम, अध्याय संरचना और बाहरी PDF लिंक सीधे आधिकारिक ncert.nic.in पोर्टल की ओर ले जाते हैं। कक्षा 9–12 पर Exam Prep Karo का लिंक शिक्षा मंत्रालय की आधिकारिक साइट (examprepkaro.education.gov.in) खोलता है — हम उसे ऐप में एम्बेड नहीं करते। सभी आधिकारिक NCERT पाठ्यपुस्तकों और PDF फ़ाइलों का संपूर्ण कॉपीराइट और स्वामित्व केवल NCERT के पास है।'
        : 'Textbook titles, chapter structures, and external PDF links are provided strictly for student convenience and link directly to official ncert.nic.in resources. On Classes 9–12, the Exam Prep Karo button opens the Ministry of Education site (examprepkaro.education.gov.in) in a new tab — we do not embed or host their content. All copyrights and intellectual property rights to official NCERT textbooks belong exclusively to NCERT.'),

      h('h2', null, hi ? '3. केवल सहायक अध्ययन सामग्री' : '3. Supplementary Educational Use & Accuracy'),
      h('p', null, hi
        ? 'हमने सभी प्रश्नों, व्याख्याओं और हिंदी-अंग्रेज़ी अनुवाद की शुद्धता सुनिश्चित करने का पूरा प्रयास किया है। फिर भी, Pillalu स्कूल की पढ़ाई, शिक्षकों के मार्गदर्शन और आधिकारिक पाठ्यपुस्तकों का केवल एक सहायक साधन है — किसी औपचारिक परीक्षा या मूल्यांकन का विकल्प नहीं।'
        : 'While every effort is made to verify accuracy, bilingual clarity, and syllabus alignment, Pillalu is provided strictly as a supplementary learning aid alongside school teachers and official textbooks — not as a replacement for formal instruction or examinations.'),

      h('h2', null, hi ? '4. माप और डैशबोर्ड (संचालक)' : '4. Measurement & Owner Dashboard'),
      h('p', null, hi
        ? 'Pillalu अपने सर्वर पर केवल गुमनाम गिनती (/c) रखता है: क्या हुआ, कौन नहीं — कोई ID, कुकी या पता नहीं। यह विज्ञापन या Google Analytics नहीं है। संचालक केवल कुल संख्याएँ देखता है (पासवर्ड वाला पेज, बच्चे या अभिभावक मेनू में नहीं)। विवरण गोपनीयता नीति में है।'
        : 'Pillalu keeps only anonymous counts (/c) on its own server: what happened, never who — no id, cookie or address. This is not advertising or Google Analytics. The owner sees totals only, on a password-protected page that is not in the child or parent menus. Details are in the Privacy Policy.'),

      h('h2', null, hi ? '5. कोई वारंटी नहीं' : '5. Limitation of Liability'),
      h('p', { style: 'margin:0' }, hi
        ? 'यह सेवा "जैसी है" (as-is) के आधार पर पूरी तरह मुफ़्त उपलब्ध कराई जाती है। वेबसाइट के उपयोग या बाहरी वेबसाइटों (जैसे ncert.nic.in या examprepkaro.education.gov.in) की उपलब्धता से होने वाली किसी भी प्रत्यक्ष या अप्रत्यक्ष हानि के लिए Pillalu उत्तरदायी नहीं होगा।'
        : 'This platform is provided free of charge on an "as-is" and "as-available" basis without warranties of any kind. Pillalu is not responsible for the availability or content of external websites linked from the app (such as ncert.nic.in or examprepkaro.education.gov.in).')));
  };

  V.privacy = function (el) {
    var hi = MB.lang === 'hi';
    el.appendChild(legalBack());
    el.appendChild(legalNav('privacy'));
    el.appendChild(h('div', { class: 'card legal-card' },
      h('h1', null, hi ? '🛡️ गोपनीयता नीति और बाल सुरक्षा' : '🛡️ Privacy Policy & Child Safety'),
      h('p', { class: 'muted small' }, hi ? 'अंतिम अद्यतन: दिसंबर 2026 · pillalu.in' : 'Last updated: December 2026 · pillalu.in'),

      h('h2', null, hi ? '1. संक्षेप में (माता-पिता के लिए)' : '1. Plain-Language Summary for Parents'),
      h('ul', { class: 'print-list' },
        h('li', null, hi ? 'बच्चे की सारी प्रगति (तारे, अध्याय, उपनाम, कक्षा) केवल आपके अपने फ़ोन या कंप्यूटर के ब्राउज़र (localStorage) में रहती है।' : 'All learning progress (stars, chapters, optional nickname, class) stays strictly on your own phone or computer in browser localStorage.'),
        h('li', null, hi ? 'कोई विज्ञापन नहीं, कोई Google/Meta एनालिटिक्स नहीं, कोई ट्रैकिंग कुकी नहीं, कोई बाहरी विज्ञापन स्क्रिप्ट नहीं।' : 'Zero ads, zero Google/Meta analytics, zero tracking cookies, and zero third-party ad scripts.'),
        h('li', null, hi ? 'केवल गुमनाम गिनती (/c): क्या हुआ, कौन नहीं। फ़ोन दिन में एक बार "आज आया" भेजता है, बिना किसी ID के, ताकि हम कुल आगंतुक गिन सकें। Do Not Track चालू हो तो कुछ नहीं भेजा जाता।' : 'Anonymous counts only (/c): what happened, never who. Once a day the phone sends one id-free "here today" ping so we can count visitors in total. Nothing is sent when Do Not Track / Global Privacy Control is on.'),
        h('li', null, hi ? 'कुकी सहमति पॉपअप नहीं: हम एनालिटिक्स कुकी नहीं लगाते। प्रगति localStorage में रहती है ताकि ऐप उसी फ़ोन पर चले।' : 'No cookie-consent popup: we do not set analytics cookies. Progress stays in localStorage so the app can work on that phone offline.'),
        h('li', null, hi ? 'हम किसी भी बच्चे का ईमेल, फ़ोन नंबर, फ़ोटो, पता या लोकेशन नहीं माँगते और न ही सर्वर पर स्टोर करते हैं।' : 'We do not collect, transmit, or store any child’s email, phone number, photo, address, or location on our servers.')),

      h('h2', null, hi ? '2. डेटा डिवाइस से कब बाहर जाता है?' : '2. When Information Leaves Your Device'),
      h('p', null, hi
        ? 'सीखने की प्रगति सर्वर पर नहीं जाती। स्वतः: केवल गुमनाम /c पिंग हमारे अपने सर्वर पर। आपकी क्रिया से: (क) WhatsApp पर साझा, (ख) बैकअप कोड कॉपी, (ग) ncert.nic.in PDF, (घ) Exam Prep Karo।'
        : 'Learning progress does not go to our servers. Automatically: anonymous /c pings only, to our own server. By your action: (a) WhatsApp share, (b) copy backup code, (c) ncert.nic.in PDF, (d) Exam Prep Karo.'),

      h('h2', null, hi ? '3. बाल डेटा सुरक्षा (भारत का DPDP अधिनियम)' : '3. Children’s Privacy (India DPDP Act Aligned)'),
      h('p', null, hi
        ? 'भारत में 18 वर्ष से कम आयु के सभी उपयोगकर्ता बच्चे माने जाते हैं। प्रगति डिवाइस पर रहती है; माप में कोई नाम, खाता या ID नहीं है, इसलिए किसी बच्चे को ट्रैक नहीं किया जा सकता। भविष्य के क्लाउड अभिभावक खातों से पहले स्पष्ट अभिभावक सहमति ली जाएगी।'
        : 'Under India’s DPDP framework, everyone under 18 is a child. Progress stays on-device; measurements carry no name, account or id, so no child can be tracked. If cloud parent accounts arrive later, verifiable parental consent will come first.'),

      h('h2', null, hi ? '4. अपना डेटा कभी भी हटाएँ' : '4. Full Control & One-Tap Deletion'),
      h('p', null, hi
        ? 'आप 👪 परिवार (Family) टैब में जाकर एक क्लिक में इस डिवाइस पर सहेजी गई सारी प्रगति और प्रोफ़ाइल हमेशा के लिए मिटा सकते हैं, या अपने ब्राउज़र की साइट-डेटा सेटिंग्स से pillalu.in का डेटा साफ़ कर सकते हैं।'
        : 'You can erase all saved progress and profiles from this device in one tap inside the 👪 Family tab, or clear site data for pillalu.in in your browser settings at any time.'),

      h('h2', null, hi ? '5. कुकी सहमति' : '5. Cookie Consent'),
      h('p', { style: 'margin:0' }, hi
        ? 'हम एनालिटिक्स/विज्ञापन कुकी नहीं लगाते, इसलिए कुकी सहमति पॉपअप नहीं दिखाते। ब्राउज़र में Do Not Track या Global Privacy Control चालू करने पर /c गिनती बंद रहेगी।'
        : 'We do not set analytics or advertising cookies, so we do not show a cookie-consent popup. Turn on Do Not Track or Global Privacy Control in the browser to keep /c counts silent.')));
  };
})();
