// Keeps a copy of the app's files so it opens without Internet.
// Habits are NOT here: they stay in the database (IndexedDB).
const CACHE = "habit-tracker-1.1.1"; // raise this number whenever you upload changed files
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/base.css",
  "css/components.css",
  "css/motion.css",
  "css/screens.css",
  "js/app.js",
  "js/main.js",
  "js/data/db.js",
  "js/logic/backup-rules.js",
  "js/logic/dates.js",
  "js/logic/days.js",
  "js/logic/heat.js",
  "js/logic/order.js",
  "js/logic/queue.js",
  "js/logic/schedule.js",
  "js/logic/streaks.js",
  "js/ui/archive.js",
  "js/ui/backup-screen.js",
  "js/ui/drag.js",
  "js/ui/habit-form.js",
  "js/ui/home.js",
  "js/ui/motion.js",
  "js/ui/queue-screen.js",
  "js/ui/settings.js",
  "js/ui/sounds.js",
  "js/ui/stats.js",
  "js/vendor/Sortable.min.js",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/sounds/back-home.mp3",
  "assets/sounds/check-habit.mp3",
  "assets/sounds/collapse-expand-emergent-window.mp3",
  "assets/sounds/confirm-delete.mp3",
  "assets/sounds/open-screen.mp3",
  "assets/sounds/perfect-day.mp3",
  "assets/sounds/uncheck-habit.mp3",
];
const OPTIONAL = ["fonts/Nunito-VariableFont_wght.ttf"];
const fresh = (file) => new Request(file, { cache: "reload" }); // skip old browser copies

self.addEventListener("install", (event) => event.waitUntil(caches.open(CACHE).then(async (cache) => {
  await cache.addAll(FILES.map(fresh));
  await Promise.all(OPTIONAL.map((file) => cache.add(fresh(file)).catch(() => {})));
})));

// Remove the copies of older versions.
self.addEventListener("activate", (event) => event.waitUntil(caches.keys().then((names) =>
  Promise.all(names.filter((n) => n.startsWith("habit-tracker-") && n !== CACHE).map((n) => caches.delete(n))))));

// Use the saved copy first; anything not saved comes from the network.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(caches.open(CACHE).then(async (cache) =>
    (await cache.match(event.request, { ignoreSearch: true })) ?? fetch(event.request)));
});
