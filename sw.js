// 햇님 마을 인터넷 없이 열기 · © 2026 햇살이 아빠 · CC BY-NC-ND 4.0
// 2026-12-24-5 — 올릴 때마다 이 줄을 바꾼다(이 파일이 바뀌어야 설치한 기기가 모두 새로 받는다)
var CACHE = 'haetnim-v1';
var FILES = [
  './',
  'index.html',
  'ladder.html',
  'dice.html',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png',
  'common/haetnim-font.css', 'common/img.js',
  'dice/lines.js', 'dice/rules.js', 'dice/img.js', 'dice/music.js', 'dice/main.js',
  'ladder/lines.js', 'ladder/open-lines.js', 'ladder/img.js', 'ladder/parts3.js', 'ladder/parts6.js', 'ladder/parts7.js',
  'ladder/forest2.js', 'ladder/play2.js', 'ladder/rules.js', 'ladder/music.js', 'ladder/main.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return caches.open(CACHE); }).then(function (c) {
    return c.keys().then(function (rs) { return Promise.all(rs.filter(function (r) { return r.url.indexOf('?') >= 0; }).map(function (r) { return c.delete(r); })); });
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  var key = req.url.split('?')[0].split('#')[0];
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(key, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(key).then(function (hit) { return hit || caches.match('index.html'); });
    })
  );
});
