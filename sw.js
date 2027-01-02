// Only cache this app's public static files, including when hosted in a subdirectory.
const PREFIX = 'english-classroom:' + self.registration.scope + ':';
const CACHE_NAME = PREFIX + 'privacy-2';
const ASSETS = [
    './',
    './app.js',
    './apple-touch-icon.png',
    './curriculum.js',
    './icon.svg',
    './vendor/fontawesome/fa-brands-400.woff2',
    './vendor/fontawesome/fa-regular-400.woff2',
    './vendor/fontawesome/fa-solid-900.woff2',
    './vendor/fontawesome/icons.css',
    './index.html',
    './vendor/chartjs/chart.umd.min.js',
    './js/bootstrap.js',
    './js/core/models.js',
    './js/core/notifications.js',
    './js/core/security.js',
    './js/core/storage.js',
    './js/core/theme.js',
    './js/core/utils.js',
    './js/ui/components.js',
    './js/ui/ui.js',
    './js/ui/actions.js',
    './js/views/classroom-tools.js',
    './js/views/classroom.js',
    './js/views/curriculum.js',
    './js/views/dashboard.js',
    './js/views/financials.js',
    './js/views/notes.js',
    './js/views/schedule.js',
    './js/views/settings.js',
    './js/views/student-detail.js',
    './js/views/students.js',
    './js/views/widgets.js',
    './logo-192.png',
    './logo.png',
    './manifest.json',
    './style-mobile.css',
    './style.css',
];
const urls = new Set(ASSETS.map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
});

self.addEventListener('activate', event => {
    event.waitUntil(caches.keys().then(keys => Promise.all(
        keys.filter(key => key.startsWith(PREFIX) && key !== CACHE_NAME)
            .map(key => caches.delete(key))
    )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET' || !urls.has(request.url)) return;
    event.respondWith(caches.open(CACHE_NAME).then(async cache =>
        (await cache.match(request)) || fetch(request)
    ));
});

self.addEventListener('message', event => {
    const data = event.data;
    if (data?.type !== 'SHOW_NOTIFICATION') return;
    event.waitUntil(self.registration.showNotification(data.title || 'English Classroom', {
        body: data.body,
        tag: data.tag
    }));
});

self.addEventListener('push', event => {
    const data = event.data ? event.data.json() : {};
    event.waitUntil(self.registration.showNotification(data.title || 'English Classroom', {
        body: data.body || 'Yeni bildirim',
        tag: data.tag
    }));
});

self.addEventListener('notificationclick', event => {
    event.notification.close();
    event.waitUntil(self.clients.matchAll({ type: 'window' }).then(windows => {
        const active = windows.find(client => client.url.startsWith(self.registration.scope));
        return active ? active.focus() : self.clients.openWindow(self.registration.scope);
    }));
});
