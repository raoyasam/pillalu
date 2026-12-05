/* MathBridge service worker: precache everything so it works offline on first visit.
   Strategy:
   - Audio clips (/audio/*): cache-first in a persistent cache that survives app updates (capped at 250 clips).
   - App shell & data: network with a 3-second timeout, falling back immediately to cache (fast on flaky 2G/3G). */
var CACHE = 'mathbridge-v43';
var AUDIO_CACHE = 'mathbridge-audio-v2';   /* bumped Dec 2026: energetic female rate; male clips retired */
var MAX_AUDIO = 250;
/* Precache the shell only. Stage JS/JSON (junior/middle/secondary/learn) and voice clips load on demand
   and are cached by the fetch handler — a Class 2 install must not pull Class 9 chapters or male audio. */
var FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/core.js', 'js/graph.js', 'js/app.js', 'js/roles.js', 'js/stages.js', 'js/shell.js', 'js/voice.js', 'js/install.js', 'js/analytics.js',
  'data/graph.json', 'data/probes.json', 'data/ui.json', 'data/ncert.json', 'data/bites.json', 'data/analytics.json',
  'data/voice/f-en.json', 'data/voice/f-hi.json',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE && k !== AUDIO_CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function trimAudio(cache) {
  cache.keys().then(function (keys) {
    if (keys.length > MAX_AUDIO) {
      var drop = keys.slice(0, keys.length - MAX_AUDIO);
      drop.forEach(function (k) { cache.delete(k); });
    }
  }).catch(function () {});
}

function fetchRace(req, ms) {
  return new Promise(function (resolve, reject) {
    var done = false;
    var timer = setTimeout(function () { if (!done) { done = true; reject(new Error('timeout')); } }, ms);
    fetch(req).then(function (res) {
      clearTimeout(timer);
      if (!done) { done = true; resolve(res); }
    }, function (err) {
      clearTimeout(timer);
      if (!done) { done = true; reject(err); }
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  /* Umami dashboard + tracker API: never hijack — let Caddy proxy to Docker */
  if (url.pathname.indexOf('/umami') === 0 || url.pathname === '/admin' || url.pathname.indexOf('/admin/') === 0) return;
  var key = url.origin + url.pathname;

  /* Voice audio clips: cache-first in persistent AUDIO_CACHE so updates never wipe saved clips */
  if (url.pathname.indexOf('/audio/') >= 0 || /\.(mp3|ogg|m4a|wav)$/i.test(url.pathname)) {
    e.respondWith(caches.open(AUDIO_CACHE).then(function (c) {
      return c.match(key).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res.ok && res.type === 'basic') {
            c.put(key, res.clone()).then(function () { trimAudio(c); }).catch(function () {});
          }
          return res;
        });
      });
    }));
    return;
  }

  /* App shell & JSON: 3-second network race so slow 2G connections never hang waiting for network failure */
  e.respondWith(fetchRace(req, 3000).then(function (res) {
    if (res.ok && res.type === 'basic') {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { return c.put(key, copy); }).catch(function () {});
    }
    return res;
  }).catch(function () {
    return caches.match(key).then(function (hit) { return hit || caches.match('index.html'); });
  }));
});
