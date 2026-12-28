/* تنبيهات بـصـمـة غـراس على الآيفون */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('push', e => { let d = {}; try { d = e.data.json(); } catch {} e.waitUntil(registration.showNotification(d.h || 'بـصـمـة غـراس', {body: d.b || '', icon: 'alerts-180.png', dir: 'rtl', lang: 'ar'})); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({type: 'window', includeUncontrolled: true}).then(L => { const c = L.find(x => x.url.includes('/alerts')); return c ? c.focus() : clients.openWindow('alerts.html'); })); });
