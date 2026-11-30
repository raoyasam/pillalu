/* MathBridge install helper: "Add to home screen" on Android, iPhone/iPad, tablets and desktop browsers.
   Uses the browser's own install prompt where it exists (Chrome, Edge, Samsung Internet) and clear steps where it does
   not (Safari on iPhone/iPad, Firefox). No network, no third-party code. Loaded last. */
(function () {
  'use strict';
  var MB = window.MB, A = MB.app, h = MB.h, L = MB.L, V = A.VIEWS;
  var HIDE = 'mathbridge.install.hide', deferred = null;
  function T(en, hi) { return { en: en, hi: hi }; }
  var W = {
    title: T('Add MathBridge to your home screen', 'MathBridge को होम स्क्रीन पर जोड़ें'),
    sub: T('It opens like an app and works without internet.', 'यह ऐप की तरह खुलेगा और बिना इंटरनेट के भी चलेगा।'),
    add: T('Add', 'जोड़ें'), later: T('Not now', 'अभी नहीं'), how: T('How to add MathBridge', 'MathBridge कैसे जोड़ें'),
    ios: [T('Tap the Share button (a square with an arrow ⬆) at the bottom or top of Safari.', 'Safari में नीचे या ऊपर शेयर बटन (तीर वाला चौकोर ⬆) दबाएँ।'),
      T('Scroll and tap “Add to Home Screen”.', 'नीचे जाकर “Add to Home Screen” दबाएँ।'),
      T('Tap “Add”. The MathBridge star appears on your home screen.', '“Add” दबाएँ। MathBridge का तारा होम स्क्रीन पर आ जाएगा।')],
    and: [T('Tap the browser menu (⋮) at the top right.', 'ब्राउज़र का मेन्यू (⋮) ऊपर दाईं ओर दबाएँ।'),
      T('Tap “Add to Home screen” or “Install app”.', '“Add to Home screen” या “Install app” दबाएँ।'),
      T('Tap “Add” or “Install”. The MathBridge star appears on your home screen.', '“Add” या “Install” दबाएँ। MathBridge का तारा होम स्क्रीन पर आ जाएगा।')],
    desk: [T('In Chrome or Edge, click the install icon at the right end of the address bar, or open the menu and choose “Install MathBridge”.', 'Chrome या Edge में पता-पट्टी के दाएँ सिरे पर इंस्टॉल आइकन दबाएँ, या मेन्यू में “Install MathBridge” चुनें।'),
      T('In Safari on a Mac, choose File, then “Add to Dock”.', 'Mac पर Safari में File, फिर “Add to Dock” चुनें।')],
    already: T('MathBridge is already on this device’s home screen.', 'MathBridge इस डिवाइस की होम स्क्रीन पर पहले से है।'),
    btn: T('Add to home screen', 'होम स्क्रीन पर जोड़ें')
  };
  function t(o) { return L(o); }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; refresh(); });
  window.addEventListener('appinstalled', function () { deferred = null; remove(); });

  function standalone() {
    try { return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; } catch (e) { return false; }
  }
  function isIOS() { var u = navigator.userAgent || ''; return /iphone|ipad|ipod/i.test(u) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function isMobile() { return isIOS() || /android|mobile|tablet|silk|kindle/i.test(navigator.userAgent || ''); }
  function dismissed() { try { return localStorage.getItem(HIDE) === '1'; } catch (e) { return false; } }
  function remove() { var b = document.getElementById('mbinstall'); if (b && b.parentNode) b.parentNode.removeChild(b); }
  function dismiss() { try { localStorage.setItem(HIDE, '1'); } catch (e) {} remove(); }
  function canOffer() { return !standalone() && !!(deferred || isMobile()); }

  function install() {
    if (deferred) {
      var d = deferred; deferred = null;
      try {
        d.prompt();
        if (d.userChoice) d.userChoice.then(function (r) { if (r && r.outcome === 'accepted') remove(); }).catch(function () {});
      } catch (e) { howSheet(); }
      return;
    }
    howSheet();
  }
  function howSheet() {
    var steps = standalone() ? null : isIOS() ? W.ios : isMobile() ? W.and : W.desk;
    var ol = h('ol', { class: 'installsteps' });
    (steps || []).forEach(function (st) { ol.appendChild(h('li', null, t(st))); });
    A.sheetWith(t(W.how), [h('h2', null, t(W.how)), steps ? ol : h('p', null, t(W.already))]);
  }
  function banner() {
    if (!canOffer() || dismissed()) return null;
    return h('div', { class: 'card installbar', id: 'mbinstall' },
      h('img', { src: 'icons/icon-192.png', alt: '', width: 44, height: 44 }),
      h('div', { class: 'grow' }, h('b', null, t(W.title)), h('span', { class: 'muted small' }, t(W.sub))),
      h('div', { class: 'ibtns' },
        h('button', { class: 'btn pri sm', type: 'button', onclick: install }, t(W.add)),
        h('button', { class: 'linkbtn', type: 'button', onclick: dismiss }, t(W.later))));
  }
  var SHOW_ON = { '': 1, home: 1, welcome: 1, parent: 1, tclass: 1 };
  function refresh() {
    if (document.getElementById('mbinstall')) return;
    var view = location.hash.replace(/^#\/?/, '').split('/')[0] || '';
    var main = document.getElementById('app');
    if (!SHOW_ON[view] || !main || !main.firstChild) return;
    var b = banner(); if (b) main.insertBefore(b, main.firstChild);
  }
  // after any of these screens is drawn (stage code loads later and draws its own Home, so no view wrapping here)
  MB.afterRoute = function (name, el) {
    if (!SHOW_ON[name] || document.getElementById('mbinstall')) return;
    var b = banner(); if (b && el.firstChild) el.insertBefore(b, el.firstChild);
  };
  // the Profile page always offers it (even after "Not now")
  var oldAcc = V.account;
  if (oldAcc) V.account = function (el, args) {
    var r = oldAcc(el, args);
    if (!standalone()) el.appendChild(h('button', { class: 'btn', type: 'button', style: 'margin-top:12px;width:100%', onclick: install }, '📲 ' + t(W.btn)));
    return r;
  };
  MB.install = { open: install, available: canOffer, dismissed: dismissed };
})();
