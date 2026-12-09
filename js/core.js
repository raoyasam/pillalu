/* MathBridge core: tiny DOM helpers, language, fraction markup. No dependencies. */
(function () {
  'use strict';
  var MB = (window.MB = window.MB || {});
  var SVGNS = 'http://www.w3.org/2000/svg';

  function mk(ns, tag, attrs, kids) {
    var el = ns ? document.createElementNS(ns, tag) : document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        var v = attrs[k];
        if (v == null || v === false) continue;
        if (k === 'class') el.setAttribute('class', v);
        else if (k === 'html') el.innerHTML = v;
        else if (k === 'text') el.textContent = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
      }
    }
    (function add(list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (c == null || c === false) continue;
        if (Array.isArray(c)) add(c);
        else {
          if (typeof c === 'string' && MB.sayMark) MB.sayMark(el, c);
          el.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
        }
      }
    })(kids || []);
    return el;
  }

  MB.h = function (tag, attrs) { return mk(null, tag, attrs, [].slice.call(arguments, 2)); };
  MB.s = function (tag, attrs) { return mk(SVGNS, tag, attrs, [].slice.call(arguments, 2)); };

  /* ---------- language ---------- */
  MB.lang = 'en';
  MB.ui = {};
  MB.LANGS = [{ id: 'en', label: 'EN', name: 'English' }, { id: 'hi', label: 'हिं', name: 'हिन्दी' }];

  MB.L = function (o) {
    if (o == null) return '';
    if (typeof o === 'string' || typeof o === 'number') return String(o);
    var v = o[MB.lang] != null ? o[MB.lang] : o.en;
    return v == null ? '' : v;
  };

  MB.t = function (key, vars) {
    var e = MB.ui[key];
    var str = e ? MB.L(e) : key;
    if (vars) str = str.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
    return str;
  };

  /* {a/b} -> stacked fraction. Content is authored by us (JSON), never typed by a user. */
  MB.fx = function (str) {
    return String(str).replace(/\{([^{}\/]+)\/([^{}]+)\}/g, function (m, a, b) {
      return '<span class="fr"><span>' + a + '</span><span>' + b + '</span></span>';
    });
  };
  MB.html = function (el, str) { el.innerHTML = MB.fx(str); if (MB.sayMark) MB.sayMark(el, String(str)); return el; };
  /* FNV-1a over UTF-16 code units: the file name of a recorded sentence (tools/voice_build.py makes the same hash) */
  MB.hash = function (str) {
    var x = 2166136261;
    for (var i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; }
    return ('0000000' + x.toString(16)).slice(-8);
  };
  MB.hx = function (tag, attrs, str) { return MB.html(MB.h(tag, attrs), str); };

  /* replace [n]-style task tokens */
  MB.subst = function (str, vars) {
    return String(str).replace(/\[(\w+)\]/g, function (m, k) { return vars && vars[k] != null ? vars[k] : m; });
  };

  var uidN = 0;
  MB.uid = function (p) { return (p || 'u') + (++uidN); };
  MB.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* Anonymous counts (Dec 2026): a ping to /c saying WHAT happened, never WHO. No cookie, no id, no name, no stored progress.
     The server deletes the address and browser details before writing the line (deploy/Caddyfile). Runs only on pillalu.in,
     and never when the browser asks not to be tracked (Do Not Track / Global Privacy Control). */
  MB.count = function (e, o) {
    try {
      if (location.hostname !== 'pillalu.in' || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
      var q = 'e=' + encodeURIComponent(e);
      Object.keys(o || {}).forEach(function (k) { if (o[k] != null && o[k] !== '') q += '&' + k + '=' + encodeURIComponent(String(o[k]).slice(0, 40)); });
      if (navigator.sendBeacon) navigator.sendBeacon('/c?' + q); else fetch('/c?' + q, { method: 'POST', keepalive: true }).catch(function () {});
    } catch (x) {}
  };

  /* Structured GA4 feature-usage events (No PII; routed through GTM-MFW3JCD8 -> GA4 G-MMKFF26KMK). */
  MB.track = function (eventName, params) {
    try {
      if (typeof window.gtag !== 'function' || !eventName) return;
      var clean = { app_language: MB.lang || 'en' };
      if (params && typeof params === 'object') {
        Object.keys(params).forEach(function (k) {
          var v = params[k];
          if (v != null && v !== '') clean[k] = (typeof v === 'number' || typeof v === 'boolean') ? v : String(v).slice(0, 80);
        });
      }
      window.gtag('event', eventName, clean);
    } catch (x) {}
  };

  /* Visitor counts without an id (Dec 2026, replaces Umami). The phone keeps only the date of its last visit
     (localStorage 'mathbridge.seen.v1'; it never leaves the phone). Once a day it sends one 'day' ping saying whether this is a
     first visit or how long since the last one (a range, not a date), and whether it is the first visit this week and month.
     The server adds these up: pings per day = phones that day, w=1 pings per week = phones that week. Nothing links two days. */
  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  MB.visitInfo = function (prev, now) {
    var t = new Date(now.getFullYear(), now.getMonth(), now.getDate()), today = ymd(t);
    var mon = new Date(t); mon.setDate(t.getDate() - (t.getDay() + 6) % 7);
    var next = { d: today, w: ymd(mon), m: today.slice(0, 7) };
    if (!prev || typeof prev.d !== 'string') return { send: true, o: { r: 'new', w: 1, m: 1 }, next: next };
    if (prev.d === today) return { send: false, next: prev };
    var p = prev.d.split('-'), gap = Math.round((t - new Date(+p[0], +p[1] - 1, +p[2])) / 86400000);
    var r = !(gap > 0) ? '1d' : gap === 1 ? '1d' : gap <= 7 ? '2-7d' : gap <= 30 ? '8-30d' : '31d+';
    return { send: true, o: { r: r, w: prev.w === next.w ? 0 : 1, m: prev.m === next.m ? 0 : 1 }, next: next };
  };
  MB.visitPing = function (cls, lang) {
    try {
      var m = /[?&](?:from|utm_source)=([A-Za-z0-9_-]{1,24})/.exec(location.search);   // tagged share link, e.g. pillalu.in/?from=whatsapp
      if (m) {
        MB.count('in', { s: m[1].toLowerCase() });
        if (history.replaceState) history.replaceState(null, '', location.pathname + location.hash);
      }
      var KEY = 'mathbridge.seen.v1', prev = null;
      try { prev = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
      var v = MB.visitInfo(prev, new Date());
      if (!v.send) return;
      v.o.c = cls; v.o.l = lang;
      MB.count('day', v.o);
      try { localStorage.setItem(KEY, JSON.stringify(v.next)); } catch (e) {}
    } catch (x) {}
  };

  MB.vibrate = function (ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 15); } catch (e) {} };
})();
