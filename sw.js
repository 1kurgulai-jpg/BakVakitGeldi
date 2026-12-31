/**
 * BakVakitGeldi — PWA Service Worker (sw.js)
 * - Ana ekrana eklenen PWA simgesine tıklandığında Vercel'deki en güncel sürümü anında çeker (Network-First + no-cache).
 * - İnternet olmadığında çevrimdışı (Offline Cache) çalışmaya devam eder.
 */

const CACHE_NAME = 'bakvakitgeldi-pwa-v48';
const CORE_ASSETS = [
    './',
    './index.html',
    './gizlilik.html',
    './style.css?v=48',
    './i18n.js?v=48',
    './app.js?v=48',
    './manifest.json?v=48',
    './logo.png?v=2',
    './icons/icon-96x96.png',
    './icons/icon-192x192.png',
    './icons/icon-512x512.png',
    './icons/icon-maskable-192x192.png',
    './icons/icon-maskable-512x512.png'
];

let swPrayerSchedule = null;

const SW_VAKIT_I18N = {
    tr: {
        imsak: { emoji: '🌙', name: 'İmsak (Sabah)', title: 'Sabah Namazı Vakti Girdi', subtitle: 'Seher vaktiniz mübarek, namazınız kabul olsun' },
        gunes: { emoji: '☀️', name: 'Güneş', title: 'Güneş Doğdu', subtitle: 'Hayırlı ve bereketli bir gün dileriz' },
        ogle: { emoji: '🕌', name: 'Öğle', title: 'Öğle Namazı Vakti Girdi', subtitle: 'Huzurlu vakitler dileriz' },
        ikindi: { emoji: '🕌', name: 'İkindi', title: 'İkindi Namazı Vakti Girdi', subtitle: 'Huzurlu vakitler dileriz' },
        aksam: { emoji: '🌙', name: 'Akşam', title: 'Akşam Namazı Vakti Girdi', subtitle: 'Hayırlı akşamlar ve huzurlu ibadetler' },
        yatsi: { emoji: '🌙', name: 'Yatsı', title: 'Yatsı Namazı Vakti Girdi', subtitle: 'Geceniz nurlu, duanız makbul olsun' }
    },
    en: {
        imsak: { emoji: '🌙', name: 'Fajr', title: 'Fajr Prayer Time Has Arrived', subtitle: 'May your dawn prayer be blessed and accepted' },
        gunes: { emoji: '☀️', name: 'Sunrise', title: 'Sunrise', subtitle: 'Wishing you a blessed and peaceful day' },
        ogle: { emoji: '🕌', name: 'Dhuhr', title: 'Dhuhr Prayer Time Has Arrived', subtitle: 'Wishing you peaceful prayer times' },
        ikindi: { emoji: '🕌', name: 'Asr', title: 'Asr Prayer Time Has Arrived', subtitle: 'Wishing you peaceful prayer times' },
        aksam: { emoji: '🌙', name: 'Maghrib', title: 'Maghrib Prayer Time Has Arrived', subtitle: 'Wishing you a blessed evening and prayer' },
        yatsi: { emoji: '🌙', name: 'Isha', title: 'Isha Prayer Time Has Arrived', subtitle: 'May your night be serene and your prayers accepted' }
    },
    de: {
        imsak: { emoji: '🌙', name: 'Fadschr', title: 'Fadschr-Gebetszeit hat begonnen', subtitle: 'Möge Ihr Morgengebet gesegnet und angenommen werden' },
        gunes: { emoji: '☀️', name: 'Sonnenaufgang', title: 'Sonnenaufgang', subtitle: 'Wir wünschen Ihnen einen gesegneten Tag' },
        ogle: { emoji: '🕌', name: 'Dhuhr', title: 'Dhuhr-Gebetszeit hat begonnen', subtitle: 'Gesegnete und friedvolle Gebetszeit' },
        ikindi: { emoji: '🕌', name: 'Asr', title: 'Asr-Gebetszeit hat begonnen', subtitle: 'Gesegnete und friedvolle Gebetszeit' },
        aksam: { emoji: '🌙', name: 'Maghrib', title: 'Maghrib-Gebetszeit hat begonnen', subtitle: 'Gesegneten Abend und ruhiges Gebet' },
        yatsi: { emoji: '🌙', name: 'Ischa', title: 'Ischa-Gebetszeit hat begonnen', subtitle: 'Möge Ihre Nacht friedvoll und Ihr Gebet erhört sein' }
    },
    fr: {
        imsak: { emoji: '🌙', name: 'Fajr', title: "L'heure du Fajr est arrivée", subtitle: 'Que votre prière de l’aube soit bénie et acceptée' },
        gunes: { emoji: '☀️', name: 'Lever du soleil', title: 'Lever du soleil', subtitle: 'Nous vous souhaitons une journée bénie et paisible' },
        ogle: { emoji: '🕌', name: 'Dhuhr', title: "L'heure du Dhuhr est arrivée", subtitle: 'Nous vous souhaitons une prière paisible' },
        ikindi: { emoji: '🕌', name: 'Asr', title: "L'heure de l'Asr est arrivée", subtitle: 'Nous vous souhaitons une prière paisible' },
        aksam: { emoji: '🌙', name: 'Maghrib', title: "L'heure du Maghrib est arrivée", subtitle: 'Bonne soirée et prière sereine' },
        yatsi: { emoji: '🌙', name: 'Isha', title: "L'heure de l'Isha est arrivée", subtitle: 'Que votre nuit soit paisible et vos prières exaucées' }
    }
};

