/* MathBridge Desktop Studio (by Pillalu) — v30
   Lazy-loaded ONLY on screens >= 1024px. Zero bytes on phones.
   - Left Studio Sidebar (Navigation + live Chapter Quick-Jumper)
   - Right Live Dock (Side-by-Side Whiteboard during quizzes/lessons; Missions + Tools on browse)
   - 1-Click Calm Focus Mode (key F) grounded in Sweller's Cognitive Load Theory
   - Keyboard-first controls (1-4 answers, Enter Check/Next, D Dark Mode, F Focus Mode) */
(function () {
  'use strict';
  var MB = window.MB, A = MB && MB.app;
  if (!MB || !A) return;
  var h = MB.h, L = MB.L;

  var leftEl = null, rightEl = null, mq = window.matchMedia('(min-width: 1024px)');
  var wbCanvas = null, wbCtx = null, wbStrokes = [], wbColor = '#4F46E5', wbGrid = true;
  var focusMode = false;

  function isDesktop() { return mq.matches; }
  function hi() { return MB.lang === 'hi'; }
  function curRoute() {
    var hRaw = (location.hash || '').replace(/^#\/?/, '').split('/')[0];
    if (hRaw) return hRaw;
    var pRaw = (location.pathname || '/').replace(/^\/+|\/+$/g, '').split('/')[0];
    if (!pRaw || pRaw === 'index.html') return 'portal';
    if (pRaw === 'maths') return 'home';
    return pRaw;
  }

  function ensureShell() {
    if (!leftEl) {
      leftEl = h('aside', { id: 'desk-left', 'aria-label': 'Studio navigation' });
      document.body.appendChild(leftEl);
    }
    if (!rightEl) {
      rightEl = h('aside', { id: 'desk-right', 'aria-label': 'Studio tools' });
      document.body.appendChild(rightEl);
    }
  }

  function toggleFocus() {
    focusMode = !focusMode;
    document.documentElement.classList.toggle('desk-focus', focusMode);
    var fb = document.querySelector('.desk-focus-btn');
    if (fb) {
      fb.classList.toggle('on', focusMode);
      fb.setAttribute('aria-pressed', focusMode ? 'true' : 'false');
    }
  }

  function toggleTheme() {
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (A.setTheme) A.setTheme(next);
    var tb = document.querySelector('.desk-theme-btn');
    if (tb) tb.textContent = next === 'dark' ? '☀️' : '🌙';
  }

  function injectBrand() {
    if (!isDesktop()) return;
    var hdr = document.getElementById('hdr');
    if (!hdr) return;
    var existing = hdr.querySelector('.desk-brand');
    var T = MB.T || function (en, hText) { return hi() ? hText : en; };
    var rt = curRoute();
    if (!existing) {
      existing = h('div', { class: 'desk-brand' },
        h('a', { class: 'desk-brand-home', href: '/' },
          h('img', { src: 'icons/icon.svg', class: 'brand-mark', alt: '', 'aria-hidden': 'true' }),
          h('span', { class: 'desk-prod' }, 'Pillalu')),
        h('div', { class: 'subj-switch', role: 'navigation', 'aria-label': T('Switch subject', 'विषय चुनें') }));
      hdr.insertBefore(existing, hdr.firstChild);
    }
    var nav = existing.querySelector('.subj-switch');
    nav.textContent = '';
    function tab(path, label, current) {
      nav.appendChild(h('a', { class: 'subj-tab' + (current ? ' on' : ''), href: '/' + path,
        'data-subj': path, 'aria-current': current ? 'true' : null }, label));
    }
    tab('maths', T('Maths', 'गणित'), ['portal', 'science', 'english', 'lifeskills', 'privacy', 'about', 'disclaimer'].indexOf(rt) < 0);
    tab('science', T('Science', 'विज्ञान'), rt === 'science');
    tab('english', T('English', 'अंग्रेज़ी'), rt === 'english');
    tab('lifeskills', T('Life Skills', 'जीवन कौशल'), rt === 'lifeskills');
    var gear = hdr.lastElementChild;
    if (!hdr.querySelector('.desk-focus-btn') && A.st().cls) {
      var fb = h('button', {
        class: 'iconbtn desk-focus-btn' + (focusMode ? ' on' : ''), type: 'button',
        title: hi() ? 'फ़ोकस मोड (F)' : 'Calm Focus Mode (F)',
        'aria-label': hi() ? 'फ़ोकस मोड' : 'Calm Focus Mode',
        'aria-pressed': focusMode ? 'true' : 'false',
        onclick: toggleFocus
      }, '🎯');
      hdr.insertBefore(fb, gear);
    }
    if (!hdr.querySelector('.desk-theme-btn')) {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      var tb = h('button', {
        class: 'iconbtn desk-theme-btn', type: 'button',
        title: hi() ? 'थीम बदलें (D)' : 'Toggle Dark Mode (D)',
        'aria-label': hi() ? 'थीम बदलें' : 'Toggle Dark Mode',
        onclick: toggleTheme
      }, dark ? '☀️' : '🌙');
      hdr.insertBefore(tb, gear);
    }
  }

  function renderLeft(routeName) {
    if (!leftEl) return;
    var s = A.st(), c = s.cls || 0;
    leftEl.innerHTML = '';
    if (routeName === 'portal' || routeName === 'lifeskills' || routeName === 'english') { leftEl.style.display = 'none'; return; }

    /* Dedicated 100% Science Studio Sidebar — zero Maths clutter! */
    var T = MB.T || function (en, hText) { return hi() ? hText : en; };
    if (routeName === 'science') {
      leftEl.style.display = '';
      var path = (location.pathname || '').replace(/\/+$/, '');
      var snav = h('nav', { class: 'dl-nav' });
      [
        ['/', '🏛️', T('Subjects', 'सभी विषय (होम)')],
        ['/science', '🔬', T('Interactive Labs', 'विज्ञान लैब्स हब')],
        ['/science/books', '📖', T('NCERT Science Books', 'NCERT विज्ञान किताबें')],
        ['/maths', '📐', T('Maths', 'गणित स्टूडियो बदलें')]
      ].forEach(function (it) {
        var on = (it[0] === '/science' && path === '/science') || (it[0] === '/science/books' && path === '/science/books');
        snav.appendChild(h('a', { class: 'dl-link' + (on ? ' on' : ''), href: it[0] },
          h('span', { class: 'ico', 'aria-hidden': 'true' }, it[1]), h('span', null, it[2])));
      });
      leftEl.appendChild(snav);
      leftEl.appendChild(h('div', { class: 'dl-head' }, '🔬 ' + T('Science', 'विज्ञान') + ' · 1–10'));
      var clist = h('div', { class: 'dl-chapters' });
      var stageE = ['', '🌱','🦁','🌍','💧','🪐','🧊','🌿','⚡','⚛️','🔬'];
      for (var sc = 1; sc <= 10; sc++) {
        var cUrl = '/science/class' + sc;
        var cOn = path === cUrl || path.indexOf(cUrl + '/') === 0;
        clist.appendChild(h('a', { class: 'dl-ch' + (cOn ? ' on' : ''), href: cUrl },
          h('span', { class: 'ch-e', 'aria-hidden': 'true' }, stageE[sc]),
          h('span', { class: 'ch-t' }, T('Class ' + sc + ' Science', 'कक्षा ' + sc + ' विज्ञान') + (sc <= 5 ? ' (EVS)' : ''))));
      }
      leftEl.appendChild(clist);
      leftEl.appendChild(h('footer', { class: 'dl-foot' },
        h('a', { href: '/about' }, T('About', 'हमारे बारे में')),
        h('span', { 'aria-hidden': 'true' }, '·'),
        h('a', { href: '/privacy' }, T('Privacy', 'गोपनीयता')),
        h('span', { 'aria-hidden': 'true' }, '·'),
        h('a', { href: '/disclaimer' }, T('Disclaimer', 'अस्वीकरण'))));
      return;
    }

    if (!c) { leftEl.style.display = 'none'; return; }
    leftEl.style.display = '';

    var nav = h('nav', { class: 'dl-nav' });
    var items = [
      ['/', 'portal', '🏛️', hi() ? 'सभी विषय (होम)' : 'All Subjects'],
      ['/maths', 'home', '📐', hi() ? 'गणित स्टूडियो' : 'Maths Studio'],
      ['/science', 'science', '🔬', hi() ? 'विज्ञान लैब्स' : 'Science Labs'],
      ['/maths/concepts', 'concepts', '📘', hi() ? 'कॉन्सेप्ट गाइड' : 'Concept Guides'],
      ['#/gym', 'gym', '🏋️', hi() ? '2-मिनट मैथ्स जिम' : '2-Min Math Gym'],
      ['#/playground', 'playground', '🧱', hi() ? 'मैथ्स प्लेग्राउंड' : 'Maths Playground'],
      ['#/practice', 'practice', '⚡', hi() ? 'अभ्यास और लैब्स' : 'Practice & Labs'],
      ['#/bridges', 'bridges', '🌉', hi() ? 'नींव के पुल' : 'Skill Bridges'],
      ['#/stuck', 'stuck', '🔎', hi() ? 'कहाँ अटकन है?' : 'Find My Gap'],
      ['#/book', 'book', '📚', hi() ? 'NCERT किताबें' : 'NCERT Textbooks'],
      ['#/map', 'map', '⭐', hi() ? 'तारा-नक्शा' : 'Star Map'],
      ['#/print', 'print', '🖨️', hi() ? 'प्रिंट गैप शीट' : 'Print Gap Sheet'],
      ['#/family', 'family', '👪', hi() ? 'अभिभावक रिपोर्ट' : 'Parent & Report']
    ];
    if (c >= 2 && c <= 10) {
      items.splice(6, 0, ['#/challenge/' + (c - 1) + '/start', 'challenge', '🧭', hi() ? 'शुरुआत जाँचो (8 सवाल)' : 'Starting Check (8Q)']);
    }
    items.forEach(function (it) {
      var active = routeName === it[1] || (it[1] === 'concepts' && routeName === 'concept') || (it[1] === 'home' && routeName === 'mathsclass');
      nav.appendChild(h('a', { class: 'dl-link' + (active ? ' on' : ''), href: it[0] },
        h('span', { class: 'ico', 'aria-hidden': 'true' }, it[2]), h('span', null, it[3])));
    });
    leftEl.appendChild(nav);

    var topics = MB.shell && MB.shell.topicsOf ? MB.shell.topicsOf(c) : [];
    if (topics.length) {
      leftEl.appendChild(h('div', { class: 'dl-head' }, A.clsText(c) + ' · ' + (hi() ? 'अध्याय' : 'Chapters') + ' (' + topics.length + ')'));
      var list = h('div', { class: 'dl-chapters' });
      topics.forEach(function (tp, idx) {
        var stStr = tp.best ? ('★'.repeat(tp.best)) : '';
        list.appendChild(h('a', { class: 'dl-ch', href: '#/' + tp.learn, title: L(tp.t) },
          h('span', { class: 'ch-e', 'aria-hidden': 'true' }, tp.e),
          h('span', { class: 'ch-t' }, (tp.ch || (idx + 1)) + '. ' + L(tp.t)),
          stStr ? h('span', { class: 'ch-s' }, stStr) : null));
      });
      leftEl.appendChild(list);
    }
    leftEl.appendChild(h('footer', { class: 'dl-foot' },
      h('a', { href: '#/about', class: routeName === 'about' ? 'on' : '' }, hi() ? 'हमारे बारे में' : 'About'),
      h('span', { 'aria-hidden': 'true' }, '·'),
      h('a', { href: '#/privacy', class: routeName === 'privacy' ? 'on' : '' }, hi() ? 'गोपनीयता' : 'Privacy'),
      h('span', { 'aria-hidden': 'true' }, '·'),
      h('a', { href: '#/disclaimer', class: routeName === 'disclaimer' ? 'on' : '' }, hi() ? 'अस्वीकरण' : 'Disclaimer')));
  }

  function redrawWB() {
    if (!wbCtx || !wbCanvas) return;
    wbCtx.clearRect(0, 0, wbCanvas.width, wbCanvas.height);
    wbCtx.lineCap = 'round'; wbCtx.lineJoin = 'round';
    wbStrokes.forEach(function (st) {
      if (!st.pts.length) return;
      wbCtx.strokeStyle = st.col; wbCtx.lineWidth = 2.6;
      wbCtx.beginPath();
      wbCtx.moveTo(st.pts[0][0], st.pts[0][1]);
      for (var i = 1; i < st.pts.length; i++) wbCtx.lineTo(st.pts[i][0], st.pts[i][1]);
      wbCtx.stroke();
    });
  }

  function buildWhiteboard() {
    wbStrokes = [];
    wbCanvas = h('canvas', { class: 'dr-board-canvas' });
    var c1 = h('button', { class: 'pad-dot on', type: 'button', style: 'background:#4F46E5;width:22px;height:22px', onclick: function () { wbColor = '#4F46E5'; c1.classList.add('on'); c2.classList.remove('on'); } });
    var c2 = h('button', { class: 'pad-dot', type: 'button', style: 'background:#D97706;width:22px;height:22px', onclick: function () { wbColor = '#D97706'; c2.classList.add('on'); c1.classList.remove('on'); } });
    var gBtn = h('button', { class: 'pad-btn on', type: 'button', style: 'height:28px;min-width:28px;padding:0 7px', onclick: function () { wbGrid = !wbGrid; wrap.classList.toggle('grid', wbGrid); gBtn.classList.toggle('on', wbGrid); } }, '#');
    var uBtn = h('button', { class: 'pad-btn', type: 'button', style: 'height:28px;min-width:28px;padding:0 7px', onclick: function () { wbStrokes.pop(); redrawWB(); } }, '↩');
    var clBtn = h('button', { class: 'pad-btn', type: 'button', style: 'height:28px;min-width:28px;padding:0 7px', onclick: function () { wbStrokes = []; redrawWB(); } }, '🗑️');
    var bar = h('div', { class: 'dr-board-bar' }, h('span', null, hi() ? '✏️ रफ़ बोर्ड' : '✏️ Rough Work'), c1, c2, gBtn, uBtn, clBtn);
    var wrap = h('div', { class: 'dr-board-wrap' + (wbGrid ? ' grid' : '') }, bar, wbCanvas);

    var drawing = false, cur = null;
    function pt(e) { var r = wbCanvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    wbCanvas.addEventListener('pointerdown', function (e) {
      e.preventDefault(); drawing = true;
      try { wbCanvas.setPointerCapture(e.pointerId); } catch (x) {}
      cur = { col: wbColor, pts: [pt(e)] }; wbStrokes.push(cur);
    });
    wbCanvas.addEventListener('pointermove', function (e) {
      if (!drawing || !cur) return; e.preventDefault();
      var p = pt(e); cur.pts.push(p);
      var prev = cur.pts[cur.pts.length - 2];
      wbCtx.strokeStyle = cur.col; wbCtx.lineWidth = 2.6; wbCtx.lineCap = 'round';
      wbCtx.beginPath(); wbCtx.moveTo(prev[0], prev[1]); wbCtx.lineTo(p[0], p[1]); wbCtx.stroke();
    });
    function stop() { drawing = false; cur = null; }
    wbCanvas.addEventListener('pointerup', stop);
    wbCanvas.addEventListener('pointercancel', stop);

    setTimeout(function () {
      if (!wbCanvas || !wbCanvas.isConnected) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2), r = wbCanvas.getBoundingClientRect();
      if (r.width > 10 && r.height > 10) {
        wbCanvas.width = Math.round(r.width * dpr); wbCanvas.height = Math.round(r.height * dpr);
        wbCtx = wbCanvas.getContext('2d'); wbCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }, 60);
    return wrap;
  }

  function renderRight(routeName) {
    if (!rightEl) return;
    var s = A.st(), c = s.cls || 0;
    rightEl.innerHTML = '';
    if (routeName === 'portal' || routeName === 'english' || routeName === 'lifeskills') { rightEl.style.display = 'none'; return; }

    /* Dedicated 100% Science Lab Dock — zero Maths missions or tools! */
    if (routeName === 'science') {
      rightEl.style.display = '';
      var sm = (s.science && typeof s.science === 'object') ? s.science : {};
      var earned = Object.keys(sm).reduce(function (a, k) { return a + (sm[k] || 0); }, 0);
      rightEl.appendChild(h('div', { class: 'dr-card' },
        h('h3', null, hi() ? '🔬 विज्ञान प्रगति' : '🔬 Science Lab Progress'),
        h('p', { class: 'muted small', style: 'margin:4px 0 10px' },
          hi() ? '⭐ ' + earned + ' / 48 तारे अर्जित · 16 इंटरैक्टिव प्रयोग' : '⭐ ' + earned + ' / 48 Stars Earned · 16 Interactive Labs'),
        h('a', { class: 'btn pri block sci-btn', href: '/science/books' }, hi() ? '📖 NCERT विज्ञान किताबें' : '📖 NCERT Science Books')));
      rightEl.appendChild(h('div', { class: 'dr-card' },
        h('h3', null, hi() ? '🧪 लोकप्रिय लाइव डायग्राम' : '🧪 Featured Live Diagrams'),
        h('div', { style: 'display:flex;flex-direction:column;gap:8px' },
          h('a', { class: 'btn block', href: '/science/class1/plant-parts' }, '🌱 ' + (hi() ? 'पौधे के हिस्से' : 'Parts of a Plant')),
          h('a', { class: 'btn block', href: '/science/class3/water-cycle' }, '💧 ' + (hi() ? 'जल चक्र और बारिश' : 'Water Cycle & Rain')),
          h('a', { class: 'btn block', href: '/science/class8/electric-circuits' }, '⚡ ' + (hi() ? 'विद्युत परिपथ (ओम)' : 'Electric Circuits & Ohm')),
          h('a', { class: 'btn block', href: '/science/class7/human-digestion' }, '🫁 ' + (hi() ? 'मानव पाचन तंत्र' : 'Human Digestion')),
          h('a', { class: 'btn block', href: '/science/class5/solar-system' }, '🪐 ' + (hi() ? 'सौरमंडल' : 'Solar System')))));
      rightEl.appendChild(h('div', { class: 'dr-card' },
        h('h3', null, hi() ? '⌨️ कीबोर्ड शॉर्टकट' : '⌨️ Shortcuts'),
        h('div', { class: 'dr-shortcuts' },
          h('kbd', null, 'D'), h('span', null, hi() ? 'डार्क / लाइट मोड' : 'Dark / Light Mode'),
          h('kbd', null, 'F'), h('span', null, hi() ? 'फ़ोकस मोड' : 'Calm Focus Mode'))));
      return;
    }

    if (!c) { rightEl.style.display = 'none'; return; }
    rightEl.style.display = '';

    var inPlay = routeName === 'mplay' || routeName === 'play' || routeName === 'challenge' || routeName === 'gym' || routeName === 'lesson';
    if (inPlay) {
      rightEl.appendChild(buildWhiteboard());
    } else {
      if (MB.shell && MB.shell.today) MB.shell.today(rightEl);
      if (MB.shell && MB.shell.foundations) MB.shell.foundations(rightEl, c);
      rightEl.appendChild(h('div', { class: 'dr-card' },
        h('h3', null, hi() ? '⚡ स्टूडियो टूल्स' : '⚡ Studio Tools'),
        h('div', { style: 'display:flex;flex-direction:column;gap:8px' },
          h('a', { class: 'btn pri block', href: '#/gym' }, hi() ? '🏋️ 2-मिनट मैथ्स जिम' : '🏋️ 2-Min Math Gym'),
          h('a', { class: 'btn block', href: '#/playground' }, hi() ? '🧱 भिन्न दीवार (Playground)' : '🧱 Fraction Wall'),
          h('a', { class: 'btn block', href: '#/print' }, hi() ? '🖨️ 1-पेज प्रिंट शीट' : '🖨️ Print 1-Page Gap Sheet'))));
    }

    rightEl.appendChild(h('div', { class: 'dr-card' },
      h('h3', null, hi() ? '⌨️ कीबोर्ड शॉर्टकट' : '⌨️ Keyboard Shortcuts'),
      h('div', { class: 'dr-shortcuts' },
        h('kbd', null, '1 – 4'), h('span', null, hi() ? 'उत्तर चुनें' : 'Pick answer'),
        h('kbd', null, 'Enter'), h('span', null, hi() ? 'जाँचो / आगे बढ़ो' : 'Check / Next'),
        h('kbd', null, 'F'), h('span', null, hi() ? 'फ़ोकस मोड' : 'Calm Focus Mode'),
        h('kbd', null, 'D'), h('span', null, hi() ? 'डार्क / लाइट मोड' : 'Dark / Light Mode'))));
  }

  document.addEventListener('keydown', function (e) {
    if (!isDesktop()) return;
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key >= '1' && e.key <= '4') {
      var opts = document.querySelectorAll('#app .jopt:not(:disabled), #app .optbtn:not(:disabled)');
      var idx = parseInt(e.key, 10) - 1;
      if (opts[idx]) { e.preventDefault(); opts[idx].click(); }
    } else if (e.key === 'Enter') {
      var btn = document.querySelector('#app .jnext, #app .jcheck, #app .lfoot .btn.pri:not(:disabled)');
      if (btn) { e.preventDefault(); btn.click(); }
    } else if (e.key === 'd' || e.key === 'D') {
      toggleTheme();
    } else if (e.key === 'f' || e.key === 'F') {
      if (A.st().cls) toggleFocus();
    }
  });

  /* v34: Subtle 3D Perspective Cursor-Tilt + Chromatic Specular Spotlight (60fps, reduced-motion safe) */
  (function init3DTilt() {
    var rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (rm || !fine) return;
    var SEL = '.item, .subj-chip, .mstage-card, .unit-banner, .jopt:not(:disabled), .optbtn:not(:disabled)';
    var active = null, raf = 0, lastX = 0, lastY = 0;

    function clear(el) {
      if (!el) return;
      el.classList.remove('tilting');
      el.style.removeProperty('--rx');
      el.style.removeProperty('--ry');
      el.style.removeProperty('--mx');
      el.style.removeProperty('--my');
    }
    function apply() {
      raf = 0;
      if (!active || !document.body.contains(active)) { active = null; return; }
      var r = active.getBoundingClientRect();
      if (r.width < 20 || r.height < 20) return;
      var px = Math.max(0, Math.min(1, (lastX - r.left) / r.width));
      var py = Math.max(0, Math.min(1, (lastY - r.top) / r.height));
      var maxDeg = active.classList.contains('unit-banner') ? 3.2 : 5.2;
      var rx = ((0.5 - py) * maxDeg * 2).toFixed(2) + 'deg';
      var ry = ((px - 0.5) * maxDeg * 2).toFixed(2) + 'deg';
      active.style.setProperty('--mx', Math.round(px * 100) + '%');
      active.style.setProperty('--my', Math.round(py * 100) + '%');
      active.style.setProperty('--rx', rx);
      active.style.setProperty('--ry', ry);
    }
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      var el = e.target && e.target.closest ? e.target.closest(SEL) : null;
      if (el !== active) {
        clear(active);
        active = el;
        if (active) { active.classList.add('tilt3d', 'tilting'); }
      }
      if (!active) return;
      lastX = e.clientX; lastY = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    }, { passive: true });
    document.addEventListener('pointerleave', function () { clear(active); active = null; }, { passive: true });
  })();

  function sync(routeName) {
    var on = isDesktop(), hasCls = !!(A.st() && A.st().cls);
    var route = routeName || curRoute();
    document.documentElement.classList.toggle('is-desktop', on);
    document.documentElement.classList.toggle('desk-onb', on && !hasCls);
    if (!on) {
      document.querySelectorAll('#hdr .desk-brand, #hdr .desk-theme-btn, #hdr .desk-focus-btn').forEach(function (node) { node.remove(); });
      document.documentElement.removeAttribute('data-desk-sidebars');
      if (leftEl) leftEl.style.display = 'none';
      if (rightEl) rightEl.style.display = 'none';
      return;
    }
    ensureShell();
    injectBrand();
    renderLeft(route);
    renderRight(route);
    var sidebarsOn = !!(leftEl && leftEl.style.display !== 'none') || !!(rightEl && rightEl.style.display !== 'none');
    if (sidebarsOn) document.documentElement.setAttribute('data-desk-sidebars', '1');
    else document.documentElement.removeAttribute('data-desk-sidebars');
  }

  /* Hook cleanly into BOTH renderChrome (prevents header flicker!) and afterRoute */
  var prevChrome = MB.onChrome;
  MB.onChrome = function () {
    if (prevChrome) try { prevChrome(); } catch (e) {}
    if (isDesktop()) injectBrand();
  };
  var prevAfter = MB.afterRoute;
  MB.afterRoute = function (name, mainEl) {
    if (prevAfter) try { prevAfter(name, mainEl); } catch (e) {}
    sync(name);
  };
  if (mq.addEventListener) mq.addEventListener('change', function () { sync(curRoute()); });
  sync(curRoute());
})();
