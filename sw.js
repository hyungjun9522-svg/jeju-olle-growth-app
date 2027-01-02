/* 제주올레 성장 영상 — 오프라인 캐시 (아주 단순하게)
   - 화면(index.html)은 네트워크 먼저, 안 되면 캐시
   - 그림·아이콘은 캐시 먼저, 없으면 네트워크
   - 영상 만들기·녹화는 전부 기기 안에서 하므로 여기서 다루지 않는다 */
var CACHE = 'jeju-olle-growth-v5-2';
var CORE = [
  './', './index.html', './manifest.webmanifest',
  './assets/intro.jpg', './assets/ending.jpg', './assets/dojang.jpg',
  './assets/logo.png', './assets/pill_blue.png', './assets/pill_orange.png',
  './assets/v4_sport_bg.webp', './assets/v4_card_bg.webp',
  './assets/bgm_power.mp3', './assets/bgm_warm.mp3', './assets/bgm_cheer.mp3',
  './icons/icon-192.png', './icons/icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(CORE.map(function (u) {
        return c.add(u).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE && k.indexOf('jeju-olle-growth-') === 0; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        var cp = res.clone();
        caches.open(CACHE).then(function (c) { c.put('./index.html', cp); });
        return res;
      }).catch(function () {
        return caches.match('./index.html').then(function (r) { return r || caches.match('./'); });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var cp = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, cp); });
        }
        return res;
      });
    })
  );
});