const SW_VAKIT_KEYS = ['imsak', 'gunes', 'ogle', 'ikindi', 'aksam', 'yatsi'];

function formatSwRichBody(lang, meta, timeHM, cityName) {
    if (lang === 'en') return `${meta.emoji} ${meta.name} time has arrived (${timeHM} • ${cityName}) • ${meta.subtitle} — BakVakitGeldi`;
    if (lang === 'de') return `${meta.emoji} ${meta.name}-Zeit hat begonnen (${timeHM} • ${cityName}) • ${meta.subtitle} — BakVakitGeldi`;
    if (lang === 'fr') return `${meta.emoji} L’heure de ${meta.name} est arrivée (${timeHM} • ${cityName}) • ${meta.subtitle} — BakVakitGeldi`;
    return `${meta.emoji} ${meta.name} vakti girdi (${timeHM} • ${cityName}) • ${meta.subtitle} — BakVakitGeldi`;
}

function swTimeStrToMinutes(timeStr) {
    if (!timeStr || typeof timeStr !== 'string') return -1;
    const parts = timeStr.split(':');
    if (parts.length < 2) return -1;
    return Number(parts[0]) * 60 + Number(parts[1]);
}

function checkSwPrayerSchedule() {
    if (!swPrayerSchedule || !swPrayerSchedule.notificationsEnabled || !swPrayerSchedule.todayTimings) {
        return;
    }
    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    if (swPrayerSchedule.todayKey !== todayKey) return;

    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const lang = SW_VAKIT_I18N[swPrayerSchedule.lang] ? swPrayerSchedule.lang : 'tr';
    const langMap = SW_VAKIT_I18N[lang];

    SW_VAKIT_KEYS.forEach((vKey) => {
        const vakitHM = swPrayerSchedule.todayTimings[vKey];
        if (!vakitHM) return;
        const vakitMin = swTimeStrToMinutes(vakitHM);
        if (vakitMin < 0) return;

        const diff = nowMinutes - vakitMin;
        const logKey = `${todayKey}_${swPrayerSchedule.cityId}_${vKey}`;

        if (diff >= 0 && diff <= 20 && !swPrayerSchedule.notifiedLog[logKey]) {
            swPrayerSchedule.notifiedLog[logKey] = true;
            const meta = langMap[vKey];
            if (self.registration && typeof self.registration.showNotification === 'function' && meta) {
                self.registration.showNotification(`${meta.emoji} BakVakitGeldi • ${meta.title}`, {
                    body: formatSwRichBody(lang, meta, vakitHM, swPrayerSchedule.cityName),
                    icon: '/icons/icon-192x192.png',
                    badge: '/icons/icon-96x96.png',
                    tag: `bakvakitgeldi-ezan-${logKey}`,
                    renotify: true,
                    vibrate: [200, 100, 200]
                }).catch(() => null);
            }
        }
    });
}

// Kurulum: Beklemeden yeni Service Worker'ı devreye al
self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => null)
    );
});

// İstemciden gelen SKIP_WAITING ve SYNC_PRAYER_SCHEDULE mesajlarını dinle
self.addEventListener('message', (event) => {
    if (!event.data) return;
    if (event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    } else if (event.data.type === 'SYNC_PRAYER_SCHEDULE') {
        swPrayerSchedule = event.data;
        checkSwPrayerSchedule();
    }
});

// Aktivasyon: Tüm eski önbellekleri temizle ve açık tüm PWA pencerelerini hemen devral
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys.map((key) => {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                    return null;
                })
            )
        ).then(() => self.clients.claim())
    );
});

// Ağ İstekleri: Uygulama dosyaları için her zaman önce Vercel canlı sunucusundan güncel hali çek (no-cache),
// yalnızca internet yoksa önbellekten (Offline Cache) yanıt ver.
self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    // Vercel Web Analytics (@vercel/analytics) isteklerini önbelleğe almadan doğrudan Vercel sunucusuna ilet
    if (req.url.includes('/_vercel/')) return;

    const isSameOrigin = req.url.startsWith(self.location.origin);
    // Harici harita karoları (OpenStreetMap), Overpass API ve Aladhan API isteklerini doğrudan ağa bırak
    if (!isSameOrigin) return;

    event.respondWith(
        fetch(req, isSameOrigin ? { cache: 'no-cache' } : undefined)
            .then((networkRes) => {
                if (networkRes && networkRes.status === 200 && isSameOrigin) {
                    const resClone = networkRes.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone)).catch(() => null);
                }
                return networkRes;
            })
            .catch(() =>
                caches.match(req, { ignoreSearch: true }).then((cachedRes) => cachedRes || caches.match('./index.html'))
            )
    );
});

// Bildirime tıklandığında uygulamayı öne getir
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
            for (const client of clientList) {
                if ('focus' in client) {
                    return client.focus();
                }
            }
            if (self.clients.openWindow) {
                return self.clients.openWindow('./');
            }
            return null;
        })
    );
});
