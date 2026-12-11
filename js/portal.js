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
    var st = A.st(), cls = st.cls;
    var quickSubj = 'maths';

    // Hero
    var hero = h('div', { class: 'card portal-hero' },
      h('div', { class: 'portal-brand-row' },
        h('img', { src: 'icons/icon.svg', class: 'portal-logo', alt: 'Pillalu' }),
        h('div', null,
          h('span', { class: 'badge portal-pill' }, '🇮🇳 ' + T('Free NCERT Bridge Atlas · Classes 1–10', 'मुफ़्त NCERT ब्रिज एटलस · कक्षा 1–10')),
          h('h1', null, T('Pillalu — Learn Every NCERT Subject by Bridging Foundations', 'पिल्ललु — नींव जोड़कर हर NCERT विषय सीखें')))),
      h('p', { class: 'muted portal-sub' }, T(
        'Instead of passive videos or rote memorisation, Pillalu traces where a child is stuck, bridges earlier-class ideas, and lets them touch & experiment with live interactive labs — 100% free, zero ads, works offline.',
        'बिना किसी विज्ञापन या लॉगिन के — पिल्ललु पिछली कक्षा की नींव जोड़ता है और बच्चों को लाइव इंटरैक्टिव लैब्स से छूकर सीखने का मौका देता है। पूरी तरह मुफ़्त और ऑफ़लाइन।'
      )),
      h('div', { class: 'portal-trust' },
        h('span', { class: 'badge' }, '✨ ' + T('100% Free Forever', 'हमेशा मुफ़्त')),
        h('span', { class: 'badge' }, '🛡️ ' + T('Zero Ads · No PII', 'बिना विज्ञापन · कोई व्यक्तिगत डेटा नहीं')),
        h('span', { class: 'badge' }, '📶 ' + T('Works Offline (PWA)', 'ऑफ़लाइन भी चले')),
        h('span', { class: 'badge' }, '🌐 ' + T('7 Indian Languages', '7 भारतीय भाषाएँ'))));
    el.appendChild(hero);
    if (MB.delight && MB.delight.motivationCard) el.appendChild(MB.delight.motivationCard());

    // Returning learner resume banner — ONLY shown when the learner actually opened a chapter/lab in a previous session (never on first visit!)
    var lu = !st.demo && st.lastUsed && st.lastUsed.url && st.lastUsed.title ? st.lastUsed : null;
    if (lu) {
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

    // 4 Tactile 3D Subject Portals
    el.appendChild(h('h2', { style: 'margin:18px 0 10px' }, '🧭 ' + T('Choose a Subject', 'अपना विषय चुनें')));
    var subjGrid = h('div', { class: 'portal-subj-grid' },
      // Maths
      h('a', { class: 'card portal-subj-card p-maths', href: '/maths' },
        h('div', { class: 'portal-subj-top' },
          h('span', { class: 'portal-subj-ico', 'aria-hidden': 'true' }, '📐'),
          h('span', { class: 'badge live-pill' }, '● ' + T('LIVE · Classes 1–10', 'लाइव · कक्षा 1–10'))),
        h('h3', null, T('Pillalu Maths', 'पिल्ललु गणित')),
        h('p', { class: 'muted small' }, T('Interactive games, 14 Concept Deep-Dive Sandboxes, Starting-Point Check, 2-Min Gym & NCERT chapters.', 'खेल, 14 कॉन्सेप्ट सैंडबॉक्स, शुरुआती जाँच, 2-मिनट जिम और NCERT अध्याय।')),
        h('div', { class: 'portal-subj-foot' },
          h('span', null, 'pillalu.in/maths/'),
          h('b', null, T('Open Maths →', 'गणित खोलें →')))),

      // Science
      h('a', { class: 'card portal-subj-card p-science', href: '/science' },
        h('div', { class: 'portal-subj-top' },
          h('span', { class: 'portal-subj-ico', 'aria-hidden': 'true' }, '🔬'),
          h('span', { class: 'badge live-pill sci' }, '● ' + T('LIVE · Classes 1–10', 'लाइव · कक्षा 1–10'))),
        h('h3', null, T('Pillalu Science', 'पिल्ललु विज्ञान')),
        h('p', { class: 'muted small' }, T('16 Live Interactive SVG Virtual Labs across EVS (Cl 1–5), Curiosity (Cl 6–8) & NCERT Science (Cl 9–10).', 'कक्षा 1–5 पर्यावरण, 6–8 जिज्ञासा और 9–10 विज्ञान के लिए 16 लाइव इंटरैक्टिव SVG लैब्स।')),
        h('div', { class: 'portal-subj-foot' },
          h('span', null, 'pillalu.in/science/'),
          h('b', null, T('Open Science →', 'विज्ञान खोलें →')))),

      // English (LIVE!)
      h('a', { class: 'card portal-subj-card p-eng', href: '/english' },
        h('div', { class: 'portal-subj-top' },
          h('span', { class: 'portal-subj-ico', 'aria-hidden': 'true' }, '📖'),
          h('span', { class: 'badge live-pill' }, '● ' + T('LIVE · Stories & Writing', 'लाइव · कहानियाँ व लेखन'))),
        h('h3', null, T('Pillalu English', 'पिल्ललु अंग्रेज़ी')),
        h('p', { class: 'muted small' }, T('6 illustrated Indian short stories, 5-Step Story Builder, Passage Writing, Comprehension & free SCERT/StoryWeaver books.', '6 चित्रित कहानियाँ, 5-कदम कहानी निर्माता, अनुच्छेद लेखन, पठन अभ्यास और मुफ़्त SCERT व StoryWeaver किताबें।')),
        h('div', { class: 'portal-subj-foot' },
          h('span', null, 'pillalu.in/english'),
          h('b', null, T('Open English →', 'अंग्रेज़ी खोलें →')))),

      // Life Skills & Calm Corner (LIVE!)
      h('a', { class: 'card portal-subj-card p-life', href: '/lifeskills' },
        h('div', { class: 'portal-subj-top' },
          h('span', { class: 'portal-subj-ico', 'aria-hidden': 'true' }, '💛'),
          h('span', { class: 'badge live-pill sci' }, '● ' + T('LIVE · Classes 1–10', 'लाइव · कक्षा 1–10'))),
        h('h3', null, T('Life Skills & Calm Corner', 'जीवन कौशल और शांत कोना')),
        h('p', { class: 'muted small' }, T('Warm 3-step guides for low marks, friendships, school habits, Good Touch / Bad Touch safety & 24×7 helpline support.', 'कम नंबर, दोस्ती, स्कूल की आदतें, अच्छा/बुरा स्पर्श सुरक्षा और 24×7 सहायता के लिए 3-कदम गाइड।')),
        h('div', { class: 'portal-subj-foot' },
          h('span', null, 'pillalu.in/lifeskills'),
          h('b', null, T('Open Calm Corner →', 'शांत कोना खोलें →')))));
    el.appendChild(subjGrid);

    // Quick Class 1-10 Jump Card
    var clsCard = h('div', { class: 'card', style: 'margin-top:16px' });
    var swRow = h('div', { class: 'row wrap', style: 'justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px' });
    var clsGrid = h('div', { class: 'sci-cls-strip' });
    clsCard.appendChild(swRow);
    clsCard.appendChild(clsGrid);
    el.appendChild(clsCard);

    function drawClsJump() {
      swRow.innerHTML = ''; clsGrid.innerHTML = '';
      swRow.appendChild(h('h2', { style: 'margin:0' }, '🎒 ' + T('Jump Straight to Your Class (1–10)', 'सीधे अपनी कक्षा चुनें (1–10)')));
      var seg = h('div', { class: 'seg' },
        h('button', { class: 'chip' + (quickSubj === 'maths' ? ' on' : ''), type: 'button', onclick: function () { quickSubj = 'maths'; drawClsJump(); } }, '📐 ' + T('Maths', 'गणित')),
        h('button', { class: 'chip' + (quickSubj === 'science' ? ' on' : ''), type: 'button', onclick: function () { quickSubj = 'science'; drawClsJump(); } }, '🔬 ' + T('Science', 'विज्ञान')));
      swRow.appendChild(seg);
      for (var c = 1; c <= 10; c++) {
        clsGrid.appendChild(h('a', {
          class: 'sci-cls-pill' + (quickSubj === 'science' ? ' sci-pill' : ''),
          href: '/' + quickSubj + '/class' + c
        }, T('Class ' + c, 'कक्षा ' + c)));
      }
    }
    drawClsJump();

    // How Pillalu Bridges Work
    el.appendChild(h('div', { class: 'card portal-how', style: 'margin-top:16px' },
      h('h2', { style: 'margin-top:0' }, '🌉 ' + T('Why Pillalu Works Better Than Video Apps', 'पिल्ललु वीडियो ऐप्स से बेहतर क्यों है')),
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
