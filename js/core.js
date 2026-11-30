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

  MB.vibrate = function (ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 15); } catch (e) {} };
})();
