const CACHE = 'glute-glow-v1';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './assets/hero.png',
  './assets/poster.png',
  './assets/inspo_collage.png',
  './assets/inspo_1.png',
  './assets/inspo_2.png',
  './assets/inspo_3.png',
  './assets/inspo_4.png',
  './assets/exercise_hip_thrust.png',
  './assets/exercise_squat.png',
  './assets/exercise_rdl.png',
  './assets/exercise_legpress.png',
  './assets/exercise_finishers.png',
  './assets/food_panel.png',
  './assets/supp_panel.png',
  './assets/wallpaper.png',
  './assets/icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
