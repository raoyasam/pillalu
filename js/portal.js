/* Pillalu Multi-Subject Portal (/) & Dedicated Maths Class Pages (/maths/class1..class10).
   Positions Pillalu as the overall NCERT bridge-mapping learning platform for Indian kids across all subjects. */
(function () {
  'use strict';
  var MB = window.MB, A = MB && MB.app;
  if (!MB || !A) return;
  var h = MB.h, L = MB.L, V = A.VIEWS;

  function hi() { return MB.lang === 'hi'; }
  function T(en, hText) { return MB.T ? MB.T(en, hText) : (hi() ? hText : en); }

  /* ===================== 1. MULTI-SUBJECT PORTAL HOME (/) ===================== */
  V.portal = function (el) {
    var st = A.st();
    el.appendChild(h('div', { class: 'portal-intro' },
      h('h1', null, T('What will you learn today?', 'आज क्या सीखेंगे?')),
      h('p', { class: 'muted' }, T('Classes 1–10 · Free · No sign-in', 'कक्षा 1–10 · मुफ़्त · बिना लॉगिन'))));

    // Returning learner resume banner — ONLY shown when the learner actually opened a chapter/lab in a previous session (never on first visit!)
    var lu = !st.demo && st.lastUsed && st.lastUsed.url && st.lastUsed.title ? st.lastUsed : null;
    // Only resume routes written by the lesson and science views.
    if (lu && typeof lu.title === 'string' && typeof lu.url === 'string' &&
        /^(?:#\/(?:lesson|mlearn|mplay|play)|\/science\/class(?:[1-9]|10))\/[\w-]+$/.test(lu.url)) {
      var resCard = h('div', { class: 'card portal-resume' },
        h('div', { class: 'grow' },
          h('b', null, '👋 ' + (st.name ? T('Welcome back, ' + st.name + '!', 'वापस स्वागत है, ' + st.name + '!') : T('Continue where you left off', 'जहाँ छोड़ा था वहाँ से जारी रखें'))),
          h('p', { class: 'muted small', style: 'margin:2px 0 0' }, (lu.subj === 'science' ? '🔬 ' : '📐 ') + (lu.cls ? T('Class ' + lu.cls + ' · ', 'कक्षा ' + lu.cls + ' · ') : '') + lu.title)),
        h('div', { class: 'row wrap', style: 'gap:8px;align-items:center' },
          h('a', { class: 'btn sm ' + (lu.subj === 'science' ? 'sci-btn' : 'pri'), href: lu.url }, '▶ ' + T('Resume →', 'जारी रखें →')),
          h('button', {
            class: 'iconbtn', type: 'button', 'aria-label': T('Dismiss', 'हटाएँ'), title: T('Dismiss', 'हटाएँ'),
            onclick: function () { delete st.lastUsed; A.save(); if (resCard.parentNode) resCard.parentNode.removeChild(resCard); }
          }, '✕')));
      el.appendChild(resCard);
    }

    var subjects = h('nav', { class: 'portal-subj-grid', 'aria-label': T('Subjects', 'विषय') });
    function subject(path, icon, title, hint) {
      subjects.appendChild(h('a', { class: 'portal-subj-card p-' + path, href: '/' + path },
        h('span', { class: 'portal-subj-ico', 'aria-hidden': 'true' }, icon),
        h('strong', null, title), h('span', { class: 'muted small' }, hint)));
    }
    subject('maths', '📐', T('Maths', 'गणित'), T('Games & practice', 'खेल और अभ्यास'));
    subject('science', '🔬', T('Science', 'विज्ञान'), T('Virtual labs', 'आभासी प्रयोगशाला'));
    subject('english', '📖', T('English', 'अंग्रेज़ी'), T('Read & write', 'पढ़ें और लिखें'));
    subject('lifeskills', '💛', T('Life Skills', 'जीवन कौशल'), T('Calm Corner', 'शांत कोना'));
    el.appendChild(subjects);

    var clsCard = h('section', { class: 'portal-classes' },
      h('h2', null, T('Go to your class', 'अपनी कक्षा चुनें')));
    var seg = h('div', { class: 'seg', role: 'group', 'aria-label': T('Subject', 'विषय') });
    var clsGrid = h('div', { class: 'sci-cls-strip' });
    function selectSubject(path) {
      // Keep both controls mounted so keyboard focus survives switching.
      Array.prototype.forEach.call(seg.children, function (btn) {
        var active = btn.value === path;
        btn.classList.toggle('on', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      clsGrid.textContent = '';
      for (var c = 1; c <= 10; c++) {
        clsGrid.appendChild(h('a', {
          class: 'sci-cls-pill', href: '/' + path + '/class' + c,
          'aria-label': T('Class ' + c, 'कक्षा ' + c)
        }, String(c)));
      }
    }
    function picker(path, label) {
      seg.appendChild(h('button', { class: 'chip', type: 'button', value: path,
        onclick: function () { selectSubject(path); } }, label));
    }
    picker('maths', T('Maths', 'गणित'));
    picker('science', T('Science', 'विज्ञान'));
    selectSubject('maths');
    clsCard.appendChild(seg);
    clsCard.appendChild(clsGrid);
    el.appendChild(clsCard);
    if (MB.delight && MB.delight.motivationCard) el.appendChild(MB.delight.motivationCard());

    // How Pillalu Bridges Work
    el.appendChild(h('div', { class: 'card portal-how', style: 'margin-top:16px' },
      h('h2', { style: 'margin-top:0' }, '🌉 ' + T('How Pillalu works', 'पिल्ललु कैसे काम करता है')),
      h('div', { class: 'portal-steps' },
        h('div', { class: 'portal-step' },
          h('span', { class: 'badge cls' }, '1'),
          h('b', null, T('Trace the Real Gap', 'असली कमी पहचानें')),
          h('p', { class: 'muted small' }, T('Every Class 6–10 topic links straight back to the Class 1–5 foundation it depends on.', 'कक्षा 6–10 का हर विषय कक्षा 1–5 की नींव से जुड़ा है।'))),
        h('div', { class: 'portal-step' },
          h('span', { class: 'badge cls' }, '2'),
          h('b', null, T('Touch & Experiment', 'छूकर प्रयोग करें')),
          h('p', { class: 'muted small' }, T('30 live interactive SVG labs & sandboxes across Maths & Science — kids learn by doing.', 'गणित और विज्ञान में 30 लाइव SVG लैब्स — बच्चे खुद करके सीखते हैं।'))),
        h('div', { class: 'portal-step' },
          h('span', { class: 'badge cls' }, '3'),
          h('b', null, T('Calm, Private, Offline', 'शांत, सुरक्षित, ऑफ़लाइन')),
          h('p', { class: 'muted small' }, T('Zero ads, zero phone-number login, works even on village 2G or Airplane Mode.', 'बिना विज्ञापन, बिना लॉगिन — ऑफ़लाइन भी पूरा काम करता है।'))))));

    // Footer links
    el.appendChild(h('div', { class: 'set-legal', style: 'margin-top:18px;justify-content:center' },
      h('a', { href: '/about' }, T('About Pillalu', 'पिल्ललु के बारे में')),
      h('span', { 'aria-hidden': 'true' }, '·'),
      h('a', { href: '/privacy' }, T('Privacy Policy', 'गोपनीयता नीति')),
      h('span', { 'aria-hidden': 'true' }, '·'),
      h('a', { href: '/disclaimer' }, T('Disclaimer', 'अस्वीकरण'))));
  };

  /* ===================== 2. DEDICATED MATHS CLASS PAGE (/maths/class1..class10) ===================== */
  V.mathsclass = function (el, args) {
    var clsNum = parseInt((args && args[0]) || '6', 10);
    if (!(clsNum >= 1 && clsNum <= 10)) clsNum = 6;

    var books = (A.D && A.D.ncert && A.D.ncert.books) || [];
    var book = books.filter(function (b) { return b.cls === clsNum; })[0];
    var concepts = (A.D && A.D.concepts && A.D.concepts.concepts) || [];
    var matchingCon = concepts.filter(function (c) {
      return c.cls === clsNum || (Array.isArray(c.classes) && c.classes.indexOf(clsNum) >= 0);
    });

    // Hero
    var strip = h('div', { class: 'sci-cls-strip', style: 'margin-top:12px' });
    for (var c = 1; c <= 10; c++) {
      strip.appendChild(h('a', { class: 'sci-cls-pill' + (c === clsNum ? ' on' : ''), href: '/maths/class' + c }, T('Class ' + c, 'कक्षा ' + c)));
    }

    el.appendChild(h('div', { class: 'card portal-hero' },
      h('div', { class: 'sci-crumb' },
        h('a', { href: '/' }, '🏠 Pillalu'),
        h('span', null, '›'),
        h('a', { href: '/maths' }, T('Maths', 'गणित')),
        h('span', null, '›'),
        h('span', null, T('Class ' + clsNum, 'कक्षा ' + clsNum))),
      h('span', { class: 'badge portal-pill' }, '📐 ' + (book ? book.title : T('NCERT Maths', 'NCERT गणित'))),
      h('h1', null, T('Class ' + clsNum + ' Maths — NCERT Chapters & Bridges', 'कक्षा ' + clsNum + ' गणित — NCERT अध्याय और पुल')),
      h('p', { class: 'muted' }, T(
        'Official NCERT chapters, prerequisite foundation bridges, and interactive visual sandboxes for Class ' + clsNum + '.',
        'कक्षा ' + clsNum + ' के आधिकारिक NCERT अध्याय, नींव के पुल और इंटरैक्टिव विज़ुअल सैंडबॉक्स।'
      )),
      h('div', { class: 'row wrap', style: 'gap:8px;margin-top:10px' },
        h('button', { class: 'btn pri', type: 'button', onclick: function () {
          A.st().cls = clsNum; A.st().demo = false; A.save(); A.renderChrome(); A.go('home');
        } }, '▶ ' + T('Start Class ' + clsNum + ' Maths Studio', 'कक्षा ' + clsNum + ' गणित स्टूडियो शुरू करें')),
        clsNum >= 2 ? h('a', { class: 'btn', href: '#/challenge/' + (clsNum - 1) + '/start' }, '🧭 ' + T('Check Class ' + (clsNum - 1) + ' Foundations', 'कक्षा ' + (clsNum - 1) + ' की नींव जाँचें')) : null),
      strip));

    // Matching Concept Sandboxes
    if (matchingCon.length) {
      el.appendChild(h('h2', { style: 'margin:16px 0 10px' }, '📘 ' + T('Interactive Concept Deep-Dives for Class ' + clsNum, 'कक्षा ' + clsNum + ' के इंटरैक्टिव कॉन्सेप्ट गाइड')));
      var cGrid = h('div', { class: 'cd-grid' });
      matchingCon.forEach(function (tp) {
        cGrid.appendChild(h('a', { class: 'cd-card', href: '/maths/concepts/' + tp.id },
          h('div', { class: 'cd-top' },
            h('span', { class: 'cd-ico', 'aria-hidden': 'true' }, tp.icon),
            h('span', { class: 'badge cls' }, T('Class ' + tp.cls, 'कक्षा ' + tp.cls))),
          h('h3', null, L(tp.title)),
          h('p', { class: 'muted small' }, L(tp.sub))));
      });
      el.appendChild(cGrid);
    }

    // Official NCERT Chapters List
    if (book && book.chapters && book.chapters.length) {
      el.appendChild(h('div', { class: 'card', style: 'margin-top:16px' },
        h('h2', { style: 'margin-top:0' }, '📚 ' + book.title + ' (' + book.chapters.length + ' ' + T('Chapters', 'अध्याय') + ')'),
        h('div', { class: 'list' }, book.chapters.map(function (ch) {
          var hasLes = Array.isArray(ch.concepts) && ch.concepts.some(function (id) { return A.hasLesson && A.hasLesson(id); });
          var firstLes = hasLes ? ch.concepts.filter(function (id) { return A.hasLesson(id); })[0] : null;
          return h('div', { class: 'item', style: 'cursor:default' },
            h('span', { class: 'badge cls' }, T('Ch ' + ch.n, 'अध्याय ' + ch.n)),
            h('div', { class: 'grow' },
              h('div', { class: 't' }, ch.title),
              ch.concepts && ch.concepts.length ? h('div', { class: 'sub' }, '🌉 ' + ch.concepts.length + ' ' + T('mapped bridge concepts', 'जुड़े हुए कॉन्सेप्ट पुल')) : null),
            firstLes ? h('a', { class: 'btn sm pri', href: '#/lesson/' + firstLes }, T('Learn', 'सीखें')) : null,
            ch.pdf ? h('a', { class: 'pdflink pdf', href: 'https://ncert.nic.in/textbook/pdf/' + ch.pdf + '.pdf', target: '_blank', rel: 'noopener' }, 'PDF') : null);
        }))));
    }

    // Cross-subject & Prev/Next Class Navigation
    var navRow = h('div', { class: 'row wrap', style: 'margin-top:14px;gap:8px' });
    if (clsNum > 1) navRow.appendChild(h('a', { class: 'btn sm', href: '/maths/class' + (clsNum - 1) }, '← ' + T('Class ' + (clsNum - 1) + ' Maths', 'कक्षा ' + (clsNum - 1) + ' गणित')));
    navRow.appendChild(h('a', { class: 'btn sm sci-btn', href: '/science/class' + clsNum }, '🔬 ' + T('Class ' + clsNum + ' Science', 'कक्षा ' + clsNum + ' विज्ञान')));
    if (clsNum < 10) navRow.appendChild(h('a', { class: 'btn sm pri', href: '/maths/class' + (clsNum + 1) }, T('Next: Class ' + (clsNum + 1) + ' Maths →', 'अगला: कक्षा ' + (clsNum + 1) + ' गणित →')));
    el.appendChild(navRow);
  };
})();
