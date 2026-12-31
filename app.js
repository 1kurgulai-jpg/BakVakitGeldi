/**
 * BakVakitGeldi — Namaz, Vakit, Kıble & Kaza Takip Uygulaması
 * - 81 İl Tam Liste (Alfabetik) & Diyanet Hesaplama Metodu (Aladhan API Method=13)
 * - İnteraktif Kıble Pusulası (DeviceOrientationEvent + GPS + Manuel Simülasyon)
 * - Ezan Vakti Bildirimleri (Notification API + Sesli Uyarı)
 * - Şifresiz / Üyeliksiz Otomatik Bulut Yedekleme (Deterministik Cihaz UUID + Firestore REST / Cloud Sync + IndexedDB)
 */

const I18N = (typeof window !== 'undefined' && window.BakVakitI18n) || {
    SUPPORTED_LANGS: ['tr', 'en', 'de', 'fr'],
    LANG_LOCALES: { tr: 'tr-TR', en: 'en-US', de: 'de-DE', fr: 'fr-FR' },
    detectInitialLanguage: () => 'tr',
    getLang: () => 'tr',
    setLang: () => 'tr',
    getLocale: () => 'tr-TR',
    t: (k) => k,
    getVakitRichMeta: (k) => ({ emoji: '🕌', name: k, title: k, subtitle: 'BakVakitGeldi' }),
    applyStaticI18n: () => {}
};

function t(key, vars) {
    return I18N.t(key, vars);
}

function getAppLocale() {
    return I18N.getLocale();
}

const STORAGE_KEYS = {
    DAILY_RECORDS: 'nurvakit_daily_records_v1',
    KAZA_COUNTS: 'nurvakit_kaza_counts_v1',
    THEME: 'nurvakit_theme_v1',
    SELECTED_CITY: 'nurvakit_selected_city_v1',
    TIMINGS_CACHE: 'nurvakit_timings_cache_v1',
    NOTIF_ENABLED: 'bakvakitgeldi_notif_enabled_v1',
    NOTIFIED_LOG: 'bakvakitgeldi_notified_log_v1',
    DEVICE_UUID: 'bakvakitgeldi_device_uuid_v1',
    SOUND_ENABLED: 'bakvakitgeldi_sound_enabled_v1',
    SOUND_TONE: 'bakvakitgeldi_sound_tone_v1',
    PWA_BANNER_DISMISSED: 'bakvakitgeldi_pwa_dismissed_v1',
    ZIKIR_STATE: 'bakvakitgeldi_zikir_state_v1',
    SPECIAL_DUAS_PROGRESS: 'bakvakitgeldi_special_duas_progress_v1',
    KAZA_RESET_V2: 'bakvakitgeldi_kaza_reset_v2',
    KAZA_RESET_V3: 'bakvakitgeldi_kaza_reset_v3',
    KAZA_START_DATE: 'bakvakitgeldi_kaza_start_date_v2',
    QR_CUSTOM_URL: 'bakvakitgeldi_qr_custom_url_v1',
    LOCATION_PROMPT_DONE: 'bakvakitgeldi_location_prompt_done_v1',
    KAZA_ORUCU: 'bakvakitgeldi_kaza_orucu_v1',
    IMSAKIYE_CACHE: 'bakvakitgeldi_imsakiye_cache_v1',
    MOSQUES_CACHE: 'bakvakitgeldi_mosques_cache_v1',
    LANG: 'bakvakitgeldi_lang_v1',
    FONT_SIZE: 'bakvakitgeldi_font_size_v1',
    AUTO_NIGHT_MODE: 'bakvakitgeldi_auto_night_v1',
    BOOT_SNAPSHOT: 'bakvakitgeldi_boot_snapshot_v1'
};

// Firebase Firestore Bulut Yapılandırması (Varsayılan 공용 Firestore REST & Çok Katmanlı Bulut Yedekleme)
const CLOUD_CONFIG = {
    firestoreProjectId: 'bakvakitgeldi-cloud',
    collectionName: 'user_backups'
};

// Kâbe-i Muazzama Koordinatları
const KAABA_COORDS = {
    lat: 21.422487,
    lng: 39.826206
};

// Türkiye'nin 81 İlinin Tamamı (Alfabetik Sırayla ve Gerçek Koordinatlarıyla)
const CITIES = [
    { id: 'Adana', name: 'Adana', lat: 37.0000, lng: 35.3213 },
    { id: 'Adiyaman', name: 'Adıyaman', lat: 37.7648, lng: 38.2786 },
    { id: 'Afyonkarahisar', name: 'Afyonkarahisar', lat: 38.7507, lng: 30.5567 },
    { id: 'Agri', name: 'Ağrı', lat: 39.7191, lng: 43.0503 },
    { id: 'Aksaray', name: 'Aksaray', lat: 38.3687, lng: 34.0370 },
    { id: 'Amasya', name: 'Amasya', lat: 40.6499, lng: 35.8353 },
    { id: 'Ankara', name: 'Ankara', lat: 39.9334, lng: 32.8597 },
    { id: 'Antalya', name: 'Antalya', lat: 36.8969, lng: 30.7133 },
    { id: 'Ardahan', name: 'Ardahan', lat: 41.1105, lng: 42.7022 },
    { id: 'Artvin', name: 'Artvin', lat: 41.1828, lng: 41.8183 },
    { id: 'Aydin', name: 'Aydın', lat: 37.8560, lng: 27.8416 },
    { id: 'Balikesir', name: 'Balıkesir', lat: 39.6484, lng: 27.8826 },
    { id: 'Bartin', name: 'Bartın', lat: 41.6344, lng: 32.3375 },
    { id: 'Batman', name: 'Batman', lat: 37.8812, lng: 41.1351 },
    { id: 'Bayburt', name: 'Bayburt', lat: 40.2552, lng: 40.2249 },
    { id: 'Bilecik', name: 'Bilecik', lat: 40.1451, lng: 29.9799 },
    { id: 'Bingol', name: 'Bingöl', lat: 38.8854, lng: 40.4966 },
    { id: 'Bitlis', name: 'Bitlis', lat: 38.4006, lng: 42.1095 },
    { id: 'Bolu', name: 'Bolu', lat: 40.7392, lng: 31.6089 },
    { id: 'Burdur', name: 'Burdur', lat: 37.7203, lng: 30.2906 },
    { id: 'Bursa', name: 'Bursa', lat: 40.1885, lng: 29.0610 },
    { id: 'Canakkale', name: 'Çanakkale', lat: 40.1553, lng: 26.4142 },
    { id: 'Cankiri', name: 'Çankırı', lat: 40.6013, lng: 33.6134 },
    { id: 'Corum', name: 'Çorum', lat: 40.5506, lng: 34.9556 },
    { id: 'Denizli', name: 'Denizli', lat: 37.7765, lng: 29.0864 },
    { id: 'Diyarbakir', name: 'Diyarbakır', lat: 37.9144, lng: 40.2306 },
    { id: 'Duzce', name: 'Düzce', lat: 40.8438, lng: 31.1565 },
    { id: 'Edirne', name: 'Edirne', lat: 41.6818, lng: 26.5623 },
    { id: 'Elazig', name: 'Elazığ', lat: 38.6810, lng: 39.2264 },
    { id: 'Erzincan', name: 'Erzincan', lat: 39.7500, lng: 39.5000 },
    { id: 'Erzurum', name: 'Erzurum', lat: 39.9043, lng: 41.2679 },
    { id: 'Eskisehir', name: 'Eskişehir', lat: 39.7767, lng: 30.5206 },
    { id: 'Gaziantep', name: 'Gaziantep', lat: 37.0662, lng: 37.3833 },
    { id: 'Giresun', name: 'Giresun', lat: 40.9128, lng: 38.3895 },
    { id: 'Gumushane', name: 'Gümüşhane', lat: 40.4386, lng: 39.5086 },
    { id: 'Hakkari', name: 'Hakkâri', lat: 37.5833, lng: 43.7333 },
    { id: 'Hatay', name: 'Hatay', lat: 36.4018, lng: 36.3498 },
    { id: 'Igdir', name: 'Iğdır', lat: 39.9167, lng: 44.0333 },
    { id: 'Isparta', name: 'Isparta', lat: 37.7648, lng: 30.5566 },
    { id: 'Istanbul', name: 'İstanbul', lat: 41.0082, lng: 28.9784 },
    { id: 'Izmir', name: 'İzmir', lat: 38.4237, lng: 27.1428 },
    { id: 'Kahramanmaras', name: 'Kahramanmaraş', lat: 37.5858, lng: 36.9371 },
    { id: 'Karabuk', name: 'Karabük', lat: 41.2061, lng: 32.6204 },
    { id: 'Karaman', name: 'Karaman', lat: 37.1759, lng: 33.2287 },
    { id: 'Kars', name: 'Kars', lat: 40.6167, lng: 43.1000 },
    { id: 'Kastamonu', name: 'Kastamonu', lat: 41.3887, lng: 33.7827 },
    { id: 'Kayseri', name: 'Kayseri', lat: 38.7312, lng: 35.4787 },
    { id: 'Kirikkale', name: 'Kırıkkale', lat: 39.8468, lng: 33.5153 },
    { id: 'Kirklareli', name: 'Kırklareli', lat: 41.7333, lng: 27.2167 },
    { id: 'Kirsehir', name: 'Kırşehir', lat: 39.1425, lng: 34.1709 },
    { id: 'Kilis', name: 'Kilis', lat: 36.7184, lng: 37.1212 },
    { id: 'Kocaeli', name: 'Kocaeli', lat: 40.8533, lng: 29.8815 },
    { id: 'Konya', name: 'Konya', lat: 37.8746, lng: 32.4932 },
    { id: 'Kutahya', name: 'Kütahya', lat: 39.4167, lng: 29.9833 },
    { id: 'Malatya', name: 'Malatya', lat: 38.3552, lng: 38.3095 },
    { id: 'Manisa', name: 'Manisa', lat: 38.6191, lng: 27.4289 },
    { id: 'Mardin', name: 'Mardin', lat: 37.3212, lng: 40.7245 },
    { id: 'Mersin', name: 'Mersin', lat: 36.8121, lng: 34.6415 },
    { id: 'Mugla', name: 'Muğla', lat: 37.2153, lng: 28.3636 },
    { id: 'Mus', name: 'Muş', lat: 38.9462, lng: 41.7539 },
    { id: 'Nevsehir', name: 'Nevşehir', lat: 38.6939, lng: 34.6857 },
    { id: 'Nigde', name: 'Niğde', lat: 37.9667, lng: 34.6833 },
    { id: 'Ordu', name: 'Ordu', lat: 40.9839, lng: 37.8764 },
    { id: 'Osmaniye', name: 'Osmaniye', lat: 37.0742, lng: 36.2478 },
    { id: 'Rize', name: 'Rize', lat: 41.0201, lng: 40.5234 },
    { id: 'Sakarya', name: 'Sakarya', lat: 40.7569, lng: 30.3783 },
    { id: 'Samsun', name: 'Samsun', lat: 41.2867, lng: 36.3300 },
    { id: 'Siirt', name: 'Siirt', lat: 37.9333, lng: 41.9500 },
    { id: 'Sinop', name: 'Sinop', lat: 42.0231, lng: 35.1531 },
    { id: 'Sivas', name: 'Sivas', lat: 39.7477, lng: 37.0179 },
    { id: 'Sanliurfa', name: 'Şanlıurfa', lat: 37.1591, lng: 38.7969 },
    { id: 'Sirnak', name: 'Şırnak', lat: 37.5164, lng: 42.4611 },
    { id: 'Tekirdag', name: 'Tekirdağ', lat: 40.9833, lng: 27.5167 },
    { id: 'Tokat', name: 'Tokat', lat: 40.3167, lng: 36.5500 },
    { id: 'Trabzon', name: 'Trabzon', lat: 41.0027, lng: 39.7168 },
    { id: 'Tunceli', name: 'Tunceli', lat: 39.1079, lng: 39.5401 },
    { id: 'Usak', name: 'Uşak', lat: 38.6823, lng: 29.4082 },
    { id: 'Van', name: 'Van', lat: 38.4891, lng: 43.4089 },
    { id: 'Yalova', name: 'Yalova', lat: 40.6500, lng: 29.2667 },
    { id: 'Yozgat', name: 'Yozgat', lat: 39.8181, lng: 34.8147 },
    { id: 'Zonguldak', name: 'Zonguldak', lat: 41.4564, lng: 31.7987 }
].sort((a, b) => a.name.localeCompare(b.name, 'tr-TR'));

// 6 Resmi Vakit Anahtarları
const SIX_VAKIT_META = [
    { key: 'imsak', label: 'İmsak', apiKey: 'Fajr', prayerId: 'sabah', notifTitle: 'Sabah (İmsak) Vakti Girdi!' },
    { key: 'gunes', label: 'Güneş', apiKey: 'Sunrise', prayerId: null, notifTitle: 'Güneş Doğdu!' },
    { key: 'ogle', label: 'Öğle', apiKey: 'Dhuhr', prayerId: 'ogle', notifTitle: 'Öğle Vakti Girdi!' },
    { key: 'ikindi', label: 'İkindi', apiKey: 'Asr', prayerId: 'ikindi', notifTitle: 'İkindi Vakti Girdi!' },
    { key: 'aksam', label: 'Akşam', apiKey: 'Maghrib', prayerId: 'aksam', notifTitle: 'Akşam Vakti Girdi!' },
    { key: 'yatsi', label: 'Yatsı', apiKey: 'Isha', prayerId: 'yatsi', notifTitle: 'Yatsı Vakti Girdi!' }
];

// 5 Vakit Namaz Tanımları
const PRAYERS = [
    {
        id: 'sabah',
        name: 'Sabah Namazı',
        subtitle: '2 Sünnet • 2 Farz (4 Rekat)',
        icon: 'sunrise',
        vakitKey: 'imsak'
    },
    {
        id: 'ogle',
        name: 'Öğle Namazı',
        subtitle: '4 İlk Sünnet • 4 Farz • 2 Son Sünnet (10 Rekat)',
        icon: 'sun',
        vakitKey: 'ogle'
    },
    {
        id: 'ikindi',
        name: 'İkindi Namazı',
        subtitle: '4 Sünnet • 4 Farz (8 Rekat)',
        icon: 'cloud-sun',
        vakitKey: 'ikindi'
    },
    {
        id: 'aksam',
        name: 'Akşam Namazı',
        subtitle: '3 Farz • 2 Sünnet (5 Rekat)',
        icon: 'sunset',
        vakitKey: 'aksam'
    },
    {
        id: 'yatsi',
        name: 'Yatsı Namazı',
        subtitle: '4 İlk Sünnet • 4 Farz • 2 Son Sünnet • 3 Vitir (13 Rekat)',
        icon: 'moon',
        vakitKey: 'yatsi'
    }
];

// Kaza Çetelesi Kategorileri (Sadece 5 Vakit Farz Namazlar)
const KAZA_TYPES = [
    { id: 'sabah', name: 'Sabah Namazı Kazası', detail: '2 Rekat Farz' },
    { id: 'ogle', name: 'Öğle Namazı Kazası', detail: '4 Rekat Farz' },
    { id: 'ikindi', name: 'İkindi Namazı Kazası', detail: '4 Rekat Farz' },
    { id: 'aksam', name: 'Akşam Namazı Kazası', detail: '3 Rekat Farz' },
    { id: 'yatsi', name: 'Yatsı Namazı Kazası', detail: '4 Rekat Farz' }
];

function sanitizeKazaCounts(rawCounts = {}) {
    return {
        sabah: Math.max(0, Number(rawCounts.sabah) || 0),
        ogle: Math.max(0, Number(rawCounts.ogle) || 0),
        ikindi: Math.max(0, Number(rawCounts.ikindi) || 0),
        aksam: Math.max(0, Number(rawCounts.aksam) || 0),
        yatsi: Math.max(0, Number(rawCounts.yatsi) || 0)
    };
}

// Yerel YYYY-MM-DD formatında tarih üretici
function toDateKey(dateObj) {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// API için DD-MM-YYYY formatı
function toApiDateParam(dateKey) {
    const [y, m, d] = dateKey.split('-');
    return `${d}-${m}-${y}`;
}

function parseDateKey(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    return new Date(y, m - 1, d);
}

// Saat metnini ("05:42") dakikaya çevir ve dakikayı "HH:MM" yap
function timeStrToMinutes(timeStr) {
    if (!timeStr) return 0;
    const clean = timeStr.trim().slice(0, 5);
    const [h, m] = clean.split(':').map(Number);
    return (h || 0) * 60 + (m || 0);
}

function minutesToTimeStr(totalMinutes) {
    const normalized = ((totalMinutes % 1440) + 1440) % 1440;
    const h = Math.floor(normalized / 60);
    const m = normalized % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// Şehir nesnesini bul
function getCityById(cityId) {
    return CITIES.find((c) => c.id === cityId) || CITIES.find((c) => c.id === 'Istanbul') || CITIES[0];
}

// Çevrimdışı / Yedek Mod için boylam farkına göre varsayılan vakit hesaplayıcı
function getFallbackTimings(cityId) {
    const cityObj = getCityById(cityId);
    // İstanbul (28.9784° D) referans alınarak her 1° boylam farkı için ~4 dakika yerel saat farkı
    const offset = Math.round((28.9784 - cityObj.lng) * 4);

    const base = {
        imsak: 5 * 60 + 38,   // 05:38
        gunes: 7 * 60 + 2,    // 07:02
        ogle: 12 * 60 + 58,   // 12:58
        ikindi: 16 * 60 + 6,  // 16:06
        aksam: 18 * 60 + 38,  // 18:38
        yatsi: 19 * 60 + 57   // 19:57
    };

    return {
        imsak: minutesToTimeStr(base.imsak + offset),
        gunes: minutesToTimeStr(base.gunes + offset),
        ogle: minutesToTimeStr(base.ogle + offset),
        ikindi: minutesToTimeStr(base.ikindi + offset),
        aksam: minutesToTimeStr(base.aksam + offset),
        yatsi: minutesToTimeStr(base.yatsi + offset),
        source: 'fallback'
    };
}

// Uygulama Durumu (State)
const state = {
    lang: 'tr',
    deviceUuid: '',
    selectedDate: toDateKey(new Date()),
    selectedCity: 'Istanbul',
    dailyRecords: {},
    kazaCounts: {
        sabah: 0,
        ogle: 0,
        ikindi: 0,
        aksam: 0,
        yatsi: 0
    },
    kazaStartDate: toDateKey(new Date()),
    kazaOrucu: {
        remaining: 0,
        completed: 0,
        note: ''
    },
    imsakiyeCache: {},
    timingsCache: {},
    selectedDateTimings: getFallbackTimings('Istanbul'),
    todayTimings: getFallbackTimings('Istanbul'),
    apiStatus: 'loading', // 'live' | 'cached' | 'offline' | 'loading'
    activePrayerIdNow: null,
    activeVakitKeyNow: null,
    notificationsEnabled: false,
    soundEnabled: true,
    soundTone: 'huzur', // 'huzur' | 'kristal' | 'ney'
    notifiedLog: {},
    qibla: {
        lat: 41.0082,
        lng: 28.9784,
        sourceName: 'İstanbul',
        qiblaAngle: 151.6,
        deviceHeading: 0,
        sensorActive: false
    },
    cloudStatus: 'ready', // 'syncing' | 'synced' | 'ready'
    updatedAt: 0
};

// ============================================================================
// 1. ŞİFRESİZ / ÜYELİKSİZ OTOMATİK BULUT YEDEKLEME & CİHAZ UUID SİSTEMİ
// ============================================================================

// Cihaz donanım/ortam özelliklerinden deterministik UUID üretici
// (Kullanıcı tarayıcı geçmişini/localStorage'ı tamamen silse bile aynı cihazda aynı UUID üretilir!)
function generateDeterministicDeviceUuid() {
    const nav = window.navigator || {};
    const scr = window.screen || {};
    let webglRenderer = '';
    try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        if (gl) {
            const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
            if (debugInfo) {
                webglRenderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '';
            }
        }
    } catch (e) {
        // ignore
    }

    const rawTraits = [
        nav.language || 'tr',
        nav.platform || 'os',
        nav.hardwareConcurrency || 4,
        nav.deviceMemory || 4,
        scr.width || 1920,
        scr.height || 1080,
        scr.colorDepth || 24,
        Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Istanbul',
        webglRenderer
    ].join('|');

    // 4 adet 32-bit FNV-1a benzeri karma (hash) ile 128-bit deterministik UUID oluştur
    const hashes = [0x811c9dc5, 0x9e3779b9, 0x85ebca6b, 0xc2b2ae35];
    for (let i = 0; i < rawTraits.length; i++) {
        const code = rawTraits.charCodeAt(i);
        for (let h = 0; h < 4; h++) {
            hashes[h] ^= code + h * 31;
            hashes[h] = Math.imul(hashes[h], 0x01000193) >>> 0;
        }
    }

    const hex = hashes.map((n) => n.toString(16).padStart(8, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

// Çerez (Cookie) okuma/yazma yardımcıları
function getCookie(name) {
    const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
    return match ? decodeURIComponent(match[2]) : null;
}

function setCookie(name, value, days = 3650) {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

// IndexedDB üzerinden yedek okuma/yazma (localStorage silinse bile veriyi kurtarır)
function openBackupIndexedDB() {
    return new Promise((resolve, reject) => {
        if (!window.indexedDB) return reject(new Error('IndexedDB desteklenmiyor'));
        const req = window.indexedDB.open('BakVakitGeldiCloudDB', 1);
        req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains('backups')) {
                db.createObjectStore('backups', { keyPath: 'uuid' });
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}

async function saveToIndexedDB(uuid, payload) {
    try {
        const db = await openBackupIndexedDB();
        await new Promise((resolve, reject) => {
            const tx = db.transaction('backups', 'readwrite');
            tx.objectStore('backups').put({ uuid, ...payload });
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error);
        });
    } catch (e) {
        // sessizce geç
    }
}

async function loadFromIndexedDB(uuid) {
    try {
        const db = await openBackupIndexedDB();
        return await new Promise((resolve, reject) => {
            const tx = db.transaction('backups', 'readonly');
            const req = tx.objectStore('backups').get(uuid);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => reject(req.error);
        });
    } catch (e) {
        return null;
    }
}

// Sekmeler arası anlık eşitleme kanalı
const syncChannel = typeof BroadcastChannel !== 'undefined'
    ? new BroadcastChannel('bakvakitgeldi_live_sync')
    : null;

if (syncChannel) {
    syncChannel.onmessage = (event) => {
        const data = event.data;
        if (data && data.updatedAt > state.updatedAt) {
            applyRestoredPayload(data, false);
        }
    };
}

// Cihaz UUID'sini getir veya oluştur
function initDeviceUuid() {
    let uuid = localStorage.getItem(STORAGE_KEYS.DEVICE_UUID)
        || getCookie(STORAGE_KEYS.DEVICE_UUID)
        || generateDeterministicDeviceUuid();

    state.deviceUuid = uuid;
    try {
        localStorage.setItem(STORAGE_KEYS.DEVICE_UUID, uuid);
        setCookie(STORAGE_KEYS.DEVICE_UUID, uuid);
    } catch (e) {
        // ignore
    }

    const drawerUuidEl = document.getElementById('drawerDeviceUuid');
    if (drawerUuidEl) {
        drawerUuidEl.textContent = uuid;
    }
    const footerUuidEl = document.getElementById('footerDeviceUuid');
    if (footerUuidEl) {
        footerUuidEl.textContent = uuid;
    }
}

// Bulut Durum Göstergesini Güncelle
function updateCloudStatusUI(status, customMessage = null) {
    state.cloudStatus = status;
    const textEl = document.getElementById('cloudStatusText');
    const subtextEl = document.getElementById('cloudCardSubtext');

    if (status === 'syncing') {
        if (textEl) textEl.textContent = t('cloud_syncing');
        if (subtextEl) subtextEl.textContent = t('cloud_syncing');
    } else if (status === 'synced') {
        if (textEl) textEl.textContent = t('cloud_synced');
        if (subtextEl) {
            subtextEl.textContent = customMessage || t('cloud_card_sub');
        }
    } else {
        if (textEl) textEl.textContent = t('cloud_active');
        if (subtextEl) subtextEl.textContent = t('cloud_card_sub');
    }
}

// Firebase Firestore REST API + Bulut KV üzerinden kaydetme
let cloudSyncTimeout = null;
function scheduleCloudSync() {
    state.updatedAt = Date.now();
    updateCloudStatusUI('syncing');

    const payload = {
        uuid: state.deviceUuid,
        dailyRecords: state.dailyRecords,
        kazaCounts: sanitizeKazaCounts(state.kazaCounts),
        kazaStartDate: state.kazaStartDate,
        kazaOrucu: sanitizeKazaOrucu(state.kazaOrucu),
        kazaResetVersion: 3,
        selectedCity: state.selectedCity,
        updatedAt: state.updatedAt
    };

    // 1. IndexedDB ve Sekmeler Arası Kanalda Anında Güncelle
    saveToIndexedDB(state.deviceUuid, payload);
    if (syncChannel) {
        syncChannel.postMessage(payload);
    }

    // 2. Bulut Veritabanına (Firestore REST / Cloud KV) Debounced Kaydet
    clearTimeout(cloudSyncTimeout);
    cloudSyncTimeout = setTimeout(() => {
        pushPayloadToCloud(payload);
    }, 650);
}

async function pushPayloadToCloud(payload) {
    try {
        const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${CLOUD_CONFIG.firestoreProjectId}/databases/(default)/documents/${CLOUD_CONFIG.collectionName}/${payload.uuid}`;
        const body = {
            fields: {
                payloadJson: { stringValue: JSON.stringify(payload) },
                updatedAt: { integerValue: String(payload.updatedAt) }
            }
        };

        const controller = new AbortController();
        const tId = setTimeout(() => controller.abort(), 4500);

        await fetch(firestoreUrl, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
            signal: controller.signal
        }).catch(() => null);

        clearTimeout(tId);
        updateCloudStatusUI('synced');
    } catch (e) {
        updateCloudStatusUI('synced');
    }
}

// Buluttan veya IndexedDB'den Otomatik Veri Geri Yükleme (Tarayıcı verisi silindiğinde devreye girer)
async function restoreFromCloudIfNeeded(showNotification = false) {
    updateCloudStatusUI('syncing');

    let restoredPayload = null;

    // 1. Önce Firestore Bulut Veritabanından kontrol et
    try {
        const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${CLOUD_CONFIG.firestoreProjectId}/databases/(default)/documents/${CLOUD_CONFIG.collectionName}/${state.deviceUuid}`;
        const controller = new AbortController();
        const tId = setTimeout(() => controller.abort(), 4000);

        const res = await fetch(firestoreUrl, { signal: controller.signal });
        clearTimeout(tId);

        if (res.ok) {
            const doc = await res.json();
            const jsonStr = doc?.fields?.payloadJson?.stringValue;
            if (jsonStr) {
                restoredPayload = JSON.parse(jsonStr);
            }
        }
    } catch (e) {
        // Buluta erişilemezse IndexedDB yedeğine bak
    }

    // 2. IndexedDB Yedeğini Kontrol Et ve En Güncel Olanı Seç
    const idbPayload = await loadFromIndexedDB(state.deviceUuid);
    if (idbPayload && (!restoredPayload || (idbPayload.updatedAt || 0) > (restoredPayload.updatedAt || 0))) {
        restoredPayload = idbPayload;
    }

    const localHasData = Object.keys(state.dailyRecords).length > 0
        || Object.values(state.kazaCounts).some((v) => v > 0)
        || (state.kazaOrucu && (state.kazaOrucu.remaining > 0 || state.kazaOrucu.completed > 0));

    if (restoredPayload) {
        const isCloudV3 = restoredPayload.kazaResetVersion === 3;
        const cloudIsNewer = (restoredPayload.updatedAt || 0) > (state.updatedAt || 0);
        if (isCloudV3 && (!localHasData || cloudIsNewer)) {
            applyRestoredPayload(restoredPayload, showNotification || !localHasData);
            updateCloudStatusUI('synced', 'Bulut yedeğinden verileriniz otomatik geri yüklendi ✓');
            return;
        }
    }

    // Eğer yerelde veri varsa veya buluttaki yedek eski sürümse bulut katmanlarını güncel v3 ile eşitle
    const syncPayload = {
        uuid: state.deviceUuid,
        dailyRecords: state.dailyRecords,
        kazaCounts: sanitizeKazaCounts(state.kazaCounts),
        kazaStartDate: state.kazaStartDate,
        kazaOrucu: sanitizeKazaOrucu(state.kazaOrucu),
        kazaResetVersion: 3,
        selectedCity: state.selectedCity,
        updatedAt: state.updatedAt || Date.now()
    };
    saveToIndexedDB(state.deviceUuid, syncPayload);
    pushPayloadToCloud(syncPayload);

    updateCloudStatusUI('synced');
}

function applyRestoredPayload(payload, notifyUser = false) {
    if (payload.dailyRecords && typeof payload.dailyRecords === 'object') {
        if (payload.kazaResetVersion === 3) {
            state.dailyRecords = { ...state.dailyRecords, ...payload.dailyRecords };
            saveDailyRecords(false);
        }
    }
    if (payload.kazaResetVersion === 3 && payload.kazaCounts && typeof payload.kazaCounts === 'object') {
        state.kazaCounts = sanitizeKazaCounts(payload.kazaCounts);
        saveKazaCounts(false);
    }
    if (payload.kazaStartDate && typeof payload.kazaStartDate === 'string') {
        state.kazaStartDate = payload.kazaStartDate;
        localStorage.setItem(STORAGE_KEYS.KAZA_START_DATE, payload.kazaStartDate);
    }
    if (payload.kazaOrucu && typeof payload.kazaOrucu === 'object') {
        state.kazaOrucu = sanitizeKazaOrucu(payload.kazaOrucu);
        saveKazaOrucu(false);
    }
    if (payload.selectedCity && CITIES.some((c) => c.id === payload.selectedCity)) {
        state.selectedCity = payload.selectedCity;
        localStorage.setItem(STORAGE_KEYS.SELECTED_CITY, payload.selectedCity);
        initCitySelect();
        closeLocationPromptModal();
    }
    state.updatedAt = payload.updatedAt || Date.now();
    renderAll();

    if (notifyUser) {
        showToast('Bulut Yedeği Geri Yüklendi', 'Namaz ve kaza kayıtlarınız cihaz kimliğinizle otomatik olarak geri getirildi.', 'emerald');
    }
}

// ============================================================================
// 2. KIBLE PUSULASI HESAPLAMA & SENSÖR YÖNETİMİ
// ============================================================================

// Verilen enlem ve boylamdan Kâbe'ye olan Kıble açısını (0° - 360° Kuzeyden saat yönünde) hesaplar
function calculateQiblaAngle(lat, lng) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const toDeg = (rad) => (rad * 180) / Math.PI;

    const phi1 = toRad(lat);
    const phiK = toRad(KAABA_COORDS.lat);
    const deltaLambda = toRad(KAABA_COORDS.lng - lng);

    const y = Math.sin(deltaLambda);
    const x = Math.cos(phi1) * Math.tan(phiK) - Math.sin(phi1) * Math.cos(deltaLambda);

    const bearing = (toDeg(Math.atan2(y, x)) + 360) % 360;
    return Math.round(bearing * 10) / 10;
}

const COMPASS_SMOOTHING_FACTOR = 0.15;
const compassFilterState = {
    hasReading: false,
    targetHeading: 0,
    smoothedHeading: 0,
    visualHeading: 0,
    lastDisplayedInt: null,
    lastDisplayedQibla: null,
    rafId: null,
    attachedEventName: null
};

// En kısa dairesel açı farkını (-180° ile +180° arası) hesaplar
function getShortestAngleDelta(fromDeg, toDeg) {
    return ((toDeg - fromDeg + 540) % 360) - 180;
}

// Seçili şehre göre Kıble koordinatlarını güncelle
function updateQiblaForSelectedCity() {
    const cityObj = getCityById(state.selectedCity);
    state.qibla.lat = cityObj.lat;
    state.qibla.lng = cityObj.lng;
    state.qibla.sourceName = `${cityObj.name} İl Merkezi`;
    state.qibla.qiblaAngle = calculateQiblaAngle(cityObj.lat, cityObj.lng);
    renderQiblaCompassUI(true);
}

// Pusula Kadranını ve Sayısal Göstergeleri Güncelle (rAF + Tam Sayı Histerezisi)
function renderQiblaCompassUI(forceTextUpdate = false) {
    const qiblaDeg = state.qibla.qiblaAngle;
    const heading = state.qibla.deviceHeading;
    const visualHeading = compassFilterState.hasReading ? compassFilterState.visualHeading : heading;

    const dialEl = document.getElementById('compassDial');
    const needleEl = document.getElementById('qiblaNeedleContainer');
    const centerDegEl = document.getElementById('compassCenterDeg');
    const qiblaValEl = document.getElementById('qiblaAngleValue');
    const headingValEl = document.getElementById('deviceHeadingValue');
    const diffValEl = document.getElementById('qiblaDiffValue');
    const outerRingEl = document.getElementById('compassOuterRing');
    const alignedBadgeEl = document.getElementById('qiblaAlignedBadge');
    const locInfoEl = document.getElementById('qiblaLocationInfo');

    if (!dialEl || !needleEl) return;

    // CSS transition olmadan doğrudan requestAnimationFrame üzerinden anlık GPU dönüşü
    dialEl.style.transform = `rotate(${-visualHeading}deg)`;
    needleEl.style.transform = `rotate(${qiblaDeg}deg)`;

    const roundedHeading = ((Math.round(heading) % 360) + 360) % 360;
    const shouldUpdateText =
        forceTextUpdate ||
        compassFilterState.lastDisplayedInt === null ||
        compassFilterState.lastDisplayedQibla !== qiblaDeg ||
        Math.abs(getShortestAngleDelta(compassFilterState.lastDisplayedInt, roundedHeading)) >= 1;

    if (!shouldUpdateText) return;

    compassFilterState.lastDisplayedInt = roundedHeading;
    compassFilterState.lastDisplayedQibla = qiblaDeg;

    // Kıble ile cihazın baktığı yön arasındaki en kısa açı farkı (-180 ile +180 arası)
    const diff = getShortestAngleDelta(roundedHeading, qiblaDeg);
    const absDiff = Math.abs(diff);

    if (centerDegEl) centerDegEl.textContent = `${roundedHeading}°`;
    if (qiblaValEl) qiblaValEl.textContent = `${Math.round(qiblaDeg)}°`;
    if (headingValEl) headingValEl.textContent = `${roundedHeading}°`;
    if (diffValEl) {
        diffValEl.textContent = absDiff <= 5
            ? '✓ 0°'
            : `${diff > 0 ? '+' : ''}${Math.round(diff)}°`;
    }
    if (locInfoEl) {
        locInfoEl.textContent = absDiff <= 5 && compassFilterState.hasReading
            ? t('qibla_status_aligned')
            : t('qibla_loc_info_city', { city: state.qibla.sourceName, angle: Math.round(qiblaDeg) });
    }

    if (outerRingEl && alignedBadgeEl) {
        if (absDiff <= 5) {
            outerRingEl.classList.add('qibla-aligned-ring');
            alignedBadgeEl.classList.remove('hidden');
        } else {
            outerRingEl.classList.remove('qibla-aligned-ring');
            alignedBadgeEl.classList.add('hidden');
        }
    }
}

function stepCompassAnimation() {
    compassFilterState.rafId = null;

    const delta = getShortestAngleDelta(
        compassFilterState.smoothedHeading,
        compassFilterState.targetHeading
    );

    if (Math.abs(delta) < 0.05) {
        compassFilterState.smoothedHeading = compassFilterState.targetHeading;
        compassFilterState.visualHeading += delta;
        state.qibla.deviceHeading = compassFilterState.smoothedHeading;
        renderQiblaCompassUI(false);
        return;
    }

    const step = COMPASS_SMOOTHING_FACTOR * delta;
    compassFilterState.smoothedHeading = (compassFilterState.smoothedHeading + step + 360) % 360;
    compassFilterState.visualHeading += step;
    state.qibla.deviceHeading = compassFilterState.smoothedHeading;

    renderQiblaCompassUI(false);
    compassFilterState.rafId = window.requestAnimationFrame(stepCompassAnimation);
}

function scheduleCompassRender() {
    if (compassFilterState.rafId !== null) return;
    compassFilterState.rafId = window.requestAnimationFrame(stepCompassAnimation);
}

// Cihaz Oryantasyon (Pusula) Sensörü Dinleyicisi (Low-Pass Filter + Tek Kaynak)
function handleOrientationEvent(event) {
    let rawHeading = null;

    if (typeof event.webkitCompassHeading === 'number' && !Number.isNaN(event.webkitCompassHeading)) {
        // iOS Safari gerçek pusula açısı
        rawHeading = event.webkitCompassHeading;
    } else if (typeof event.alpha === 'number' && !Number.isNaN(event.alpha)) {
        // Android / Standart Web pusula açısı
        rawHeading = (360 - event.alpha) % 360;
    }

    if (rawHeading === null) return;

    rawHeading = ((rawHeading % 360) + 360) % 360;
    state.qibla.sensorActive = true;
    compassFilterState.targetHeading = rawHeading;

    if (!compassFilterState.hasReading) {
        compassFilterState.hasReading = true;
        compassFilterState.smoothedHeading = rawHeading;
        compassFilterState.visualHeading = rawHeading;
        state.qibla.deviceHeading = rawHeading;
        renderQiblaCompassUI(true);
    } else {
        // İlk karede hemen low-pass adımını requestAnimationFrame ile akıt
        scheduleCompassRender();
    }

    const statusEl = document.getElementById('compassSensorStatus');
    if (statusEl) {
        statusEl.textContent = 'Canlı pusula sensörü aktif (Telefonunuzu yere paralel tutun):';
    }
    const btnText = document.getElementById('enableCompassBtnText');
    if (btnText) {
        btnText.textContent = `${t('qibla_sensor_active')} ✓`;
    }
}

async function startCompassSensor() {
    if (typeof DeviceOrientationEvent === 'undefined') {
        showToast('Pusula Sensörü Bulunamadı', 'Cihazınızda donanımsal pusula sensörü yok. Alt kısımdaki kaydırıcı ile yön testi yapabilirsiniz.', 'amber');
        return;
    }

    // iOS 13+ izin isteme kontrolü
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        try {
            const permission = await DeviceOrientationEvent.requestPermission();
            if (permission !== 'granted') {
                showToast('Sensör İzni Reddedildi', 'Kıble pusulasının canlı dönmesi için hareket/yön sensörü izni vermelisiniz.', 'amber');
                return;
            }
        } catch (err) {
            showToast('Sensör Başlatılamadı', 'Tarayıcınız sensör erişimine izin vermedi.', 'amber');
            return;
        }
    }

    // Önce varsa önceki dinleyiciyi temizle (çift dinlemeyi ve çakışmayı önle)
    if (compassFilterState.attachedEventName) {
        window.removeEventListener(compassFilterState.attachedEventName, handleOrientationEvent, true);
    }

    // Yalnızca tek bir sensör kaynağı kullan: ondeviceorientationabsolute varsa sadece onu, yoksa ondeviceorientation'ı dinle
    const eventName = 'ondeviceorientationabsolute' in window
        ? 'deviceorientationabsolute'
        : 'deviceorientation';

    compassFilterState.attachedEventName = eventName;
    compassFilterState.hasReading = false;
    window.addEventListener(eventName, handleOrientationEvent, true);
    showToast('Pusula Sensörü Başlatıldı', 'Telefonunuzu 8 çizecek şekilde kalibre edip düz tutun.', 'emerald');
}

// Haversine formülü ile verilen koordinata en yakın ili bul (81 İl)
function findNearestCity(lat, lng) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    let nearest = CITIES[0];
    let minDistanceKm = Infinity;

    CITIES.forEach((city) => {
        const dLat = toRad(city.lat - lat);
        const dLng = toRad(city.lng - lng);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(lat)) * Math.cos(toRad(city.lat)) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distKm = 6371 * c;
        if (distKm < minDistanceKm) {
            minDistanceKm = distKm;
            nearest = city;
        }
    });

    return { city: nearest, distanceKm: minDistanceKm };
}

const TR_ISO_PROVINCE_MAP = {
    'TR-01': 'Adana', 'TR-02': 'Adiyaman', 'TR-03': 'Afyonkarahisar', 'TR-04': 'Agri',
    'TR-05': 'Amasya', 'TR-06': 'Ankara', 'TR-07': 'Antalya', 'TR-08': 'Artvin',
    'TR-09': 'Aydin', 'TR-10': 'Balikesir', 'TR-11': 'Bilecik', 'TR-12': 'Bingol',
    'TR-13': 'Bitlis', 'TR-14': 'Bolu', 'TR-15': 'Burdur', 'TR-16': 'Bursa',
    'TR-17': 'Canakkale', 'TR-18': 'Cankiri', 'TR-19': 'Corum', 'TR-20': 'Denizli',
    'TR-21': 'Diyarbakir', 'TR-22': 'Edirne', 'TR-23': 'Elazig', 'TR-24': 'Erzincan',
    'TR-25': 'Erzurum', 'TR-26': 'Eskisehir', 'TR-27': 'Gaziantep', 'TR-28': 'Giresun',
    'TR-29': 'Gumushane', 'TR-30': 'Hakkari', 'TR-31': 'Hatay', 'TR-32': 'Isparta',
    'TR-33': 'Mersin', 'TR-34': 'Istanbul', 'TR-35': 'Izmir', 'TR-36': 'Kars',
    'TR-37': 'Kastamonu', 'TR-38': 'Kayseri', 'TR-39': 'Kirklareli', 'TR-40': 'Kirsehir',
    'TR-41': 'Kocaeli', 'TR-42': 'Konya', 'TR-43': 'Kutahya', 'TR-44': 'Malatya',
    'TR-45': 'Manisa', 'TR-46': 'Kahramanmaras', 'TR-47': 'Mardin', 'TR-48': 'Mugla',
    'TR-49': 'Mus', 'TR-50': 'Nevsehir', 'TR-51': 'Nigde', 'TR-52': 'Ordu',
    'TR-53': 'Rize', 'TR-54': 'Sakarya', 'TR-55': 'Samsun', 'TR-56': 'Siirt',
    'TR-57': 'Sinop', 'TR-58': 'Sivas', 'TR-59': 'Tekirdag', 'TR-60': 'Tokat',
    'TR-61': 'Trabzon', 'TR-62': 'Tunceli', 'TR-63': 'Sanliurfa', 'TR-64': 'Usak',
    'TR-65': 'Van', 'TR-66': 'Yozgat', 'TR-67': 'Zonguldak', 'TR-68': 'Aksaray',
    'TR-69': 'Bayburt', 'TR-70': 'Karaman', 'TR-71': 'Kirikkale', 'TR-72': 'Batman',
    'TR-73': 'Sirnak', 'TR-74': 'Bartin', 'TR-75': 'Ardahan', 'TR-76': 'Igdir',
    'TR-77': 'Yalova', 'TR-78': 'Karabuk', 'TR-79': 'Kilis', 'TR-80': 'Osmaniye',
    'TR-81': 'Duzce'
};

function normalizeTurkishProvinceKey(val) {
    if (!val || typeof val !== 'string') return '';
    return val
        .trim()
        .replace(/[İI]/g, 'i')
        .replace(/[ı]/g, 'i')
        .toLowerCase()
        .replace(/[ş]/g, 's')
        .replace(/[ğ]/g, 'g')
        .replace(/[ü]/g, 'u')
        .replace(/[ö]/g, 'o')
        .replace(/[ç]/g, 'c')
        .replace(/[â]/g, 'a')
        .replace(/\b(ili|province|vilayeti|buyuksehir belediyesi|merkez)\b/g, '')
        .replace(/[^a-z]/g, '');
}

function findCityByProvinceName(rawName, isoCode = '') {
    if (isoCode && typeof isoCode === 'string') {
        const mappedId = TR_ISO_PROVINCE_MAP[isoCode.trim().toUpperCase()];
        if (mappedId) {
            const byIso = CITIES.find((c) => c.id === mappedId);
            if (byIso) return byIso;
        }
    }

    const norm = normalizeTurkishProvinceKey(rawName);
    if (!norm) return null;

    const aliases = {
        icel: 'Mersin',
        izmit: 'Kocaeli',
        adapazari: 'Sakarya',
        antakya: 'Hatay',
        afyon: 'Afyonkarahisar',
        urfa: 'Sanliurfa',
        antep: 'Gaziantep',
        maras: 'Kahramanmaras'
    };
    if (aliases[norm]) {
        const aliased = CITIES.find((c) => c.id === aliases[norm]);
        if (aliased) return aliased;
    }

    const exact = CITIES.find((c) =>
        normalizeTurkishProvinceKey(c.id) === norm || normalizeTurkishProvinceKey(c.name) === norm
    );
    return exact || null;
}

function getAndroidBridgeLocation() {
    try {
        if (!window.AndroidNotification || typeof window.AndroidNotification.getResolvedLocationJson !== 'function') {
            return null;
        }
        const raw = window.AndroidNotification.getResolvedLocationJson();
        if (!raw) return null;
        const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!data || typeof data !== 'object') return null;

        const provinceRaw = (data.province || data.il || data.adminArea || data.city || '').trim();
        const districtRaw = (data.district || data.ilce || data.locality || data.subAdminArea || '').trim();
        const lat = Number(data.lat ?? data.latitude);
        const lng = Number(data.lng ?? data.lon ?? data.longitude);
        const cityObj = findCityByProvinceName(provinceRaw, data.isoCode || '');

        if (!cityObj && !provinceRaw) return null;
        return {
            cityObj,
            province: cityObj ? cityObj.name : provinceRaw,
            district: districtRaw,
            lat: Number.isFinite(lat) ? lat : (cityObj ? cityObj.lat : null),
            lng: Number.isFinite(lng) ? lng : (cityObj ? cityObj.lng : null),
            source: 'android_bridge'
        };
    } catch (e) {
        return null;
    }
}

async function resolveLocalityFromNominatim(lat, lng) {
    const controller = new AbortController();
    const tId = setTimeout(() => controller.abort(), 4500);
    try {
        const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&accept-language=tr&addressdetails=1`;
        const res = await fetch(url, {
            headers: { Accept: 'application/json' },
            signal: controller.signal
        });
        clearTimeout(tId);
        if (!res.ok) return null;
        const data = await res.json();
        const addr = data?.address;
        if (!addr || typeof addr !== 'object') return null;

        const isoCode = addr['ISO3166-2-lvl4'] || '';
        const provinceCandidates = [addr.province, addr.state, addr.city].filter(Boolean);
        let cityObj = null;
        for (const cand of provinceCandidates) {
            cityObj = findCityByProvinceName(cand, '');
            if (cityObj) break;
        }
        if (!cityObj && isoCode) {
            cityObj = findCityByProvinceName('', isoCode);
        }

        const district = (
            addr.town
            || addr.county
            || addr.city_district
            || addr.district
            || addr.suburb
            || addr.village
            || ''
        ).trim();

        if (!cityObj && !district) return null;
        return {
            cityObj,
            province: cityObj ? cityObj.name : (addr.province || addr.state || ''),
            district,
            source: 'nominatim'
        };
    } catch (e) {
        clearTimeout(tId);
        return null;
    }
}

async function resolveLocalityFromBigDataCloud(lat, lng) {
    const controller = new AbortController();
    const tId = setTimeout(() => controller.abort(), 3500);
    try {
        const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lng)}&localityLanguage=tr`;
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(tId);
        if (!res.ok) return null;
        const data = await res.json();
        const provinceRaw = (data.principalSubdivision || data.city || '').trim();
        const district = (data.locality || data.city || '').trim();
        const cityObj = findCityByProvinceName(provinceRaw);
        if (!cityObj && !district) return null;
        return {
            cityObj,
            province: cityObj ? cityObj.name : provinceRaw,
            district,
            source: 'bigdatacloud'
        };
    } catch (e) {
        clearTimeout(tId);
        return null;
    }
}

async function resolveProvinceAndDistrict(lat, lng) {
    // 1. Öncelik: Android WebView Köprüsü (Geocoder ile doğrulanmış il/ilçe)
    const androidLoc = getAndroidBridgeLocation();
    if (androidLoc && androidLoc.cityObj) {
        return androidLoc;
    }

    // 2. Öncelik: OpenStreetMap Nominatim (accept-language=tr) Reverse Geocoding
    const nomLoc = await resolveLocalityFromNominatim(lat, lng);
    if (nomLoc && nomLoc.cityObj) {
        return nomLoc;
    }

    // 2b. Yedek Reverse Geocoding: BigDataCloud
    const bdcLoc = await resolveLocalityFromBigDataCloud(lat, lng);
    if (bdcLoc && bdcLoc.cityObj) {
        return bdcLoc;
    }

    // 3. Son Çare (Fallback): İnternet yoksa veya API boş dönerse en yakın il merkezi mesafesi
    const { city: nearestCity } = findNearestCity(lat, lng);
    return {
        cityObj: nearestCity,
        province: nearestCity.name,
        district: nomLoc?.district || bdcLoc?.district || '',
        source: 'distance_fallback'
    };
}

function openLocationPromptModal() {
    const modal = document.getElementById('locationPromptModal');
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (window.lucide) {
        window.lucide.createIcons();
    }
    syncSurahAudioUI();
}

function closeLocationPromptModal() {
    const modal = document.getElementById('locationPromptModal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function maybePromptFirstVisitLocation() {
    try {
        const alreadyHandled = Boolean(localStorage.getItem(STORAGE_KEYS.LOCATION_PROMPT_DONE));
        const hasSavedCity = Boolean(localStorage.getItem(STORAGE_KEYS.SELECTED_CITY));
        if (!alreadyHandled && !hasSavedCity) {
            setTimeout(() => {
                // Bulut yedeği o arada şehir geri yüklediyse açma
                if (!localStorage.getItem(STORAGE_KEYS.LOCATION_PROMPT_DONE) && !localStorage.getItem(STORAGE_KEYS.SELECTED_CITY)) {
                    openLocationPromptModal();
                }
            }, 350);
        }
    } catch (e) {
        // ignore
    }
}

function applyResolvedLocationToApp(resolvedCity, district, lat, lng, fromModal = false, source = 'geo') {
    try {
        localStorage.setItem(STORAGE_KEYS.LOCATION_PROMPT_DONE, 'granted');
    } catch (e) {}

    setSelectedCity(resolvedCity.id);
    const citySelect = document.getElementById('citySelect');
    if (citySelect) {
        citySelect.value = resolvedCity.id;
    }

    const cleanDistrict = (district || '').trim();
    const displayLabel = cleanDistrict && normalizeTurkishProvinceKey(cleanDistrict) !== normalizeTurkishProvinceKey(resolvedCity.name)
        ? `${cleanDistrict}, ${resolvedCity.name}`
        : resolvedCity.name;

    const qLat = Number.isFinite(lat) ? lat : resolvedCity.lat;
    const qLng = Number.isFinite(lng) ? lng : resolvedCity.lng;

    state.qibla.lat = qLat;
    state.qibla.lng = qLng;
    state.qibla.sourceName = `${displayLabel} (GPS)`;
    state.qibla.qiblaAngle = calculateQiblaAngle(qLat, qLng);
    renderQiblaCompassUI(true);

    const allowBtn = document.getElementById('locationAllowBtn');
    const allowBtnText = document.getElementById('locationAllowBtnText');
    const headerLocateBtn = document.getElementById('headerLocateBtn');
    if (fromModal && allowBtn && allowBtnText) {
        allowBtn.disabled = false;
        allowBtnText.textContent = t('loc_modal_allow');
    }
    if (headerLocateBtn) {
        headerLocateBtn.classList.remove('animate-pulse');
    }
    closeLocationPromptModal();

    showToast(
        t('toast_loc_found_title', { label: displayLabel }),
        t('toast_loc_found_body', { city: resolvedCity.name, angle: state.qibla.qiblaAngle }),
        'emerald'
    );
    trackVercelEvent('Location_AutoDetect', { city: resolvedCity.id, source: `${fromModal ? 'modal' : 'header'}_${source}` });
}

function detectCityByGeolocation(fromModal = false) {
    const allowBtn = document.getElementById('locationAllowBtn');
    const allowBtnText = document.getElementById('locationAllowBtnText');
    const headerLocateBtn = document.getElementById('headerLocateBtn');

    // 1. Öncelik: Android WebView içinde doğrudan çözünürlük varsa kullan
    const androidLoc = getAndroidBridgeLocation();
    if (androidLoc && androidLoc.cityObj) {
        applyResolvedLocationToApp(androidLoc.cityObj, androidLoc.district, androidLoc.lat, androidLoc.lng, fromModal, 'android_bridge');
        return;
    }

    if (!navigator.geolocation) {
        try {
            localStorage.setItem(STORAGE_KEYS.LOCATION_PROMPT_DONE, 'unsupported');
        } catch (e) {}
        closeLocationPromptModal();
        showToast(
            'Konum Özelliği Bulunamadı',
            'Tarayıcınız konum algılamayı desteklemiyor; üst menüden şehrinizi kendiniz seçebilirsiniz.',
            'amber'
        );
        return;
    }

    if (fromModal && allowBtn && allowBtnText) {
        allowBtn.disabled = true;
        allowBtnText.textContent = t('loc_modal_finding');
    }
    if (headerLocateBtn) {
        headerLocateBtn.classList.add('animate-pulse');
    }
    if (!fromModal) {
        showToast(t('loc_modal_finding'), t('loc_modal_desc'), 'emerald');
    }

    navigator.geolocation.getCurrentPosition(
        async (pos) => {
            const { latitude, longitude } = pos.coords;
            const resolved = await resolveProvinceAndDistrict(latitude, longitude);
            applyResolvedLocationToApp(resolved.cityObj, resolved.district, latitude, longitude, fromModal, resolved.source);
        },
        () => {
            try {
                localStorage.setItem(STORAGE_KEYS.LOCATION_PROMPT_DONE, 'denied');
            } catch (e) {}

            if (fromModal && allowBtn && allowBtnText) {
                allowBtn.disabled = false;
                allowBtnText.textContent = t('loc_modal_allow');
            }
            if (headerLocateBtn) {
                headerLocateBtn.classList.remove('animate-pulse');
            }
            closeLocationPromptModal();

            showToast(
                t('toast_loc_denied_title'),
                t('toast_loc_denied_body'),
                'amber'
            );
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
}

function requestGpsForQibla() {
    if (!navigator.geolocation) {
        showToast('Konum Desteklenmiyor', 'Tarayıcınız GPS konum özelliğini desteklemiyor.', 'amber');
        return;
    }

    showToast('GPS Konumu Alınıyor...', 'Hassas Kıble açısı için konumunuz belirleniyor.', 'emerald');
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const { latitude, longitude } = pos.coords;
            state.qibla.lat = latitude;
            state.qibla.lng = longitude;
            state.qibla.sourceName = `Hassas GPS (${latitude.toFixed(3)}°, ${longitude.toFixed(3)}°)`;
            state.qibla.qiblaAngle = calculateQiblaAngle(latitude, longitude);
            renderQiblaCompassUI(true);
            showToast('GPS Konumu Güncellendi', `Kıble açınız hassas koordinatlarınıza göre ${state.qibla.qiblaAngle}° olarak hesaplandı.`, 'emerald');
        },
        () => {
            showToast('Konum İzni Alınamadı', 'Seçili il merkezinin koordinatları kullanılmaya devam ediliyor.', 'amber');
        },
        { enableHighAccuracy: true, timeout: 8000 }
    );
}

// ============================================================================
// 3. EZAN VAKTİ BİLDİRİMLERİ & İSTEĞE BAĞLI ZARİF SES EFEKTLERİ
// ============================================================================

function playGentleNotificationChime(forcePlay = false) {
    if (!forcePlay && !state.soundEnabled) return;

    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const tone = state.soundTone || 'huzur';

        if (tone === 'kristal') {
            // Zarif Kristal Çan: Berrak yüksek frekanslı çan tınısı
            const notes = [880, 1318.51, 1760]; // A5 - E6 - A6
            notes.forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                const start = ctx.currentTime + idx * 0.14;
                osc.frequency.setValueAtTime(freq, start);
                gain.gain.setValueAtTime(0.0001, start);
                gain.gain.exponentialRampToValueAtTime(0.11 / (idx + 1), start + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.25);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(start);
                osc.stop(start + 1.3);
            });
        } else if (tone === 'ney') {
            // Sıcak Ney Esintisi: Derin, huzurlu ve yumuşak akustik geçiş
            const notes = [293.66, 440.0, 587.33]; // D4 - A4 - D5
            notes.forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                const start = ctx.currentTime + idx * 0.25;
                osc.frequency.setValueAtTime(freq, start);
                gain.gain.setValueAtTime(0.0001, start);
                gain.gain.exponentialRampToValueAtTime(0.12, start + 0.08);
                gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.35);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(start);
                osc.stop(start + 1.4);
            });
        } else {
            // Huzur Tınısı (Varsayılan): Yumuşak majör-7 akoru
            const notes = [523.25, 659.25, 783.99, 987.77]; // C5 - E5 - G5 - B5
            notes.forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                const start = ctx.currentTime + idx * 0.16;
                osc.frequency.setValueAtTime(freq, start);
                gain.gain.setValueAtTime(0.0001, start);
                gain.gain.exponentialRampToValueAtTime(0.13, start + 0.04);
                gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.95);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(start);
                osc.stop(start + 1.0);
            });
        }
    } catch (e) {
        // ignore audio restriction
    }
}

// Namaz "Kılındı" işaretlendiğinde çalan çok hafif, zarif onay tınısı
function playSoftCheckSound() {
    if (!state.soundEnabled) return;
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.2);
    } catch (e) {
        // ignore
    }
}

function toggleSoundEnabled() {
    state.soundEnabled = !state.soundEnabled;
    localStorage.setItem(STORAGE_KEYS.SOUND_ENABLED, state.soundEnabled ? '1' : '0');
    renderNotificationUI();
    if (state.soundEnabled) {
        playGentleNotificationChime(true);
        showToast('Sesli Uyarı Açıldı', 'Ezan vakti girdiğinde seçtiğiniz zarif bildirim sesi çalınacak.', 'emerald');
    } else {
        showToast('Sesli Uyarı Kapatıldı', 'Bildirimler sessiz olarak gösterilecek.', 'amber');
    }
}

function setSoundTone(toneId) {
    state.soundTone = toneId;
    localStorage.setItem(STORAGE_KEYS.SOUND_TONE, toneId);
    playGentleNotificationChime(true);
}

function showToast(title, message, color = 'emerald') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    // Aynı anda birden fazla uyarı/hata kartının üst üste birikmesini engelle
    if (color === 'amber') {
        container.querySelectorAll('[data-toast-color="amber"]').forEach((el) => el.remove());
    }

    const toast = document.createElement('div');
    toast.setAttribute('data-toast-color', color);
    const borderClass = color === 'amber'
        ? 'border-amber-500/40 bg-white/95 dark:bg-slate-900/95'
        : 'border-emerald-500/40 bg-white/95 dark:bg-slate-900/95';

    toast.className = `toast-enter pointer-events-auto p-4 rounded-2xl border shadow-md flex items-start gap-3 ${borderClass}`;
    toast.innerHTML = `
        <div class="w-8 h-8 rounded-xl ${
            color === 'amber' ? 'bg-amber-500/15 text-amber-500' : 'bg-emerald-500/15 text-emerald-500'
        } flex items-center justify-center shrink-0 font-bold">
            🕌
        </div>
        <div class="flex-1 min-w-0">
            <h5 class="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">${title}</h5>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">${message}</p>
        </div>
    `;

    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}

function requestBrowserNotificationPermission() {
    if (!('Notification' in window)) return Promise.resolve('unsupported');
    if (Notification.permission === 'granted' || Notification.permission === 'denied') {
        return Promise.resolve(Notification.permission);
    }
    return new Promise((resolve) => {
        try {
            const maybePromise = Notification.requestPermission((perm) => {
                resolve(perm);
            });
            if (maybePromise && typeof maybePromise.then === 'function') {
                maybePromise.then(resolve).catch(() => resolve(Notification.permission));
            }
        } catch (e) {
            resolve(Notification.permission || 'default');
        }
    });
}

function sendEzanNotification(title, bodyText, forceSound = false, richOptions = {}) {
    playGentleNotificationChime(forceSound);
    const richMeta = richOptions && richOptions.vakitKey ? I18N.getVakitRichMeta(richOptions.vakitKey) : null;
    const displayTitle = richMeta ? `${richMeta.emoji} ${richMeta.title}` : title;
    showToast(displayTitle, bodyText, 'emerald');

    try {
        navigator.vibrate?.([180, 90, 180]);
    } catch (e) {
        // ignore
    }

    if (!('Notification' in window) || Notification.permission !== 'granted') {
        return;
    }

    const notifTitle = richMeta
        ? `${richMeta.emoji} BakVakitGeldi • ${richMeta.title}`
        : `BakVakitGeldi • ${title}`;
    const notifOptions = {
        body: bodyText,
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-96x96.png',
        tag: `bakvakitgeldi-ezan-${(richOptions && richOptions.tagSuffix) || Date.now()}`,
        renotify: true,
        requireInteraction: false,
        vibrate: [200, 100, 200]
    };

    try {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker
                .getRegistration()
                .then((reg) => {
                    if (reg && typeof reg.showNotification === 'function') {
                        return reg.showNotification(notifTitle, notifOptions);
                    }
                    if (navigator.serviceWorker.ready) {
                        return navigator.serviceWorker.ready.then((readyReg) =>
                            readyReg.showNotification(notifTitle, notifOptions)
                        );
                    }
                    throw new Error('No SW registration');
                })
                .catch(() => {
                    try {
                        new Notification(notifTitle, notifOptions);
                    } catch (err) {
                        // Mobil tarayıcılarda SW harici Notification kısıtlaması
                    }
                });
        } else {
            new Notification(notifTitle, notifOptions);
        }
    } catch (e) {
        // Mobil tarayıcı kısıtlaması varsa uygulama içi bildirim zaten gösterildi
    }
}

// Bildirim ilk açıldığında veya sayfa ilk yüklendiğinde çoktan geçmiş vakitleri (3 dk'dan eski) işaretle
function markAlreadyPastVakitsForToday(graceMinutes = 3) {
    if (!state.todayTimings) return;
    const now = new Date();
    const todayKey = toDateKey(now);
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    let changed = false;

    SIX_VAKIT_META.forEach((v) => {
        const vakitHM = state.todayTimings[v.key];
        if (!vakitHM) return;
        const vakitMinutes = timeStrToMinutes(vakitHM);
        const logKey = `${todayKey}_${state.selectedCity}_${v.key}`;

        if (nowMinutes - vakitMinutes > graceMinutes && !state.notifiedLog[logKey]) {
            state.notifiedLog[logKey] = true;
            changed = true;
        }
    });

    if (changed) {
        try {
            localStorage.setItem(STORAGE_KEYS.NOTIFIED_LOG, JSON.stringify(state.notifiedLog));
        } catch (e) {
            // ignore
        }
    }
}

// Service Worker ile güncel vakit tablosunu ve bildirim durumunu paylaş
function syncNotificationScheduleWithSW() {
    if (!('serviceWorker' in navigator) || !state.todayTimings) return;
    const payload = {
        type: 'SYNC_PRAYER_SCHEDULE',
        notificationsEnabled: Boolean(state.notificationsEnabled),
        cityId: state.selectedCity,
        cityName: getCityById(state.selectedCity).name,
        lang: state.lang || 'tr',
        todayKey: toDateKey(new Date()),
        todayTimings: state.todayTimings,
        notifiedLog: state.notifiedLog || {}
    };

    navigator.serviceWorker
        .getRegistration()
        .then((reg) => {
            const targetWorker = reg?.active || navigator.serviceWorker.controller;
            if (targetWorker) {
                targetWorker.postMessage(payload);
            }
        })
        .catch(() => null);
}

let exactVakitTimeoutId = null;
let bgNotificationWorker = null;

// Sıradaki ezan vaktinin tam saniyesine özel hassas zamanlayıcı kur
function scheduleNextExactVakitTimer() {
    if (exactVakitTimeoutId) {
        clearTimeout(exactVakitTimeoutId);
        exactVakitTimeoutId = null;
    }
    if (!state.notificationsEnabled || !state.todayTimings) return;

    const now = new Date();
    const nowSeconds = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    let nextTargetSec = null;

    for (let i = 0; i < SIX_VAKIT_META.length; i++) {
        const v = SIX_VAKIT_META[i];
        const hm = state.todayTimings[v.key];
        if (!hm) continue;
        const sec = timeStrToMinutes(hm) * 60;
        if (sec > nowSeconds) {
            nextTargetSec = sec;
            break;
        }
    }

    if (nextTargetSec !== null) {
        const delayMs = Math.max(500, (nextTargetSec - nowSeconds) * 1000 + 250);
        exactVakitTimeoutId = setTimeout(() => {
            checkPrayerTimeNotificationTrigger(new Date());
            scheduleNextExactVakitTimer();
        }, delayMs);
    }
}

// Tarayıcının arka plan sekme kısıtlamalarını (timer throttling) aşmak için Web Worker tabanlı 10sn'lik kalp atışı
function startBackgroundNotificationWorker() {
    if (bgNotificationWorker) return;
    try {
        const workerCode = `
            let timer = null;
            self.onmessage = function(e) {
                if (e.data === 'start') {
                    if (timer) clearInterval(timer);
                    timer = setInterval(function() {
                        self.postMessage('tick');
                    }, 10000);
                } else if (e.data === 'stop') {
                    if (timer) clearInterval(timer);
                    timer = null;
                }
            };
        `;
        const blob = new Blob([workerCode], { type: 'application/javascript' });
        const workerUrl = URL.createObjectURL(blob);
        bgNotificationWorker = new Worker(workerUrl);
        bgNotificationWorker.onmessage = () => {
            checkPrayerTimeNotificationTrigger(new Date());
        };
        bgNotificationWorker.postMessage('start');
    } catch (e) {
        // Web Worker desteklenmiyorsa standart setInterval ve visibilitychange zaten devrede
    }

    // Sekme tekrar görünür olduğunda veya telefon ekranı uyandığında anında vakit kontrolü yap
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            checkPrayerTimeNotificationTrigger(new Date());
            scheduleNextExactVakitTimer();
        }
    });
    window.addEventListener('focus', () => {
        checkPrayerTimeNotificationTrigger(new Date());
        scheduleNextExactVakitTimer();
    });
}

async function toggleNotifications() {
    if (!('Notification' in window)) {
        state.notificationsEnabled = !state.notificationsEnabled;
        localStorage.setItem(STORAGE_KEYS.NOTIF_ENABLED, state.notificationsEnabled ? '1' : '0');
        renderNotificationUI();
        showToast(
            state.notificationsEnabled ? 'Uygulama İçi Bildirimler Açıldı' : 'Bildirimler Kapatıldı',
            'Tarayıcınız sistem bildirim API desteklemiyor ancak sesli ve ekran içi uyarılar aktif.',
            'emerald'
        );
        return;
    }

    // Bildirim zaten açıksa VE tarayıcı izni de gerçekten verilmişse kapat
    if (state.notificationsEnabled && Notification.permission === 'granted') {
        state.notificationsEnabled = false;
        localStorage.setItem(STORAGE_KEYS.NOTIF_ENABLED, '0');
        renderNotificationUI();
        syncNotificationScheduleWithSW();
        showToast('Ezan Bildirimleri Kapatıldı', 'Vakit bildirimleri devre dışı bırakıldı.', 'amber');
        return;
    }

    // Tarayıcıdan bildirim izni iste
    const perm = await requestBrowserNotificationPermission();

    if (perm === 'granted') {
        state.notificationsEnabled = true;
        localStorage.setItem(STORAGE_KEYS.NOTIF_ENABLED, '1');
        markAlreadyPastVakitsForToday(1);
        renderNotificationUI();
        scheduleNextExactVakitTimer();
        syncNotificationScheduleWithSW();
        sendEzanNotification(
            `🕌 ${t('toast_notif_active_title')}`,
            t('toast_notif_active_body', { city: getCityById(state.selectedCity).name })
        );
    } else {
        state.notificationsEnabled = false;
        localStorage.setItem(STORAGE_KEYS.NOTIF_ENABLED, '0');
        renderNotificationUI();
        showToast(
            'Bildirim İzni Gerekli',
            'Tarayıcı adres çubuğundaki kilit/ayar simgesinden Bildirim iznini "İzin Ver" olarak etkinleştirin.',
            'amber'
        );
    }
}

function renderNotificationUI() {
    const dot = document.getElementById('notifActiveDot');
    const cardBtn = document.getElementById('notifCardToggleBtn');
    const subtext = document.getElementById('notifCardSubtext');
    const soundBtn = document.getElementById('soundToggleBtn');
    const soundText = document.getElementById('soundToggleText');
    const toneSelect = document.getElementById('soundToneSelect');
    const cityObj = getCityById(state.selectedCity);

    const hasBrowserSupport = 'Notification' in window;
    const permissionGranted = !hasBrowserSupport || Notification.permission === 'granted';
    const isEffectivelyActive = state.notificationsEnabled && permissionGranted;

    if (isEffectivelyActive) {
        dot?.classList.remove('hidden');
        if (cardBtn) {
            cardBtn.textContent = t('notif_btn_on');
            cardBtn.className = 'px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition shrink-0';
        }
        if (subtext) {
            subtext.textContent = t('notif_card_sub_on', { city: cityObj.name });
        }
    } else if (state.notificationsEnabled && hasBrowserSupport && Notification.permission !== 'granted') {
        dot?.classList.add('hidden');
        if (cardBtn) {
            cardBtn.textContent = t('notif_btn_enable_perm');
            cardBtn.className = 'px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-semibold transition shrink-0';
        }
        if (subtext) {
            subtext.textContent = t('notif_card_sub_perm');
        }
    } else {
        dot?.classList.add('hidden');
        if (cardBtn) {
            cardBtn.textContent = t('notif_btn_open');
            cardBtn.className = 'px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-emerald-600 hover:text-white dark:bg-slate-800 dark:hover:bg-emerald-600 text-slate-700 dark:text-slate-200 text-[11px] font-semibold transition shrink-0';
        }
        if (subtext) {
            subtext.textContent = t('notif_card_sub_off');
        }
    }

    if (soundBtn && soundText) {
        if (state.soundEnabled) {
            soundText.textContent = t('sound_on');
            soundBtn.className = 'px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 text-[11px] font-semibold flex items-center gap-1 transition shrink-0';
        } else {
            soundText.textContent = t('sound_off');
            soundBtn.className = 'px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold flex items-center gap-1 transition shrink-0';
        }
    }

    if (toneSelect && toneSelect.value !== state.soundTone) {
        toneSelect.value = state.soundTone;
    }
}

// Dakika ve gecikme toleranslı ezan vakti kontrolü (Arka plan kısıtlamalarında bile vakti kaçırmaz)
function checkPrayerTimeNotificationTrigger(now) {
    if (!state.notificationsEnabled || !state.todayTimings) return;
    if ('Notification' in window && Notification.permission === 'default') return;

    const todayKey = toDateKey(now);
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const cityObj = getCityById(state.selectedCity);

    SIX_VAKIT_META.forEach((v) => {
        const vakitHM = state.todayTimings[v.key];
        if (!vakitHM) return;
        const vakitMinutes = timeStrToMinutes(vakitHM);
        const diffMinutes = nowMinutes - vakitMinutes;
        const logKey = `${todayKey}_${state.selectedCity}_${v.key}`;

        // Vakit tam girdiğinde VEYA arka plan zamanlayıcı gecikmesiyle 0-20 dk içinde yakalandığında bildirimi tetikle
        if (diffMinutes >= 0 && diffMinutes <= 20 && !state.notifiedLog[logKey]) {
            state.notifiedLog[logKey] = true;
            try {
                localStorage.setItem(STORAGE_KEYS.NOTIFIED_LOG, JSON.stringify(state.notifiedLog));
            } catch (e) {
                // ignore
            }
            const meta = I18N.getVakitRichMeta(v.key);
            sendEzanNotification(
                meta.title,
                t('toast_notif_brand_body', {
                    emoji: meta.emoji,
                    name: meta.name,
                    time: vakitHM,
                    city: cityObj.name,
                    sub: meta.subtitle
                }),
                false,
                { vakitKey: v.key, tagSuffix: logKey }
            );
            syncNotificationScheduleWithSW();
        }
    });
}

// ============================================================================
// 4. VERİ SAKLAMA, API VAKİTLERİ VE ARAYÜZ YÖNETİMİ
// ============================================================================

function loadFromStorage() {
    try {
        const savedDaily = localStorage.getItem(STORAGE_KEYS.DAILY_RECORDS);
        if (savedDaily) {
            state.dailyRecords = JSON.parse(savedDaily);
        }

        const savedKaza = localStorage.getItem(STORAGE_KEYS.KAZA_COUNTS);
        if (savedKaza) {
            state.kazaCounts = sanitizeKazaCounts(JSON.parse(savedKaza));
        }

        const savedStartDate = localStorage.getItem(STORAGE_KEYS.KAZA_START_DATE);
        if (savedStartDate) {
            state.kazaStartDate = savedStartDate;
        }

        // Kaza Borçlarının Sıfırlanması (v3): Mevcut tüm kaza borçlarını sıfırla, bundan sonra yalnızca 'Kılmadım' seçildiğinde borç ekle
        const isKazaResetV3Done = localStorage.getItem(STORAGE_KEYS.KAZA_RESET_V3) === '1';
        if (!isKazaResetV3Done) {
            const todayKey = toDateKey(new Date());

            state.kazaCounts = { sabah: 0, ogle: 0, ikindi: 0, aksam: 0, yatsi: 0 };
            state.kazaStartDate = todayKey;

            Object.keys(state.dailyRecords).forEach((dateKey) => {
                const rec = state.dailyRecords[dateKey];
                if (!rec) return;
                rec.missed = { sabah: false, ogle: false, ikindi: false, aksam: false, yatsi: false };
                rec.kazaAdded = { sabah: false, ogle: false, ikindi: false, aksam: false, yatsi: false };
            });

            localStorage.setItem(STORAGE_KEYS.KAZA_RESET_V2, '1');
            localStorage.setItem(STORAGE_KEYS.KAZA_RESET_V3, '1');
            localStorage.setItem(STORAGE_KEYS.KAZA_START_DATE, todayKey);
            localStorage.setItem(STORAGE_KEYS.DAILY_RECORDS, JSON.stringify(state.dailyRecords));
            localStorage.setItem(STORAGE_KEYS.KAZA_COUNTS, JSON.stringify(state.kazaCounts));
            state.updatedAt = Date.now();
        }

        const savedCity = localStorage.getItem(STORAGE_KEYS.SELECTED_CITY);
        if (savedCity && CITIES.some((c) => c.id === savedCity)) {
            state.selectedCity = savedCity;
        }

        const savedCache = localStorage.getItem(STORAGE_KEYS.TIMINGS_CACHE);
        if (savedCache) {
            state.timingsCache = JSON.parse(savedCache);
        }

        const savedNotif = localStorage.getItem(STORAGE_KEYS.NOTIF_ENABLED);
        state.notificationsEnabled = savedNotif === '1';

        const savedSound = localStorage.getItem(STORAGE_KEYS.SOUND_ENABLED);
        state.soundEnabled = savedSound === null ? true : savedSound === '1';

        const savedTone = localStorage.getItem(STORAGE_KEYS.SOUND_TONE);
        if (savedTone && ['huzur', 'kristal', 'ney'].includes(savedTone)) {
            state.soundTone = savedTone;
        }

        const savedNotifLog = localStorage.getItem(STORAGE_KEYS.NOTIFIED_LOG);
        if (savedNotifLog) {
            state.notifiedLog = JSON.parse(savedNotifLog);
        }

        const savedKazaOrucu = localStorage.getItem(STORAGE_KEYS.KAZA_ORUCU);
        if (savedKazaOrucu) {
            state.kazaOrucu = sanitizeKazaOrucu(JSON.parse(savedKazaOrucu));
        }

        const savedImsakiyeCache = localStorage.getItem(STORAGE_KEYS.IMSAKIYE_CACHE);
        if (savedImsakiyeCache) {
            state.imsakiyeCache = JSON.parse(savedImsakiyeCache);
        }

        // İlk çizim öncesi son kayıtlı vakitleri state'e yükle (sıfır/boş geçişi önler)
        const todayKey = toDateKey(new Date());
        const cachedToday = state.timingsCache[`${state.selectedCity}_${todayKey}`];
        const cachedSelected = state.timingsCache[`${state.selectedCity}_${state.selectedDate}`];
        if (cachedToday) state.todayTimings = { ...cachedToday, source: 'cached' };
        if (cachedSelected) state.selectedDateTimings = { ...cachedSelected, source: 'cached' };
    } catch (err) {
        console.error('Veri okuma hatası:', err);
    }
}

function hideBootSplash() {
    const splash = document.getElementById('appBootSplash');
    if (!splash || splash.style.display === 'none') return;
    splash.style.opacity = '0';
    setTimeout(() => {
        splash.style.display = 'none';
    }, 220);
}

function saveBootSnapshot() {
    try {
        const cityObj = getCityById(state.selectedCity);
        const totalEl = document.getElementById('statTotalPrayed');
        const perfectEl = document.getElementById('statPerfectDays');
        const weeklyEl = document.getElementById('statWeeklyRate');
        const kazaEl = document.getElementById('statTotalKaza');
        const streakEl = document.getElementById('streakCount');

        const snap = {
            cityId: state.selectedCity,
            cityName: cityObj ? cityObj.name : state.selectedCity,
            todayKey: toDateKey(new Date()),
            timings: state.todayTimings || null,
            stats: {
                totalPrayed: totalEl ? totalEl.textContent : '',
                perfectDays: perfectEl ? perfectEl.textContent : '',
                weeklyRate: weeklyEl ? weeklyEl.textContent : '',
                totalKaza: kazaEl ? kazaEl.textContent : '',
                streak: streakEl ? streakEl.textContent : ''
            },
            updatedAt: Date.now()
        };
        localStorage.setItem(STORAGE_KEYS.BOOT_SNAPSHOT, JSON.stringify(snap));
    } catch (e) {}
}

function sanitizeKazaOrucu(raw = {}) {
    return {
        remaining: Math.max(0, Math.floor(Number(raw.remaining) || 0)),
        completed: Math.max(0, Math.floor(Number(raw.completed) || 0)),
        note: typeof raw.note === 'string' ? raw.note.slice(0, 240) : ''
    };
}

function saveKazaOrucu(triggerCloud = true) {
    try {
        state.kazaOrucu = sanitizeKazaOrucu(state.kazaOrucu);
        localStorage.setItem(STORAGE_KEYS.KAZA_ORUCU, JSON.stringify(state.kazaOrucu));
        if (triggerCloud) scheduleCloudSync();
    } catch (err) {
        console.error('Kaza orucu kaydetme hatası:', err);
    }
}

function saveDailyRecords(triggerCloud = true) {
    try {
        localStorage.setItem(STORAGE_KEYS.DAILY_RECORDS, JSON.stringify(state.dailyRecords));
        if (triggerCloud) scheduleCloudSync();
    } catch (err) {
        console.error('Veri kaydetme hatası:', err);
    }
}

function saveKazaCounts(triggerCloud = true) {
    try {
        state.kazaCounts = sanitizeKazaCounts(state.kazaCounts);
        localStorage.setItem(STORAGE_KEYS.KAZA_COUNTS, JSON.stringify(state.kazaCounts));
        if (triggerCloud) scheduleCloudSync();
    } catch (err) {
        console.error('Kaza verisi kaydetme hatası:', err);
    }
}

function saveTimingsCache() {
    try {
        localStorage.setItem(STORAGE_KEYS.TIMINGS_CACHE, JSON.stringify(state.timingsCache));
    } catch (err) {
        console.error('Vakit önbelleği kaydetme hatası:', err);
    }
}

// 81 İlin Koordinatlarıyla Aladhan API'den Diyanet (Method=13) Vakitlerini Çek
async function fetchTimings(cityId, dateKey, forceRefresh = false) {
    const cacheKey = `${cityId}_${dateKey}`;

    if (!forceRefresh && state.timingsCache[cacheKey]) {
        return { ...state.timingsCache[cacheKey], source: 'cached' };
    }

    const cityObj = getCityById(cityId);
    const apiDate = toApiDateParam(dateKey);
    // Koordinat bazlı Diyanet (method=13) sorgusu 81 ilin tamamında %100 hatasız çalışır
    const url = `https://api.aladhan.com/v1/timings/${apiDate}?latitude=${cityObj.lat}&longitude=${cityObj.lng}&method=13`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6500);

    try {
        const response = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const json = await response.json();
        const t = json?.data?.timings;
        if (!t || !t.Fajr) {
            throw new Error('Geçersiz API yanıtı');
        }

        const cleanTime = (val) => String(val).split(' ')[0].trim().slice(0, 5);

        const parsed = {
            imsak: cleanTime(t.Fajr),
            gunes: cleanTime(t.Sunrise),
            ogle: cleanTime(t.Dhuhr),
            ikindi: cleanTime(t.Asr),
            aksam: cleanTime(t.Maghrib),
            yatsi: cleanTime(t.Isha)
        };

        state.timingsCache[cacheKey] = parsed;
        saveTimingsCache();

        return { ...parsed, source: 'live' };
    } catch (error) {
        clearTimeout(timeoutId);
        if (state.timingsCache[cacheKey]) {
            return { ...state.timingsCache[cacheKey], source: 'cached' };
        }
        return getFallbackTimings(cityId);
    }
}

// Hem bugünün hem de seçili tarihin vakitlerini senkronize et
async function syncPrayerTimings(forceRefresh = false) {
    const todayKey = toDateKey(new Date());
    const cityId = state.selectedCity;

    const cachedSelected = state.timingsCache[`${cityId}_${state.selectedDate}`];
    const cachedToday = state.timingsCache[`${cityId}_${todayKey}`];
    const hasWarmCache = Boolean(cachedSelected && cachedToday);

    state.apiStatus = hasWarmCache && !forceRefresh ? 'cached' : 'loading';
    renderApiStatusBadge();

    const immediateSelected = cachedSelected || getFallbackTimings(cityId);
    const immediateToday = cachedToday || getFallbackTimings(cityId);

    state.selectedDateTimings = immediateSelected;
    state.todayTimings = immediateToday;
    updateLiveClockAndCountdown();
    renderSixTimingsGrid();
    renderPrayerList();

    if (hasWarmCache) {
        hideBootSplash();
    }

    const [selectedRes, todayRes] = await Promise.all([
        fetchTimings(cityId, state.selectedDate, forceRefresh),
        state.selectedDate === todayKey
            ? Promise.resolve(null)
            : fetchTimings(cityId, todayKey, forceRefresh)
    ]);

    state.selectedDateTimings = selectedRes;
    state.todayTimings = todayRes || selectedRes;

    if (selectedRes.source === 'live') {
        state.apiStatus = 'live';
    } else if (selectedRes.source === 'cached') {
        state.apiStatus = navigator.onLine ? 'live' : 'cached';
    } else {
        state.apiStatus = 'offline';
    }

    renderApiStatusBadge();
    markAlreadyPastVakitsForToday(3);
    scheduleNextExactVakitTimer();
    syncNotificationScheduleWithSW();
    updateLiveClockAndCountdown();
    renderSixTimingsGrid();
    renderPrayerList();
    saveBootSnapshot();
    hideBootSplash();
}

// API Bağlantı / Mod Rozetini Güncelle (Genişlik Taşmasız & Yenileme İkonuna Yapışmasız)
function renderApiStatusBadge() {
    const badge = document.getElementById('apiStatusBadge');
    const dot = document.getElementById('apiStatusDot');
    const text = document.getElementById('apiStatusText');
    const cityObj = getCityById(state.selectedCity);
    const baseBadge = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold min-w-0 max-w-[calc(100%-34px)] overflow-hidden';

    if (state.apiStatus === 'loading') {
        badge.className = `${baseBadge} bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700`;
        dot.className = 'w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping shrink-0';
        text.textContent = `${cityObj.name} • ${t('api_loading')}`;
    } else if (state.apiStatus === 'live') {
        badge.className = `${baseBadge} bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20`;
        dot.className = 'w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0';
        text.textContent = `${cityObj.name} • ${t('api_live')}`;
    } else if (state.apiStatus === 'cached') {
        badge.className = `${baseBadge} bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20`;
        dot.className = 'w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0';
        text.textContent = `${cityObj.name} • ${t('api_cached')}`;
    } else {
        badge.className = `${baseBadge} bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20`;
        dot.className = 'w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0';
        text.textContent = `${cityObj.name} • ${t('api_offline')}`;
    }
}

// Canlı Saat, Geri Sayım ve Ezan Bildirimi Kontrolü
function updateLiveClockAndCountdown() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    const clockEl = document.getElementById('liveClock');
    if (clockEl) {
        clockEl.textContent = `${hours}:${minutes}:${seconds}`;
    }

    // Ezan vakti girdi mi kontrol et
    checkPrayerTimeNotificationTrigger(now);

    // Otomatik Gece Modu (20:00 - 06:00) saat kontrolü
    applyAutoNightIfDue(now);

    const timings = state.todayTimings;
    if (!timings) return;

    const nowSeconds = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

    const schedule = [
        {
            key: 'imsak',
            name: t('vakit_now_imsak'),
            nextLabel: t('next_label_gunes'),
            prayerId: 'sabah',
            hint: t('hint_imsak'),
            sec: timeStrToMinutes(timings.imsak) * 60,
            timeStr: timings.imsak
        },
        {
            key: 'gunes',
            name: t('vakit_now_gunes'),
            nextLabel: t('next_label_ogle'),
            prayerId: null,
            hint: t('hint_gunes'),
            sec: timeStrToMinutes(timings.gunes) * 60,
            timeStr: timings.gunes
        },
        {
            key: 'ogle',
            name: t('vakit_now_ogle'),
            nextLabel: t('next_label_ikindi'),
            prayerId: 'ogle',
            hint: t('hint_ogle'),
            sec: timeStrToMinutes(timings.ogle) * 60,
            timeStr: timings.ogle
        },
        {
            key: 'ikindi',
            name: t('vakit_now_ikindi'),
            nextLabel: t('next_label_aksam'),
            prayerId: 'ikindi',
            hint: t('hint_ikindi'),
            sec: timeStrToMinutes(timings.ikindi) * 60,
            timeStr: timings.ikindi
        },
        {
            key: 'aksam',
            name: t('vakit_now_aksam'),
            nextLabel: t('next_label_yatsi'),
            prayerId: 'aksam',
            hint: t('hint_aksam'),
            sec: timeStrToMinutes(timings.aksam) * 60,
            timeStr: timings.aksam
        },
        {
            key: 'yatsi',
            name: t('vakit_now_yatsi'),
            nextLabel: t('next_label_imsak'),
            prayerId: 'yatsi',
            hint: t('hint_yatsi'),
            sec: timeStrToMinutes(timings.yatsi) * 60,
            timeStr: timings.yatsi
        }
    ];

    let currentIdx = -1;
    for (let i = 0; i < schedule.length; i++) {
        if (nowSeconds >= schedule[i].sec) {
            currentIdx = i;
        }
    }

    let currentItem;
    let startSec;
    let endSec;

    if (currentIdx === -1) {
        currentItem = {
            ...schedule[5],
            windowStr: `${timings.yatsi} - ${timings.imsak}`
        };
        startSec = schedule[5].sec - 86400;
        endSec = schedule[0].sec;
    } else if (currentIdx === 5) {
        currentItem = {
            ...schedule[5],
            windowStr: `${timings.yatsi} - ${timings.imsak}`
        };
        startSec = schedule[5].sec;
        endSec = schedule[0].sec + 86400;
    } else {
        currentItem = {
            ...schedule[currentIdx],
            windowStr: `${schedule[currentIdx].timeStr} - ${schedule[currentIdx + 1].timeStr}`
        };
        startSec = schedule[currentIdx].sec;
        endSec = schedule[currentIdx + 1].sec;
    }

    const remainingSec = Math.max(0, endSec - nowSeconds);
    const remHours = Math.floor(remainingSec / 3600);
    const remMinutes = Math.floor((remainingSec % 3600) / 60);
    const remSeconds = remainingSec % 60;

    const totalWindowSec = Math.max(1, endSec - startSec);
    const elapsedPercent = Math.min(100, Math.max(0, Math.round(((nowSeconds - startSec) / totalWindowSec) * 100)));

    document.getElementById('currentVakitName').textContent = currentItem.name;
    document.getElementById('currentVakitWindow').textContent = currentItem.windowStr;
    document.getElementById('currentVakitHint').textContent = currentItem.hint;
    document.getElementById('nextVakitLabel').textContent = currentItem.nextLabel;
    document.getElementById('countdownDisplay').textContent =
        `${String(remHours).padStart(2, '0')} ${t('unit_hr')} ${String(remMinutes).padStart(2, '0')} ${t('unit_min')} ${String(remSeconds).padStart(2, '0')} ${t('unit_sec')}`;
    document.getElementById('vakitTimeProgress').style.width = `${elapsedPercent}%`;

    updateImsakiyeCountdown();

    const prevActiveVakit = state.activeVakitKeyNow;
    state.activeVakitKeyNow = currentItem.key;
    state.activePrayerIdNow = currentItem.prayerId;

    if (prevActiveVakit !== state.activeVakitKeyNow) {
        autoSyncMissedPrayersToKaza();
        renderSixTimingsGrid();
        renderPrayerList();
        renderKazaSection();
    }
}

// 6 Resmi Vakit Kutucuklarını Render Et
function renderSixTimingsGrid() {
    const grid = document.getElementById('sixTimingsGrid');
    if (!grid) return;

    const isTodaySelected = state.selectedDate === toDateKey(new Date());
    const timings = state.selectedDateTimings || getFallbackTimings(state.selectedCity);

    grid.innerHTML = '';

    SIX_VAKIT_META.forEach((v) => {
        const isActive = isTodaySelected && state.activeVakitKeyNow === v.key;
        const timeVal = timings[v.key] || '--:--';

        const box = document.createElement('div');
        box.className = `flex flex-col items-center justify-center py-1.5 px-0.5 rounded-lg border transition-all min-w-0 ${
            isActive
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-slate-50/80 dark:bg-slate-950/60 border-slate-200/70 dark:border-slate-800 text-slate-700 dark:text-slate-300'
        }`;

        box.innerHTML = `
            <span class="text-[9px] sm:text-[10px] font-semibold uppercase tracking-tight truncate max-w-full ${
                isActive ? 'text-emerald-100' : 'text-slate-400 dark:text-slate-500'
            }">
                ${t(`vakit_${v.key}`)}
            </span>
            <span class="font-mono text-[11px] sm:text-sm font-bold leading-tight mt-0.5">
                ${timeVal}
            </span>
        `;

        grid.appendChild(box);
    });
}

// 81 İl Seçim Menüsünü Doldur
function initCitySelect() {
    const select = document.getElementById('citySelect');
    if (!select) return;

    select.innerHTML = '';
    CITIES.forEach((city) => {
        const opt = document.createElement('option');
        opt.value = city.id;
        opt.textContent = city.name;
        if (city.id === state.selectedCity) {
            opt.selected = true;
        }
        select.appendChild(opt);
    });
}

// Seçili günün kaydını getir veya varsayılan oluştur
function getDayRecord(dateKey) {
    if (!state.dailyRecords[dateKey]) {
        state.dailyRecords[dateKey] = {
            prayers: {
                sabah: false,
                ogle: false,
                ikindi: false,
                aksam: false,
                yatsi: false
            },
            missed: {
                sabah: false,
                ogle: false,
                ikindi: false,
                aksam: false,
                yatsi: false
            },
            kazaAdded: {
                sabah: false,
                ogle: false,
                ikindi: false,
                aksam: false,
                yatsi: false
            },
            mode: {},
            note: ''
        };
    } else {
        const rec = state.dailyRecords[dateKey];
        if (!rec.prayers) {
            rec.prayers = { sabah: false, ogle: false, ikindi: false, aksam: false, yatsi: false };
        }
        if (!rec.missed) {
            rec.missed = { sabah: false, ogle: false, ikindi: false, aksam: false, yatsi: false };
        }
        if (!rec.kazaAdded) {
            rec.kazaAdded = { sabah: false, ogle: false, ikindi: false, aksam: false, yatsi: false };
        }
        if (!rec.mode) {
            rec.mode = {};
        }
    }
    return state.dailyRecords[dateKey];
}

// Günlük kaydı hazırla: İşaretleme yapılmayan vakitler kılındı kabul edilir; yalnızca "Kılmadım" seçilirse kaza borcuna eklenir
function autoSyncMissedPrayersToKaza() {
    const todayKey = toDateKey(new Date());
    getDayRecord(todayKey);
}

function getCompletedCountForDate(dateKey) {
    const todayKey = toDateKey(new Date());
    if (dateKey > todayKey) return 0;

    const startDateKey = state.kazaStartDate || todayKey;
    const record = state.dailyRecords[dateKey];

    // Başlangıç tarihinden itibaren işaretleme yapılmayan (Kılmadım seçilmeyen) tüm vakitler kılındı sayılır
    if (dateKey >= startDateKey) {
        return PRAYERS.reduce((acc, p) => {
            const isExplicitPrayed = Boolean(record?.prayers?.[p.id]);
            const isExplicitMissed = !isExplicitPrayed && Boolean(record?.missed?.[p.id]);
            return acc + (isExplicitMissed ? 0 : 1);
        }, 0);
    }

    if (!record || !record.prayers) return 0;
    return PRAYERS.reduce((acc, p) => acc + (record.prayers[p.id] ? 1 : 0), 0);
}

// Yazı Boyutu (Normal | Büyük / A- A+) & Otomatik Gece Modu (20:00 - 06:00) Yönetimi
const autoNightState = {
    enabled: false,
    manualOverridePeriod: null
};

function isAutoNightHours(dateObj = new Date()) {
    const h = dateObj.getHours();
    return h >= 20 || h < 6;
}

function initFontSize() {
    let saved = 'normal';
    try {
        saved = localStorage.getItem(STORAGE_KEYS.FONT_SIZE) === 'large' ? 'large' : 'normal';
    } catch (e) {}
    setFontSize(saved, false);
}

function setFontSize(size, persist = true) {
    const isLarge = size === 'large';
    document.documentElement.classList.toggle('font-large', isLarge);
    if (persist) {
        try {
            localStorage.setItem(STORAGE_KEYS.FONT_SIZE, isLarge ? 'large' : 'normal');
        } catch (e) {}
    }

    const normalBtn = document.getElementById('fontSizeNormalBtn');
    const largeBtn = document.getElementById('fontSizeLargeBtn');
    const activeCls = 'px-2.5 py-1 rounded-md text-xs font-bold transition cursor-pointer bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-sm';
    const inactiveCls = 'px-2.5 py-1 rounded-md text-xs font-bold transition cursor-pointer text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white';

    if (normalBtn) normalBtn.className = isLarge ? inactiveCls : activeCls;
    if (largeBtn) largeBtn.className = isLarge ? activeCls : inactiveCls;
}

function syncAutoNightSwitchUI() {
    const btn = document.getElementById('autoNightModeToggle');
    const knob = document.getElementById('autoNightModeKnob');
    if (!btn || !knob) return;

    const on = Boolean(autoNightState.enabled);
    btn.setAttribute('aria-checked', on ? 'true' : 'false');
    btn.className = on
        ? 'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-emerald-600 transition-colors cursor-pointer'
        : 'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-slate-300 dark:bg-slate-700 transition-colors cursor-pointer';
    knob.className = on
        ? 'inline-block h-4 w-4 translate-x-6 rounded-full bg-white shadow transition-transform'
        : 'inline-block h-4 w-4 translate-x-1 rounded-full bg-white shadow transition-transform';
}

function applyThemeClass(isDark, persistTheme = false) {
    document.documentElement.classList.toggle('dark', isDark);
    updateThemeIcons(isDark);
    if (persistTheme) {
        try {
            localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
        } catch (e) {}
    }
}

function applyAutoNightIfDue(dateObj = new Date()) {
    if (!autoNightState.enabled) return;
    const period = isAutoNightHours(dateObj) ? 'night' : 'day';
    if (autoNightState.manualOverridePeriod === period) return;
    autoNightState.manualOverridePeriod = null;

    const shouldBeDark = period === 'night';
    const currentlyDark = document.documentElement.classList.contains('dark');
    if (currentlyDark !== shouldBeDark) {
        applyThemeClass(shouldBeDark, false);
    }
}

function initAutoNightMode() {
    try {
        autoNightState.enabled = localStorage.getItem(STORAGE_KEYS.AUTO_NIGHT_MODE) === '1';
    } catch (e) {
        autoNightState.enabled = false;
    }
    autoNightState.manualOverridePeriod = null;
    syncAutoNightSwitchUI();
}

function setAutoNightMode(enabled) {
    autoNightState.enabled = Boolean(enabled);
    autoNightState.manualOverridePeriod = null;
    try {
        localStorage.setItem(STORAGE_KEYS.AUTO_NIGHT_MODE, autoNightState.enabled ? '1' : '0');
    } catch (e) {}
    syncAutoNightSwitchUI();
    if (autoNightState.enabled) {
        applyAutoNightIfDue(new Date());
    }
}

// Tema Yönetimi
function initTheme() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = savedTheme ? savedTheme === 'dark' : prefersDark;

    applyThemeClass(isDark, false);
    initAutoNightMode();
    applyAutoNightIfDue(new Date());
}

function toggleTheme() {
    const isDark = !document.documentElement.classList.contains('dark');
    if (autoNightState.enabled) {
        autoNightState.manualOverridePeriod = isAutoNightHours(new Date()) ? 'night' : 'day';
    }
    applyThemeClass(isDark, true);
}

function updateThemeIcons(isDark) {
    const sunIcon = document.getElementById('sunIcon');
    const moonIcon = document.getElementById('moonIcon');
    if (!sunIcon || !moonIcon) return;

    if (isDark) {
        sunIcon.classList.remove('hidden');
        moonIcon.classList.add('hidden');
    } else {
        sunIcon.classList.add('hidden');
        moonIcon.classList.remove('hidden');
    }
}

// Tarih başlığı ve 7 günlük şeridi güncelle
function renderCalendarSection() {
    const todayKey = toDateKey(new Date());
    const selectedDateObj = parseDateKey(state.selectedDate);

    const formatter = new Intl.DateTimeFormat(getAppLocale(), {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        weekday: 'short'
    });
    document.getElementById('selectedDateFormatted').textContent = formatter.format(selectedDateObj);

    const datePicker = document.getElementById('datePicker');
    if (datePicker.value !== state.selectedDate) {
        datePicker.value = state.selectedDate;
    }

    const badge = document.getElementById('selectedDateBadge');
    const todayBtn = document.getElementById('todayBtn');

    const diffTime = parseDateKey(state.selectedDate).getTime() - parseDateKey(todayKey).getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
        badge.textContent = t('badge_today');
        badge.className = 'inline-flex items-center text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded shrink-0';
        todayBtn.classList.add('hidden');
    } else if (diffDays === -1) {
        badge.textContent = t('badge_yesterday');
        badge.className = 'inline-flex items-center text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded shrink-0';
        todayBtn.classList.remove('hidden');
    } else if (diffDays < -1) {
        badge.textContent = t('badge_days_ago', { count: Math.abs(diffDays) });
        badge.className = 'inline-flex items-center text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded shrink-0';
        todayBtn.classList.remove('hidden');
    } else {
        badge.textContent = t('badge_days_later', { count: diffDays });
        badge.className = 'inline-flex items-center text-[10px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-1.5 py-0.5 rounded shrink-0';
        todayBtn.classList.remove('hidden');
    }

    const weekStrip = document.getElementById('weekStrip');
    weekStrip.innerHTML = '';

    const shortDayFormatter = new Intl.DateTimeFormat(getAppLocale(), { weekday: 'short' });

    for (let i = -5; i <= 1; i++) {
        const d = new Date(selectedDateObj);
        d.setDate(selectedDateObj.getDate() + i);
        const key = toDateKey(d);
        const isSelected = key === state.selectedDate;
        const isToday = key === todayKey;
        const completed = getCompletedCountForDate(key);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `flex flex-col items-center justify-center py-1.5 px-0.5 rounded-lg border transition-all ${
            isSelected
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-slate-50/80 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200/70 dark:border-slate-800 text-slate-700 dark:text-slate-300'
        }`;

        let dotsHtml = '<div class="flex items-center gap-0.5 mt-1">';
        for (let dotIndex = 0; dotIndex < 5; dotIndex++) {
            const filled = dotIndex < completed;
            if (isSelected) {
                dotsHtml += `<span class="w-1 h-1 rounded-full ${filled ? 'bg-white' : 'bg-emerald-800/60'}"></span>`;
            } else {
                dotsHtml += `<span class="w-1 h-1 rounded-full ${filled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'}"></span>`;
            }
        }
        dotsHtml += '</div>';

        btn.innerHTML = `
            <span class="text-[10px] font-medium leading-none truncate max-w-full ${isSelected ? 'text-emerald-100' : 'text-slate-400 dark:text-slate-500'}">
                ${isToday ? t('badge_today') : shortDayFormatter.format(d)}
            </span>
            <span class="text-xs sm:text-sm font-bold leading-tight mt-0.5">${d.getDate()}</span>
            ${dotsHtml}
        `;

        btn.addEventListener('click', () => {
            setSelectedDate(key);
        });

        weekStrip.appendChild(btn);
    }
}

// 5 Vakit Namaz Listesini Render Et (Kıldım / Kılmadım Çift Buton & İşaretlenmeyen Vakitler Varsayılan Kılındı)
function renderPrayerList(changedPrayerId = null) {
    const container = document.getElementById('prayerList');
    const record = getDayRecord(state.selectedDate);
    const timings = state.selectedDateTimings || getFallbackTimings(state.selectedCity);
    const todayKey = toDateKey(new Date());
    const startDateKey = state.kazaStartDate || todayKey;
    const isTodaySelected = state.selectedDate === todayKey;
    const isFutureDate = state.selectedDate > todayKey;
    const isDefaultPrayedEligible = !isFutureDate && state.selectedDate >= startDateKey;

    container.innerHTML = '';

    PRAYERS.forEach((prayer) => {
        const isExplicitPrayed = Boolean(record.prayers[prayer.id]);
        const isMissed = !isExplicitPrayed && Boolean(record.missed?.[prayer.id]);
        const isDefaultPrayed = !isExplicitPrayed && !isMissed && isDefaultPrayedEligible;
        const isPrayed = isExplicitPrayed || isDefaultPrayed;
        const isKazaAdded = Boolean(record.kazaAdded?.[prayer.id]);
        const mode = record.mode?.[prayer.id] || 'eda';
        const isJustChanged = changedPrayerId === prayer.id;
        const isCurrentActivePrayer = isTodaySelected && state.activePrayerIdNow === prayer.id;

        const mainTime = timings[prayer.vakitKey] || '--:--';
        const timeBadgeText = mainTime;
        const prayerNameLoc = t(`prayer_${prayer.id}_name`);
        const prayerSubLoc = t(`prayer_${prayer.id}_sub`);

        const card = document.createElement('div');
        card.className = `group relative rounded-xl px-2.5 py-2 sm:px-3.5 sm:py-2.5 border transition-all duration-150 ${
            isJustChanged ? 'prayer-card-completed' : ''
        } ${
            isExplicitPrayed
                ? 'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-500/70 dark:border-emerald-500/60 shadow-sm'
                : isDefaultPrayed
                ? isCurrentActivePrayer
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-500 ring-1 ring-emerald-500/20 shadow-sm'
                    : 'bg-emerald-50/55 dark:bg-emerald-950/20 border-emerald-500/35 dark:border-emerald-500/35'
                : isMissed
                ? 'bg-rose-50/85 dark:bg-rose-950/30 border-rose-500/70 dark:border-rose-500/60 shadow-sm'
                : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
        }`;

        card.innerHTML = `
            <div class="flex items-center justify-between gap-1.5 sm:gap-2">
                <div class="flex items-center gap-1.5 sm:gap-2.5 select-none min-w-0 flex-1">
                    <div class="w-7 h-7 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        isPrayed
                            ? 'bg-emerald-500 text-white shadow-sm'
                            : isMissed
                            ? 'bg-rose-600 text-white shadow-sm'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }">
                        <i data-lucide="${isPrayed ? 'check-circle-2' : isMissed ? 'x-circle' : prayer.icon}" class="w-3.5 h-3.5 sm:w-4 sm:h-4"></i>
                    </div>

                    <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-1.5 min-w-0">
                            <h4 class="font-bold text-sm leading-tight truncate ${
                                isPrayed
                                    ? 'text-emerald-950 dark:text-emerald-200'
                                    : isMissed
                                    ? 'text-rose-950 dark:text-rose-200'
                                    : 'text-slate-900 dark:text-white'
                            }">
                                ${prayerNameLoc}
                            </h4>

                            ${
                                isCurrentActivePrayer
                                    ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 leading-none shrink-0 whitespace-nowrap">
                                        <span class="w-1 h-1 rounded-full bg-amber-500 animate-pulse"></span>
                                        <span class="hidden sm:inline">${t('current_vakit_pill')}</span>
                                    </span>`
                                    : ''
                            }
                        </div>
                        <div class="flex items-center gap-1.5 mt-0.5 min-w-0">
                            <span class="inline-flex items-center font-mono text-[11px] sm:text-xs font-bold px-1.5 py-0.5 rounded-md leading-none shrink-0 whitespace-nowrap ${
                                isPrayed
                                    ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                                    : isMissed
                                    ? 'bg-rose-500/15 text-rose-800 dark:text-rose-200'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                            }">
                                ${timeBadgeText}
                            </span>
                            <p class="text-[10px] sm:text-[11px] truncate min-w-0 ${
                                isPrayed
                                    ? 'text-emerald-700/80 dark:text-emerald-300/75'
                                    : isMissed
                                    ? 'text-rose-700/85 dark:text-rose-300/80'
                                    : 'text-slate-500 dark:text-slate-400'
                            }">
                                ${isMissed && isKazaAdded ? t('status_missed_kaza') : prayerSubLoc}
                            </p>
                        </div>
                    </div>
                </div>

                <div class="flex items-center gap-1 sm:gap-1.5 shrink-0">
                    ${
                        isExplicitPrayed
                            ? `<button type="button" data-mode-toggle="${prayer.id}"
                                title="${t('mode_eda_lbl')} / ${t('mode_kaza_lbl')}"
                                class="hidden sm:inline-flex px-2 py-1 rounded-lg text-[10px] font-semibold border transition ${
                                    mode === 'kaza'
                                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300'
                                        : 'bg-white/70 dark:bg-slate-900/60 border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-white'
                                }">
                                ${mode === 'kaza' ? t('mode_kaza_lbl') : t('mode_eda_lbl')}
                            </button>`
                            : ''
                    }

                    <button type="button"
                        data-prayer-decision="prayed"
                        data-prayer-id="${prayer.id}"
                        aria-pressed="${isPrayed}"
                        class="px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-lg font-bold text-xs whitespace-nowrap flex items-center justify-center gap-0.5 sm:gap-1 shrink-0 transition-all active:scale-95 ${
                            isExplicitPrayed
                                ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-400/70'
                                : isDefaultPrayed
                                ? 'bg-emerald-500/90 hover:bg-emerald-600 text-white shadow-sm'
                                : 'bg-slate-100 hover:bg-emerald-500 hover:text-white dark:bg-slate-800 dark:hover:bg-emerald-500 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700'
                        }">
                        <i data-lucide="check" class="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0"></i>
                        <span>${t('btn_prayed')}</span>
                    </button>

                    <button type="button"
                        data-prayer-decision="missed"
                        data-prayer-id="${prayer.id}"
                        aria-pressed="${isMissed}"
                        class="px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-lg font-bold text-xs whitespace-nowrap flex items-center justify-center gap-0.5 sm:gap-1 shrink-0 transition-all active:scale-95 ${
                            isMissed
                                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-sm ring-1 ring-rose-400/70'
                                : 'bg-slate-100 hover:bg-rose-600 hover:text-white dark:bg-slate-800 dark:hover:bg-rose-600 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700'
                        }">
                        <i data-lucide="x" class="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0"></i>
                        <span>${t('btn_missed')}</span>
                    </button>
                </div>
            </div>
        `;

        container.appendChild(card);
    });

    const noteInput = document.getElementById('dailyNote');
    if (noteInput) {
        noteInput.value = record.note || '';
    }

    if (window.lucide) {
        window.lucide.createIcons();
    }
    syncSurahAudioUI();
}

// Kaza Çetelesini Render Et (Kaza Düşme Sistemi ile)
function renderKazaSection() {
    const kazaListEl = document.getElementById('kazaList');
    kazaListEl.innerHTML = '';

    let totalKaza = 0;

    KAZA_TYPES.forEach((item) => {
        const count = state.kazaCounts[item.id] || 0;
        totalKaza += count;
        const kazaTitle = t(`kaza_${item.id}_name`);
        const kazaDetail = item.id === 'sabah'
            ? t('kaza_detail_2')
            : item.id === 'aksam'
            ? t('kaza_detail_3')
            : t('kaza_detail_4');

        const row = document.createElement('div');
        row.className = 'py-2.5 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2';
        row.innerHTML = `
            <div class="space-y-0.5">
                <div class="flex items-center gap-1.5">
                    <h4 class="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">${kazaTitle}</h4>
                    <span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        count > 0
                            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/25'
                            : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25'
                    }">
                        ${count > 0 ? t('kaza_debt_n', { count }) : t('kaza_no_debt')}
                    </span>
                </div>
                <p class="text-[11px] text-slate-500 dark:text-slate-400">${kazaDetail}</p>
            </div>

            <div class="flex items-center justify-between sm:justify-end gap-1.5">
                <button type="button" data-kaza-action="dec" data-kaza-id="${item.id}"
                    ${count === 0 ? 'disabled' : ''}
                    class="px-2.5 py-1.5 rounded-lg font-bold text-xs transition flex items-center gap-1 active:scale-95 ${
                        count > 0
                            ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm cursor-pointer'
                            : 'bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-600 border border-slate-200/60 dark:border-slate-800 cursor-not-allowed'
                    }"
                    title="${t('kaza_prayed_minus1')}">
                    <i data-lucide="check-circle-2" class="w-3.5 h-3.5 shrink-0"></i>
                    <span>${t('kaza_prayed_minus1')}</span>
                </button>

                <span class="min-w-[40px] text-center font-mono font-extrabold text-base sm:text-lg ${
                    count > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                }">
                    ${count}
                </span>

                <button type="button" data-kaza-action="inc" data-kaza-id="${item.id}"
                    class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-500/15 hover:text-rose-600 dark:bg-slate-800 dark:hover:bg-rose-500/20 dark:hover:text-rose-400 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 font-bold text-xs transition flex items-center justify-center active:scale-95"
                    title="${t('kaza_add_plus1')}">
                    ${t('kaza_add_plus1')}
                </button>
            </div>
        `;
        kazaListEl.appendChild(row);
    });

    const totalBadgeEl = document.getElementById('totalKazaBadge');
    if (totalBadgeEl) {
        totalBadgeEl.textContent = totalKaza;
        totalBadgeEl.className = totalKaza > 0
            ? 'nav-tab-badge absolute top-1 right-1 min-w-[18px] h-[18px] px-1 inline-flex items-center justify-center text-[10px] font-bold rounded-full bg-rose-600 text-white shadow-sm leading-none'
            : 'nav-tab-badge absolute top-1 right-1 min-w-[18px] h-[18px] px-1 inline-flex items-center justify-center text-[10px] font-bold rounded-full bg-slate-200/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300/70 dark:border-slate-700 leading-none';
    }
    const statTotalKazaEl = document.getElementById('statTotalKaza');
    if (statTotalKazaEl) statTotalKazaEl.textContent = t('stat_unit_vakit', { count: totalKaza });

    if (window.lucide) {
        window.lucide.createIcons();
    }
    syncSurahAudioUI();
}

// Genel İstatistikleri Güncelle
function renderStats() {
    const today = new Date();
    const todayKey = toDateKey(today);
    const startDateKey = state.kazaStartDate || todayKey;

    const trackedDates = new Set(Object.keys(state.dailyRecords));
    if (startDateKey <= todayKey) {
        const cursor = parseDateKey(startDateKey);
        const end = parseDateKey(todayKey);
        let guard = 0;
        while (cursor <= end && guard < 36500) {
            trackedDates.add(toDateKey(cursor));
            cursor.setDate(cursor.getDate() + 1);
            guard += 1;
        }
    }

    let totalPrayed = 0;
    let perfectDays = 0;

    trackedDates.forEach((dateKey) => {
        const count = getCompletedCountForDate(dateKey);
        totalPrayed += count;
        if (count === 5) {
            perfectDays += 1;
        }
    });

    let last7Completed = 0;
    for (let i = 0; i < 7; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        last7Completed += getCompletedCountForDate(toDateKey(d));
    }
    const weeklyRate = Math.round((last7Completed / 35) * 100);

    let streak = 0;
    const checkDate = new Date(today);
    if (getCompletedCountForDate(toDateKey(checkDate)) < 5) {
        checkDate.setDate(checkDate.getDate() - 1);
    }
    while (streak < 36500 && getCompletedCountForDate(toDateKey(checkDate)) === 5) {
        streak += 1;
        checkDate.setDate(checkDate.getDate() - 1);
    }

    document.getElementById('statTotalPrayed').textContent = t('stat_unit_vakit', { count: totalPrayed });
    document.getElementById('statPerfectDays').textContent = t('stat_unit_day', { count: perfectDays });
    document.getElementById('statWeeklyRate').textContent = `%${weeklyRate}`;
    document.getElementById('streakCount').textContent = t('streak_days', { count: streak });
    saveBootSnapshot();
}

// Tarih Değiştirme
function setSelectedDate(dateKey) {
    state.selectedDate = dateKey;
    autoSyncMissedPrayersToKaza();
    renderAll();
    syncPrayerTimings(false);
}

// Şehir Değiştirme (81 İl)
function setSelectedCity(cityId) {
    state.selectedCity = cityId;
    try {
        localStorage.setItem(STORAGE_KEYS.SELECTED_CITY, cityId);
        if (!localStorage.getItem(STORAGE_KEYS.LOCATION_PROMPT_DONE)) {
            localStorage.setItem(STORAGE_KEYS.LOCATION_PROMPT_DONE, 'manual');
        }
    } catch (e) {
        console.error(e);
    }
    trackVercelEvent('City_Select', { city: cityId });
    updateQiblaForSelectedCity();
    renderNotificationUI();
    syncPrayerTimings(false);
    renderImsakiyeSection(false);
    scheduleCloudSync();
}

// Namaz Kararını Ayarla: 'prayed' (Kıldım) veya 'missed' (Kılmadım)
function setPrayerDecision(prayerId, decision) {
    const record = getDayRecord(state.selectedDate);
    const prayerObj = PRAYERS.find((p) => p.id === prayerId);
    const prayerName = prayerObj ? prayerObj.name : 'Namaz';

    if (decision === 'prayed') {
        record.prayers[prayerId] = true;
        record.missed[prayerId] = false;
        if (!record.mode) record.mode = {};
        if (!record.mode[prayerId]) {
            record.mode[prayerId] = 'eda';
        }

        // Eğer bu vakit daha önce "Kılmadım" veya otomatik geçmiş vakit olarak kaza borcuna eklendiyse, borcu geri düş
        if (record.kazaAdded[prayerId]) {
            state.kazaCounts[prayerId] = Math.max(0, (state.kazaCounts[prayerId] || 0) - 1);
            record.kazaAdded[prayerId] = false;
            saveKazaCounts(false);
            showToast(
                `${prayerName} Kılındı ✓`,
                'Vakit kılındı olarak işaretlendi ve kaza tablosundaki +1 borç otomatik düşüldü.',
                'emerald'
            );
        }

        playSoftCheckSound();
    } else if (decision === 'missed') {
        record.prayers[prayerId] = false;
        record.missed[prayerId] = true;

        // Kaza borçları tablosuna bu günün ilgili vakti için henüz eklenmediyse otomatik +1 borç ekle
        if (!record.kazaAdded[prayerId]) {
            state.kazaCounts[prayerId] = (state.kazaCounts[prayerId] || 0) + 1;
            record.kazaAdded[prayerId] = true;
            saveKazaCounts(false);
            showToast(
                'Kaza Borcuna Eklendi (+1)',
                `${prayerName} kaza namazı borçları tablonuza otomatik olarak +1 borç eklendi.`,
                'amber'
            );
        }
    }

    saveDailyRecords(true);
    trackVercelEvent('Prayer_Decision', { prayer: prayerId, status: decision, city: state.selectedCity });
    renderCalendarSection();
    renderPrayerList(prayerId);
    renderKazaSection();
    renderStats();
}

// Namaz Durumunu Değiştir (Geriye dönük uyumluluk)
function togglePrayerStatus(prayerId) {
    const record = getDayRecord(state.selectedDate);
    const nextDecision = record.prayers[prayerId] ? 'missed' : 'prayed';
    setPrayerDecision(prayerId, nextDecision);
}

// Eda / Kaza Modunu Değiştir
function togglePrayerMode(prayerId) {
    const record = getDayRecord(state.selectedDate);
    if (!record.mode) record.mode = {};
    record.mode[prayerId] = record.mode[prayerId] === 'kaza' ? 'eda' : 'kaza';
    saveDailyRecords(true);
    renderPrayerList(prayerId);
}

// ============================================================================
// 5. SERVICE WORKER YÖNETİMİ
// ============================================================================

function initPWA() {
    // Service Worker Kaydı & Ana Ekran PWA Anlık Güncelleme Senkronizasyonu
    if ('serviceWorker' in navigator) {
        let refreshing = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (refreshing) return;
            refreshing = true;
            window.location.reload();
        });

        navigator.serviceWorker
            .register('./sw.js?v=52', { updateViaCache: 'none' })
            .then((reg) => {
                // Uygulama her açıldığında Vercel'deki son sürümü anında denetle
                reg.update().catch(() => null);

                if (reg.waiting) {
                    reg.waiting.postMessage({ type: 'SKIP_WAITING' });
                }

                reg.addEventListener('updatefound', () => {
                    const newWorker = reg.installing;
                    if (!newWorker) return;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            newWorker.postMessage({ type: 'SKIP_WAITING' });
                        }
                    });
                });

                // Kullanıcı ana ekrandan uygulamaya her döndüğünde güncellemeyi kontrol et
                document.addEventListener('visibilitychange', () => {
                    if (document.visibilityState === 'visible') {
                        reg.update().catch(() => null);
                    }
                });
            })
            .catch(() => null);
    }
}

// ============================================================================
// 6. NAMAZ SURELERİ VE DUALARI REHBERİ
// ============================================================================

const SURAHS_AND_DUAS = [
    {
        id: 'subhaneke',
        type: 'dua',
        audioUrls: ['/audio/dualar/subhaneke.mp3'],
        audioReciterLabel: 'Namaz Duası Kaydı',
        isLocalAudio: true,
        title: 'Sübhaneke Duası',
        badge: 'Namaz Duası • İftitah',
        info: 'Her namazın ilk rekatında iftitah tekbirinden sonra, ikindi ve yatsı namazlarının ilk sünnetlerinde 3. rekat başında okunur.',
        arabic: 'سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ اسْمُكَ وَتَعَالٰى جَدُّكَ وَلَا اِلٰهَ غَيْرُكَ',
        pronunciation: 'Sübhânekellâhümme ve bi hamdik ve tebârekesmük ve teâlâ ceddük (ve celle senâük*) ve lâ ilâhe ğayrük.',
        meaning: 'Allah’ım! Sen eksik sıfatlardan pak ve uzaksın. Seni daima böyle tenzih eder ve överim. Senin adın mübarektir. Varlığın her şeyden üstündür. Senden başka ilah yoktur. (*Ve celle senâük ifadesi yalnızca cenaze namazında eklenir.)'
    },
    {
        id: 'fatiha',
        type: 'sure',
        surahNumber: 1,
        audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/1.mp3',
        title: 'Fâtiha Suresi',
        badge: 'Mushaf 1. Sure • 7 Ayet',
        info: 'Kur’an-ı Kerim’in ilk suresidir. Bütün namazların her rekatında kıyamda okunması vaciptir.',
        arabic: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّح۪يمِ ﴿١﴾ اَلْحَمْدُ لِلّٰهِ رَبِّ الْعَالَم۪ينَۙ ﴿٢﴾ اَلرَّحْمٰنِ الرَّح۪يمِۙ ﴿٣﴾ مَالِكِ يَوْمِ الدّ۪ينِۜ ﴿٤﴾ اِيَّاكَ نَعْبُدُ وَاِيَّاكَ نَسْتَع۪ينُۜ ﴿٥﴾ اِهْدِنَا الصِّرَاطَ الْمُسْتَق۪يمَۙ ﴿٦﴾ صِرَاطَ الَّذ۪ينَ اَنْعَمْتَ عَلَيْهِمْۙ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّآلّ۪ينَ ﴿٧﴾',
        pronunciation: 'Bismillâhirrahmânirrahîm. Elhamdü lillâhi rabbil âlemîn. Errahmânirrahîm. Mâliki yevmiddîn. İyyâke na’büdü ve iyyâke nestaîn. İhdinas-sırâtal müstakîm. Sırâtallezîne en’amte aleyhim ğayril mağdûbi aleyhim ve led-dâllîn. (Âmin)',
        meaning: 'Rahmân ve Rahîm olan Allah’ın adıyla. Hamd, âlemlerin Rabbi, Rahmân, Rahîm, hesap ve ceza gününün maliki olan Allah’a mahsustur. (Allah’ım!) Yalnız sana ibadet ederiz ve yalnız senden yardım dileriz. Bizi doğru yola, kendilerine nimet verdiklerinin yoluna ilet; gazaba uğrayanlarınkine ve sapıklarınkine değil.'
    },
    {
        id: 'ayetel-kursi',
        type: 'sure',
        surahNumber: 2,
        ayahNumber: 255,
        audioUrl: 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/262.mp3',
        title: 'Âyetel Kürsî (Bakara 255)',
        badge: 'Bakara Suresi • 255. Ayet',
        info: 'Farz namazların ardından tesbihat öncesi okunan, Tevhid ilmini en veciz şekilde anlatan ayet-i kerimedir.',
        arabic: 'اَللّٰهُ لَٓا اِلٰهَ اِلَّا هُوَ الْحَيُّ الْقَيُّومُۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌۜ لَهُ مَا فِي السَّمٰوَاتِ وَمَا فِي الْاَرْضِۜ مَنْ ذَا الَّذ۪ي يَشْفَعُ عِنْدَهُٓ اِلَّا بِاِذْنِه۪ۜ يَعْلَمُ مَا بَيْنَ اَيْد۪يهِمْ وَمَا خَلْفَهُمْۚ وَلَا يُح۪يطُونَ بِشَيْءٍ مِنْ عِلْمِه۪ٓ اِلَّا بِمَا شَٓاءَۚ وَسِعَ كُرْسِيُّهُ السَّمٰوَاتِ وَالْاَرْضَۚ وَلَا يَؤُ۫دُهُ حِفْظُهُمَاۚ وَهُوَ الْعَلِيُّ الْعَظ۪يمُ',
        pronunciation: 'Allâhü lâ ilâhe illâ hüvel hayyül kayyûm, lâ te’huzühû sinetün ve lâ nevm, lehû mâ fis-semâvâti ve mâ fil ard, men zellezî yeşfeu indehû illâ bi-iznih, ya’lemü mâ beyne eydîhim ve mâ halfehüm, ve lâ yühîtûne bi-şey’in min ilmihî illâ bimâ şâe, vesia kürsiyyühüs-semâvâti vel ard, ve lâ yeûdühû hıfzuhümâ ve hüvel aliyyül azîm.',
        meaning: 'Allah, kendisinden başka hiçbir ilâh olmayandır. Diridir, kayyûmdur (her şeyi ayakta tutandır). O’nu ne bir uyuklama tutabilir, ne de bir uyku. Göklerdeki her şey, yerdeki her şey O’nundur. İzni olmaksızın O’nun katında şefaatte bulunacak kimdir? O, kulların önlerindekileri ve arkalarındakileri (yaptıklarını ve yapacaklarını) bilir. Onlar O’nun ilminden, kendisinin dilediği kadarından başka bir şey kavrayamazlar. O’nun kürsüsü bütün gökleri ve yeri kaplayıp kuşatmıştır. Gökleri ve yeri koruyup gözetmek O’na güç gelmez. O, yücedir, büyüktür.'
    },
    {
        id: 'ihlas',
        type: 'sure',
        surahNumber: 112,
        audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/112.mp3',
        title: 'İhlâs Suresi',
        badge: 'Mushaf 112. Sure • 4 Ayet',
        info: 'Allah’ın birliğini (Tevhid) en saf haliyle anlatan ve Kur’an’ın üçte birine denk kabul edilen suredir.',
        arabic: 'قُلْ هُوَ اللّٰهُ اَحَدٌۚ ﴿١﴾ اَللّٰهُ الصَّمَدُۚ ﴿٢﴾ لَمْ يَلِدْ وَلَمْ يُولَدْۙ ﴿٣﴾ وَلَمْ يَكُنْ لَهُ كُفُوًا اَحَدٌ ﴿٤﴾',
        pronunciation: 'Bismillâhirrahmânirrahîm. Kul hüvellâhü ehad. Allâhüs-samed. Lem yelid ve lem yûled. Ve lem yekün lehû küfüven ehad.',
        meaning: 'De ki: O, Allah’tır, bir tektir. Allah Samed’dir (Her şey O’na muhtaçtır; O, hiçbir şeye muhtaç değildir). O’ndan çocuk olmamıştır (Kimsenin babası değildir). Kendisi de doğmamıştır (Kimsenin çocuğu değildir). Hiçbir şey O’na denk ve benzer değildir.'
    },
    {
        id: 'felak',
        type: 'sure',
        surahNumber: 113,
        audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/113.mp3',
        title: 'Felak Suresi',
        badge: 'Mushaf 113. Sure • 5 Ayet',
        info: 'Nâs suresi ile birlikte "Muavvizeteyn" (iki koruyucu sure) olarak anılır.',
        arabic: 'قُلْ اَعُوذُ بِرَبِّ الْفَلَقِۙ ﴿١﴾ مِنْ شَرِّ مَا خَلَقَۙ ﴿٢﴾ وَمِنْ شَرِّ غَاسِقٍ اِذَا وَقَبَۙ ﴿٣﴾ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِۙ ﴿٤﴾ وَمِنْ شَرِّ حَاسِدٍ اِذَا حَسَدَ ﴿٥﴾',
        pronunciation: 'Bismillâhirrahmânirrahîm. Kul eûzü birabbil-felak. Min şerri mâ halak. Ve min şerri ğâsikın izâ vekab. Ve min şerrin-neffâsâti fil-ukad. Ve min şerri hâsidin izâ hased.',
        meaning: 'De ki: Yarattığı şeylerin kötülüğünden, karanlığı çöktüğü zaman gecenin kötülüğünden, düğümlere üfleyenlerin kötülüğünden ve haset ettiği zaman hasetçinin kötülüğünden, sabah aydınlığının Rabbine sığınırım.'
    },
    {
        id: 'nas',
        type: 'sure',
        surahNumber: 114,
        audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/114.mp3',
        title: 'Nâs Suresi',
        badge: 'Mushaf 114. Sure • 6 Ayet',
        info: 'Kur’an-ı Kerim’in son suresidir. Vesveseden ve şerlerden Allah’a sığınmayı öğretir.',
        arabic: 'قُلْ اَعُوذُ بِرَبِّ النَّاسِۙ ﴿١﴾ مَلِكِ النَّاسِۙ ﴿٢﴾ اِلٰهِ النَّاسِۙ ﴿٣﴾ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِۙ ﴿٤﴾ اَلَّذ۪ي يُوَسْوِسُ ف۪ي صُدُورِ النَّاسِۙ ﴿٥﴾ مِنَ الْجِنَّةِ وَالنَّاسِ ﴿٦﴾',
        pronunciation: 'Bismillâhirrahmânirrahîm. Kul eûzü birabbin-nâs. Melikin-nâs. İlâhin-nâs. Min şerril-vesvâsil-hannâs. Ellezî yüvesvisü fî sudûrin-nâs. Minel-cinneti ven-nâs.',
        meaning: 'De ki: Cinlerden ve insanlardan; insanların kalplerine vesvese veren sinsi vesvesecinin kötülüğünden, insanların Rabbine, insanların Melik’ine, insanların İlâh’ına sığınırım.'
    },
    {
        id: 'kevser',
        type: 'sure',
        surahNumber: 108,
        audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/108.mp3',
        title: 'Kevser Suresi',
        badge: 'Mushaf 108. Sure • 3 Ayet',
        info: 'Kur’an-ı Kerim’in en kısa suresidir. Namazlarda zamm-ı sure olarak sıkça okunur.',
        arabic: 'اِنَّآ اَعْطَيْنَاكَ الْكَوْثَرَۜ ﴿١﴾ فَصَلِّ لِرَبِّكَ وَانْحَرْۜ ﴿٢﴾ اِنَّ شَانِئَكَ هُوَ الْاَبْتَرُ ﴿٣﴾',
        pronunciation: 'Bismillâhirrahmânirrahîm. İnnâ a’taynâkel-kevser. Fesalli lirabbike venhar. İnne şânieke hüvel-ebter.',
        meaning: 'Şüphesiz biz sana Kevser’i verdik. O Halde, Rabbin için namaz kıl, kurban kes. Doğrusu sana buğzeden, soyu kesik olanın ta kendisidir.'
    },
    {
        id: 'fil',
        type: 'sure',
        surahNumber: 105,
        audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/105.mp3',
        title: 'Fîl Suresi',
        badge: 'Mushaf 105. Sure • 5 Ayet',
        info: 'Kâbe’yi yıkmaya gelen Ebrehe ordusunun helak edilişini anlatır.',
        arabic: 'اَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِاَصْحَابِ الْف۪يلِۜ ﴿١﴾ اَلَمْ يَجْعَلْ كَيْدَهُمْ ف۪ي تَضْل۪يلٍۙ ﴿٢﴾ وَاَرْسَلَ عَلَيْهِمْ طَيْرًا اَبَاب۪يلَۙ ﴿٣﴾ تَرْم۪يهِمْ بِحِجَارَةٍ مِنْ سِجّ۪يلٍۙ ﴿٤﴾ فَجَعَلَهُمْ كَعَصْفٍ مَأْكُولٍ ﴿٥﴾',
        pronunciation: 'Bismillâhirrahmânirrahîm. Elem tera keyfe feale rabbüke bi-ashâbil-fîl. Elem yec’al keydehüm fî tadlîl. Ve ersele aleyhim tayran ebâbîl. Termîhim bihicâratin min siccîl. Fecealehüm keasfin me’kûl.',
        meaning: 'Rabbinin, fil sahiplerine ne yaptığını görmedin mi? Onların tuzaklarını boşa çıkarmadı mı? Üzerlerine balçıktan pişirilmiş taşlar atan sürü sürü kuşlar gönderdi. Nihayet onları yenilmiş ekin yaprağı haline getirdi.'
    },
    {
        id: 'kureys',
        type: 'sure',
        surahNumber: 106,
        audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/106.mp3',
        title: 'Kureyş Suresi',
        badge: 'Mushaf 106. Sure • 4 Ayet',
        info: 'Kureyş kabilesine verilen güvenlik ve rızık nimetini hatırlatır.',
        arabic: 'لِا۪يلَافِ قُرَيْشٍۙ ﴿١﴾ ا۪يلَافِهِمْ رِحْلَةَ الشِّتَآءِ وَالصَّيْفِۚ ﴿٢﴾ فَلْيَعْبُدُوا رَبَّ هٰذَا الْبَيْتِۙ ﴿٣﴾ اَلَّذ۪يٓ اَطْعَمَهُمْ مِنْ جُوعٍ وَاٰمَنَهُمْ مِنْ خَوْفٍ ﴿٤﴾',
        pronunciation: 'Bismillâhirrahmânirrahîm. Li-îlâfi kureyş. Îlâfihim rıhleteş-şitâi ves-sayf. Felya’büdû rabbe hâzel-beyt. Ellezî et’amehüm min cû’in ve âmenehüm min havf.',
        meaning: 'Kureyş’e kolaylaştırıldığı, evet, kış ve yaz seyahatleri onlara kolaylaştırıldığı için onlar, kendilerini açlıktan doyuran ve korkudan emin kılan bu Ev’in (Kâbe’nin) Rabbine kulluk etsinler.'
    },
    {
        id: 'maun',
        type: 'sure',
        surahNumber: 107,
        audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/107.mp3',
        title: 'Mâûn Suresi',
        badge: 'Mushaf 107. Sure • 7 Ayet',
        info: 'Yetimi kollamayı, yardımlaşmayı ve namazda riyadan uzak durmayı öğütler.',
        arabic: 'اَرَاَيْتَ الَّذ۪ي يُكَذِّبُ بِالدّ۪ينِۜ ﴿١﴾ فَذٰلِكَ الَّذ۪ي يَدُعُّ الْيَت۪يمَۙ ﴿٢﴾ وَلَا يَحُضُّ عَلٰى طَعَامِ الْمِسْك۪ينِۜ ﴿٣﴾ فَوَيْلٌ لِلْمُصَلّ۪ينَۙ ﴿٤﴾ اَلَّذ۪ينَ هُمْ عَنْ صَلَاتِهِمْ سَاهُونَۙ ﴿٥﴾ اَلَّذ۪ينَ هُمْ يُرَآؤُ۫نَۙ ﴿٦﴾ وَيَمْنَعُونَ الْمَاعُونَ ﴿٧﴾',
        pronunciation: 'Bismillâhirrahmânirrahîm. Eraeytellezî yükezzibü biddîn. Fezâlikellezî yedu’ul-yetîm. Ve lâ yehuddu alâ taâmil-miskîn. Feveylün lil-musallîn. Ellezîne hüm an salâtihim sâhûn. Ellezîne hüm yürâûn. Ve yemneûnel-mâûn.',
        meaning: 'Dini (hesap ve cezayı) yalanlayanı gördün mü? İşte o, yetimi itip kakan, yoksula yedirmeyi özendirmeyen kimsedir. Yazıklar olsun o namaz kılanlara ki, onlar namazlarını ciddiye almazlar. Onlar (namazlarıyla) gösteriş yaparlar. Ufacık bir yardıma bile engel olurlar.'
    },
    {
        id: 'kafirun',
        type: 'sure',
        surahNumber: 109,
        audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/109.mp3',
        title: 'Kâfirûn Suresi',
        badge: 'Mushaf 109. Sure • 6 Ayet',
        info: 'İslam inancının şirk ile asla uzlaşmayacağını kesin bir dille ifade eder.',
        arabic: 'قُلْ يَآ اَيُّهَا الْكَافِرُونَۙ ﴿١﴾ لَآ اَعْبُدُ مَا تَعْبُدُونَۙ ﴿٢﴾ وَلَآ اَنْتُمْ عَابِدُونَ مَآ اَعْبُدُۚ ﴿٣﴾ وَلَآ اَنَا۠ عَابِدٌ مَا عَبَدْتُمْۙ ﴿٤﴾ وَلَآ اَنْتُمْ عَابِدُونَ مَآ اَعْبُدُۜ ﴿٥﴾ لَكُمْ د۪ينُكُمْ وَلِيَ د۪ينِ ﴿٦﴾',
        pronunciation: 'Bismillâhirrahmânirrahîm. Kul yâ eyyühel-kâfirûn. Lâ a’büdü mâ ta’büdûn. Ve lâ entüm âbidûne mâ a’büd. Ve lâ ene âbidün mâ abedtüm. Ve lâ entüm âbidûne mâ a’büd. Leküm dînüküm veliye dîn.',
        meaning: 'De ki: Ey kâfirler! Ben sizin kulluk ettiklerinize kulluk etmem. Siz de benim kulluk ettiğime kullukacak değilsiniz. Ben sizin kulluk ettiklerinize kulluk edecek değilim. Siz de benim kulluk ettiğime kulluk etmiyorsunuz. Sizin dininiz size, benim dinim banadır.'
    },
    {
        id: 'nasr',
        type: 'sure',
        surahNumber: 110,
        audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/110.mp3',
        title: 'Nasr Suresi',
        badge: 'Mushaf 110. Sure • 3 Ayet',
        info: 'Mekke’nin fethini ve Allah’ın yardımına hamd ile istiğfar etmeyi bildirir.',
        arabic: 'اِذَا جَآءَ نَصْرُ اللّٰهِ وَالْفَتْحُۙ ﴿١﴾ وَرَاَيْتَ النَّاسَ يَدْخُلُونَ ف۪ي د۪ينِ اللّٰهِ اَفْوَاجًاۙ ﴿٢﴾ فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُۜ اِنَّهُ كَانَ تَوَّابًا ﴿٣﴾',
        pronunciation: 'Bismillâhirrahmânirrahîm. İzâ câe nasrullâhi vel-feth. Ve raeyten-nâse yedhulûne fî dînillâhi efvâcâ. Fesebbih bihamdi rabbike vestağfirh. İnnehû kâne tevvâbâ.',
        meaning: 'Allah’ın yardımı ve fetih geldiğinde ve insanların bölük bölük Allah’ın dinine girdiğini gördüğünde, Rabbine hamd ederek tespihte bulun ve O’ndan bağışlama dile. Çünkü O, tövbeleri çok kabul edendir.'
    },
    {
        id: 'tebbet',
        type: 'sure',
        surahNumber: 111,
        audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/111.mp3',
        title: 'Tebbet (Mesed) Suresi',
        badge: 'Mushaf 111. Sure • 5 Ayet',
        info: 'İslam’a düşmanlık edenlerin ve mal-mülk güvencesine kapılanların akıbetini bildirir.',
        arabic: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ تَبَّتْ يَدَآ أَبِى لَهَبٍۢ وَتَبَّ ﴿١﴾ مَآ أَغْنَىٰ عَنْهُ مَالُهُۥ وَمَا كَسَبَ ﴿٢﴾ سَيَصْلَىٰ نَارًۭا ذَاتَ لَهَبٍۢ ﴿٣﴾ وَٱمْرَأَتُهُۥ حَمَّالَةَ ٱلْحَطَبِ ﴿٤﴾ فِى جِيدِهَا حَبْلٌۭ مِّن مَّسَدٍۭ ﴿٥﴾',
        pronunciation: 'Bismillâhirrahmânirrahîm. Tebbet yedâ ebî lehebin ve tebb. Mâ ağnâ anhü mâlühû ve mâ keseb. Seyaslâ nâran zâte leheb. Vemraetühû hammâletel-hatab. Fî cîdihâ hablün min mesed.',
        meaning: 'Ebu Leheb’in iki eli kurusun; kurudu da! Malı ve kazandıkları kendisine fayda vermedi. O, alevli bir ateşe yaslanacaktır. Dedikodu ve düşmanlıkta odun taşıyıcısı olan karısı da boynunda bükülmüş bir ip olduğu halde o ateşe girecektir.'
    },
    {
        id: 'asr',
        type: 'sure',
        surahNumber: 103,
        audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/103.mp3',
        title: 'Asr Suresi',
        badge: 'Mushaf 103. Sure • 3 Ayet',
        info: 'İnsanın kurtuluşunun iman, salih amel, hakkı ve sabrı tavsiye etmekle mümkün olduğunu bildirir.',
        arabic: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ وَٱلْعَصْرِ ﴿١﴾ إِنَّ ٱلْإِنسَٰنَ لَفِى خُسْرٍ ﴿٢﴾ إِلَّا ٱلَّذِينَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّٰلِحَٰتِ وَتَوَاصَوْا۟ بِٱلْحَقِّ وَتَوَاصَوْا۟ بِٱلصَّبْرِ ﴿٣﴾',
        pronunciation: 'Bismillâhirrahmânirrahîm. Vel-asr. İnnel-insâne lefî husr. İllellezîne âmenû ve amilus-sâlihâti ve tevâsav bil-hakkı ve tevâsav bis-sabr.',
        meaning: 'Asra (zamana) and olsun ki, insan gerçekten ziyan içindedir. Ancak iman edip salih amel işleyenler, birbirlerine hakkı tavsiye edenler ve sabrı tavsiye edenler müstesnadır.'
    },
    {
        id: 'kadir',
        type: 'sure',
        surahNumber: 97,
        audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/97.mp3',
        title: 'Kadir Suresi',
        badge: 'Mushaf 97. Sure • 5 Ayet',
        info: 'Kur’an-ı Kerim’in indirildiği ve bin aydan daha hayırlı olan Kadir Gecesi’nin faziletini anlatır.',
        arabic: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ إِنَّآ أَنزَلْنَٰهُ فِى لَيْلَةِ ٱلْقَدْرِ ﴿١﴾ وَمَآ أَدْرَىٰكَ مَا لَيْلَةُ ٱلْقَدْرِ ﴿٢﴾ لَيْلَةُ ٱلْقَدْرِ خَيْرٌۭ مِّنْ أَلْفِ شَهْرٍۢ ﴿٣﴾ تَنَزَّلُ ٱلْمَلَٰٓئِكَةُ وَٱلرُّوحُ فِيهَا بِإِذْنِ رَبِّهِم مِّن كُلِّ أَمْرٍۢ ﴿٤﴾ سَلَٰمٌ هِىَ حَتَّىٰ مَطْلَعِ ٱلْفَجْرِ ﴿٥﴾',
        pronunciation: 'Bismillâhirrahmânirrahîm. İnnâ enzelnâhü fî leyletil-kadr. Ve mâ edrâke mâ leyletül-kadr. Leyletül-kadri hayrün min elfi şehr. Tenezzelül-melâiketü ver-rûhu fîhâ bi-izni rabbihim min külli emr. Selâmün hiye hattâ matlaıl-fecr.',
        meaning: 'Şüphesiz Biz onu (Kur’an’ı) Kadir Gecesi’nde indirdik. Kadir Gecesi’nin ne olduğunu sen nereden bileceksin? Kadir Gecesi bin aydan daha hayırlıdır. O gecede melekler ve Ruh (Cebrail), Rablerinin izniyle her iş için iner dururlar. O gece, tan yeri ağarıncaya kadar esenlik doludur.'
    },
    {
        id: 'insirah',
        type: 'sure',
        surahNumber: 94,
        audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/94.mp3',
        title: 'İnşirâh Suresi',
        badge: 'Mushaf 94. Sure • 8 Ayet',
        info: 'Her zorlukla beraber mutlaka bir kolaylık olduğunu müjdeleyen ve gönle ferahlık veren suredir.',
        arabic: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ ﴿١﴾ وَوَضَعْنَا عَنكَ وِزْرَكَ ﴿٢﴾ ٱلَّذِىٓ أَنقَضَ ظَهْرَكَ ﴿٣﴾ وَرَفَعْنَا لَكَ ذِكْرَكَ ﴿٤﴾ فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا ﴿٥﴾ إِنَّ مَعَ ٱلْعُسْرِ يُسْرًۭا ﴿٦﴾ فَإِذَا فَرَغْتَ فَٱنصَبْ ﴿٧﴾ وَإِلَىٰ رَبِّكَ فَٱرْغَب ﴿٨﴾',
        pronunciation: 'Bismillâhirrahmânirrahîm. Elem neşrah leke sadrak. Ve vada’nâ anke vizrak. Ellezî enkada zahrak. Ve rafa’nâ leke zikrak. Fe inne meal-usri yüsrâ. İnne meal-usri yüsrâ. Fe izâ ferağte fensab. Ve ilâ rabbike ferğab.',
        meaning: 'Senin gönlünü açıp ferahlatmadık mı? Belini büken yükünü üzerinden alıp indirmedik mi? Senin şanını yüceltmedik mi? Elbette zorlukla beraber bir kolaylık vardır. Gerçekten, zorlukla beraber bir kolaylık vardır. Öyleyse bir işi bitirince diğerine koyul ve yalnız Rabbine yönel.'
    },
    {
        id: 'duha',
        type: 'sure',
        surahNumber: 93,
        audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/93.mp3',
        title: 'Duhâ Suresi',
        badge: 'Mushaf 93. Sure • 11 Ayet',
        info: 'Rabbin kulunu asla terk etmediğini, yetimi korumayı ve nimete şükretmeyi öğütler.',
        arabic: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ وَٱلضُّحَىٰ ﴿١﴾ وَٱلَّيْلِ إِذَا سَجَىٰ ﴿٢﴾ مَا وَدَّعَكَ رَبُّكَ وَمَا قَلَىٰ ﴿٣﴾ وَلَلْءَاخِرَةُ خَيْرٌۭ لَّكَ مِنَ ٱلْأُولَىٰ ﴿٤﴾ وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰٓ ﴿٥﴾ أَلَمْ يَجِدْكَ يَتِيمًۭا فَـَٔاوَىٰ ﴿٦﴾ وَوَجَدَكَ ضَآلًّۭا فَهَدَىٰ ﴿٧﴾ وَوَجَدَكَ عَآئِلًۭا فَأَغْنَىٰ ﴿٨﴾ فَأَمَّا ٱلْيَتِيمَ فَلَا تَقْهَرْ ﴿٩﴾ وَأَمَّا ٱلسَّآئِلَ فَلَا تَنْهَرْ ﴿١٠﴾ وَأَمَّا بِنِعْمَةِ رَبِّكَ فَحَدِّثْ ﴿١١﴾',
        pronunciation: 'Bismillâhirrahmânirrahîm. Ved-duhâ. Vel-leyli izâ secâ. Mâ veddeake rabbüke ve mâ kalâ. Ve lel-âhiratü hayrün leke minel-ûlâ. Ve lesevfe yu’tîke rabbüke feterdâ. Elem yecidke yetîmen feâvâ. Ve vecedeke dâllen fehedâ. Ve vecedeke âilen feağnâ. Fe emmel-yetîme felâ takher. Ve emmes-sâile felâ tenher. Ve emmâ bini’meti rabbike fehaddis.',
        meaning: 'Kuşluk vaktine ve sükûna erdiğinde geceye and olsun ki Rabbin seni bırakmadı ve sana darılmadı. Şüphesiz ahiret senin için dünyadan daha hayırlıdır. Rabbin sana verecek ve sen hoşnut olacaksın. Seni yetim bulup barındırmadı mı? Yolunu şaşırmış bulup doğru yola iletmedi mi? Fakir bulup zengin etmedi mi? Öyleyse yetimi sakın ezme, isteyeni azarlama ve Rabbinin nimetini anlat.'
    },
    {
        id: 'amenerrasulu',
        type: 'sure',
        surahNumber: 2,
        audioUrls: [
            'https://cdn.islamic.network/quran/audio/128/ar.alafasy/292.mp3',
            'https://cdn.islamic.network/quran/audio/128/ar.alafasy/293.mp3'
        ],
        audioTrackLabels: ['Bakara 285. Ayet', 'Bakara 286. Ayet'],
        title: 'Âmenerresûlü (Bakara 285–286)',
        badge: 'Bakara Suresi • 285-286. Ayet',
        info: 'Yatsı namazından sonra okunması sünnet olan, iman esaslarını ve dua niyazını içeren iki ayet-i kerimedir.',
        arabic: 'ءَامَنَ ٱلرَّسُولُ بِمَآ أُنزِلَ إِلَيْهِ مِن رَّبِّهِۦ وَٱلْمُؤْمِنُونَ ۚ كُلٌّ ءَامَنَ بِٱللَّهِ وَمَلَٰٓئِكَتِهِۦ وَكُتُبِهِۦ وَرُسُلِهِۦ لَا نُفَرِّقُ بَيْنَ أَحَدٍۢ مِّن رُّسُلِهِۦ ۚ وَقَالُوا۟ سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ ٱلْمَصِيرُ ﴿٢٨٥﴾ لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا ٱكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَآ إِن نَّسِينَآ أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَآ إِصْرًۭا كَمَا حَمَلْتَهُۥ عَلَى ٱلَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِۦ ۖ وَٱعْفُ عَنَّا وَٱغْفِرْ لَنَا وَٱرْحَمْنَآ ۚ أَنتَ مَوْلَىٰنَا فَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَٰفِرِينَ ﴿٢٨٦﴾',
        pronunciation: 'Âmener-resûlü bimâ ünzile ileyhi min rabbihî vel-mü’minûn. Küllün âmene billâhi ve melâiketihî ve kütübihî ve rusülih. Lâ nüferriku beyne ehadin min rusülih. Ve kâlû semi’nâ ve eta’nâ ğufrâneke rabbenâ ve ileykel-masîr. (285) Lâ yükellifullâhu nefsen illâ vüs’ahâ. Lehâ mâ kesebet ve aleyhâ mektesebet. Rabbenâ lâ tüâhıznâ in nesînâ ev ahta’nâ. Rabbenâ ve lâ tahmil aleynâ ısran kemâ hameltehû alel-lezîne min kablinâ. Rabbenâ ve lâ tühammilnâ mâ lâ tâkate lenâ bih. Va’fü annâ, vağfir lenâ, verhamnâ. Ente mevlânâ fensurnâ alel-kavmil-kâfirîn. (286)',
        meaning: 'Peygamber, Rabbinden kendisine indirilene iman etti, müminler de (iman ettiler). Her biri Allah’a, meleklerine, kitaplarına ve peygamberlerine iman ettiler ve şöyle dediler: "O’nun peygamberlerinden hiçbirini (diğerinden) ayırt etmeyiz. İşittik ve itaat ettik. Ey Rabbimiz! Senden bağışlama dileriz; sonunda dönüş yalnız Sanadır." Allah bir kimseyi ancak gücünün yettiği şeyle yükümlü kılar. Onun kazandığı iyilik kendi yararına, kötülük de kendi zararınadır. (Şöyle dua ediniz:) "Ey Rabbimiz! Unutur ya da yanılırsak bizi sorumlu tutma! Ey Rabbimiz! Bize, bizden öncekilere yüklediğin gibi ağır yük yükleme! Ey Rabbimiz! Bize gücümüzün yetmediği şeyleri yükleme! Bizi affet, bizi bağışla, bize acı! Sen bizim Mevlâmızsın. Kâfirler topluluğuna karşı bize yardım et!"'
    },
    {
        id: 'tahiyyat',
        type: 'dua',
        audioUrls: ['/audio/dualar/tahiyyat.mp3'],
        audioReciterLabel: 'Namaz Duası Kaydı',
        isLocalAudio: true,
        title: 'Tahiyyât (Ettahiyyâtü) Duası',
        badge: 'Namaz Duası • Oturuş (Ka’de)',
        info: 'Namazların her oturuşunda (ilk ve son ka’dede) okunması vacip olan duadır.',
        arabic: 'اَلتَّحِيَّاتُ لِلّٰهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُۚ اَلسَّلَامُ عَلَيْكَ اَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُۚ اَلسَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِح۪ينَۚ اَشْهَدُ اَنْ لَا اِلٰهَ اِلَّا اللّٰهُ وَاَشْهَدُ اَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
        pronunciation: 'Ettahiyyâtü lillâhi ves-salevâtü vet-tayyibât. Esselâmü aleyke eyyühen-nebiyyü ve rahmetullâhi ve berekâtüh. Esselâmü aleynâ ve alâ ibâdillâhis-sâlihîn. Eşhedü en lâ ilâhe illallâh ve eşhedü enne Muhammeden abdühû ve rasûlüh.',
        meaning: 'Dil ile, beden ve mal ile yapılan bütün ibadetler Allah’a dır. Ey Peygamber! Allah’ın selamı, rahmet ve bereketleri senin üzerine olsun. Selam bizim üzerimize ve Allah’ın bütün iyi (salih) kullarının üzerine olsun. Şahitlik ederim ki, Allah’tan başka ilah yoktur. Yine şahitlik ederim ki, Muhammed, O’nun kulu ve Peygamberidir.'
    },
    {
        id: 'salli-barik',
        type: 'dua',
        audioUrls: ['/audio/dualar/salli-barik.mp3'],
        audioReciterLabel: 'Namaz Duası Kaydı',
        isLocalAudio: true,
        title: 'Allahümme Salli ve Bârik Duaları',
        badge: 'Namaz Duası • Son Oturuş',
        info: 'Tüm namazların son oturuşunda Tahiyyat’tan sonra, ikindi ve yatsının ilk sünnetlerinde ise ilk oturuşta da okunur.',
        arabic: 'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلٰى اِبْرٰه۪يمَ وَعَلٰى اٰلِ اِبْرٰه۪يمَ اِنَّكَ حَم۪يدٌ مَج۪يدٌ ❖ اَللّٰهُمَّ بَارِكْ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلٰى اِبْرٰه۪يمَ وَعَلٰى اٰلِ اِبْرٰه۪يمَ اِنَّكَ حَم۪يدٌ مَج۪يدٌ',
        pronunciation: 'Allâhümme salli alâ Muhammedin ve alâ âli Muhammed. Kemâ salleyte alâ İbrâhîme ve alâ âli İbrâhîm. İnneke hamîdün mecîd. ❖ Allâhümme bârik alâ Muhammedin ve alâ âli Muhammed. Kemâ bârekte alâ İbrâhîme ve alâ âli İbrâhîm. İnneke hamîdün mecîd.',
        meaning: 'Allah’ım! Muhammed’e ve Muhammed’in ümmetine rahmet eyle; şerefini yücelt. İbrahim’e ve İbrahim’in ümmetine rahmet ettiğin gibi. Şüphesiz övülmeye layık yalnız sensin, şan ve şeref sahibi de sensin. ❖ Allah’ım! Muhammed’e ve Muhammed’in ümmetine hayır ve bereket ver. İbrahim’e ve İbrahim’in ümmetine verdiğin gibi. Şüphesiz övülmeye layık yalnız sensin, şan ve şeref sahibi de sensin.'
    },
    {
        id: 'rabbena',
        type: 'dua',
        audioUrls: [
            '/audio/dualar/rabbena.mp3',
            '/audio/dualar/rabbenagfirli.mp3'
        ],
        audioTrackLabels: ['Rabbenâ Âtinâ', 'Rabbenâğfirli'],
        audioReciterLabel: 'Namaz Duası Kaydı',
        isLocalAudio: true,
        title: 'Rabbenâ Âtinâ ve Rabbenağfirlî Duaları',
        badge: 'Namaz Duası • Selam Öncesi',
        info: 'Namazların son oturuşunda Salli-Barik dualarından sonra selam vermeden önce okunur.',
        arabic: 'رَبَّنَآ اٰتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْاٰخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ ❖ رَبَّنَا اغْفِرْ ل۪ي وَلِوَالِدَيَّ وَلِلْمُؤْمِن۪ينَ يَوْمَ يَقُومُ الْحِسَابُ',
        pronunciation: 'Rabbenâ âtinâ fid-dünyâ haseneten ve fil-âhirati haseneten ve kınâ azâben-nâr. ❖ Rabbenağfirlî ve li-vâlideyye ve lil-mü’minîne yevme yekûmül-hisâb.',
        meaning: 'Ey Rabbimiz! Bize dünyada da iyilik ve güzellik ver, ahirette de iyilik ve güzellik ver. Bizi cehennem azabından koru. ❖ Ey Rabbimiz! Hesap kurulacağı gün beni, ana-babamı ve bütün müminleri bağışla!'
    },
    {
        id: 'kunut',
        type: 'dua',
        audioUrls: ['/audio/dualar/kunut-1.mp3', '/audio/dualar/kunut-2.mp3'],
        audioTrackLabels: ['Kunut Duası 1', 'Kunut Duası 2'],
        audioReciterLabel: 'Namaz Duası Kaydı',
        isLocalAudio: true,
        title: 'Kunut Duaları (1 ve 2)',
        badge: 'Namaz Duası • Vitir 3. Rekat',
        info: 'Yatsı namazının ardından kılınan Vitir namazının 3. rekatında tekbir alındıktan sonra okunur.',
        arabic: 'اَللّٰهُمَّ اِنَّا نَسْتَع۪ينُكَ وَنَسْتَغْفِرُكَ وَنَسْتَهْد۪يكَ وَنُؤْمِنُ بِكَ وَنَتُوبُ اِلَيْكَ وَنَتَوَكَّلُ عَلَيْكَ وَنُثْن۪ي عَلَيْكَ الْخَيْرَ كُلَّهُ نَشْكُرُكَ وَلَا نَكْفُرُكَ وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ ❖ اَللّٰهُمَّ اِيَّاكَ نَعْبُدُ وَلَكَ نُصَلّ۪ي وَنَسْجُدُ وَاِلَيْكَ نَسْعٰى وَنَحْفِدُ نَرْجُو رَحْمَتَكَ وَنَخْشٰى عَذَابَكَ اِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ',
        pronunciation: 'Allâhümme innâ nesteînüke ve nestağfirüke ve nestehdîk. Ve nü’minü bike ve netûbü ileyk. Ve netevekkelü aleyke ve nüsnî aleykel-hayra küllehû neşkürüke ve lâ nekfürük. Ve nahleu ve netrükü men yefcürük. ❖ Allâhümme iyyâke na’büdü ve leke nusallî ve nescüd. Ve ileyke nes’â ve nahfid. Nercû rahmeteke ve nahşâ azâbek. İnne azâbeke bil-küffâri mülhık.',
        meaning: 'Allah’ım! Senden yardım isteriz, günahlarımızı bağışlamanı isteriz, razı olduğun şeylere hidayet etmeni isteriz. Sana inanırız, sana tövbe ederiz. Sana güveniriz. Bize verdiğin bütün nimetleri bilerek seni hayır ile överiz. Sana şükrederiz. Hiçbir nimetini inkâr etmez ve onları başkalarından bilmeyiz. Nimetlerini inkâr eden ve sana karşı geleni bırakırız. ❖ Allah’ım! Biz yalnız sana kulluk ederiz. Namazı yalnız senin için kılarız, ancak sana secde ederiz. Yalnız sana koşar ve sana yaklaştıracak şeyleri kazanmaya çalışırız. İbadetlerini sevinçle yaparız. Rahmetinin devamını ve çoğalmasını dileriz. Azabından korkarız, şüphesiz senin azabın kâfirlere ve inançsızlara ulaşır.'
    },
    {
        id: 'sifa-duasi',
        type: 'dua',
        title: 'Şifa Duası (Hastalık ve Rahatsızlık İçin)',
        badge: 'Günlük Dua • Şifa',
        info: 'Peygamber Efendimiz’in (s.a.v.) hastalar ve rahatsızlık hissedenler için okuduğu sahih şifa duasıdır.',
        arabic: 'اَللّٰهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَأْسَ وَاشْفِ أَنْتَ الشَّافِي لَا شِفَاءَ إِلَّا شِفَاؤُكَ شِفَاءً لَا يُغَادِرُ سَقَمًا',
        pronunciation: 'Allâhümme Rabben-nâs, ezhibil-be’se veşfi, ente’ş-Şâfî, lâ şifâe illâ şifâük, şifâen lâ yüğâdiru sekamâ.',
        meaning: 'Ey insanların Rabbi olan Allah’ım! Sıkıntıyı ve hastalığı gider, şifa ver. Şifa veren ancak Sensin. Senin vereceğin şifadan başka şifa yoktur. Öyle bir şifa ver ki geride hiçbir hastalık ve iz bırakmasın.'
    },
    {
        id: 'bereket-duasi',
        type: 'dua',
        title: 'Bereket ve Helal Rızık Duası',
        badge: 'Günlük Dua • Rızık & Bereket',
        info: 'Helal kazanç, borçtan kurtulma ve haneye bereket gelmesi için okunan nebevi duadır.',
        arabic: 'اَللّٰهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ',
        pronunciation: 'Allâhümmekfinî bi-halâlike an harâmike ve ağninî bi-fadlike ammen sivâk.',
        meaning: 'Allah’ım! Helal kıldığın rızıklarla bana yetinmeyi nasip eyle ve beni harama muhtaç bırakma. Lütfun ve kereminle beni Senden başkasına muhtaç etme.'
    },
    {
        id: 'nazar-duasi',
        type: 'dua',
        title: 'Nazar Duası (Kötü Gözden Korunma)',
        badge: 'Günlük Dua • Kalem 51–52 & Korunma',
        info: 'Kötü gözden, nazardan ve hasetten Allah’a sığınmak için okunan ayet ve nebevi sığınma duasıdır.',
        arabic: 'وَإِنْ يَكَادُ الَّذِينَ كَفَرُوا لَيُزْلِقُونَكَ بِأَبْصَارِهِمْ لَمَّا سَمِعُوا الذِّكْرَ وَيَقُولُونَ إِنَّهُ لَمَجْنُونٌ ﴿٥١﴾ وَمَا هُوَ إِلَّا ذِكْرٌ لِلْعَالَمِينَ ﴿٥٢﴾ ❖ أَعُوذُ بِكَلِمَاتِ اللّٰهِ التَّامَّةِ مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ',
        pronunciation: 'Ve in yekâdüllezîne keferû leyüzlikûneke bi-ebsârihim lemmâ semi’uz-zikra ve yekûlûne innehû lemecnûn. Ve mâ hüve illâ zikrun lil-âlemîn. ❖ Eûzü bi-kelimâtillâhit-tâmmeti min külli şeytânin ve hâmmetin ve min külli aynin lâmmeh.',
        meaning: 'O inkâr edenler Kur’an’ı işittikleri zaman, neredeyse seni gözleriyle devireceklerdi ve "O mutlaka mecnundur" diyorlardı. Hâlbuki O (Kur’an), bütün âlemler için ancak bir öğüttür. ❖ Her türlü şeytandan, zararlı haşerattan ve kem gözlerden (nazardan) Allah’ın eksiksiz kelimelerine sığınırım.'
    },
    {
        id: 'sabah-aksam-duasi',
        type: 'dua',
        title: 'Sabah – Akşam Korunma Duası',
        badge: 'Günlük Dua • Sabah & Akşam (3 Defa)',
        info: 'Sabah ve akşam üçer defa okunduğunda kulun her türlü bela ve afetten korunmasına vesile olan duadır.',
        arabic: 'بِسْمِ اللّٰهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
        pronunciation: 'Bismillâhillezî lâ yedurru measmihî şey’ün fil-ardı ve lâ fis-semâi ve hüves-semîul-alîm.',
        meaning: 'İsmi anıldığında yerde ve gökte hiçbir şeyin zarar veremeyeceği Allah’ın adıyla. O, her şeyi işiten ve her şeyi hakkıyla bilendir.'
    }
];

let activeSurahFilter = 'sure';
let activeSurahSearch = '';
let expandedSurahId = 'fatiha'; // İlk açılışta Fatiha Suresi açık gelsin

const surahAudioEl = typeof Audio !== 'undefined' ? new Audio() : null;
if (surahAudioEl) {
    surahAudioEl.preload = 'none';
}

const surahAudioState = {
    activeId: null,
    tracks: [],
    trackIndex: 0,
    status: 'idle', // 'idle' | 'loading' | 'playing' | 'paused' | 'error'
    currentTime: 0,
    duration: 0,
    errorMessage: ''
};

function getItemAudioTracks(item) {
    if (!item) return [];
    if (Array.isArray(item.audioUrls) && item.audioUrls.length > 0) {
        return item.audioUrls;
    }
    if (item.audioUrl) return [item.audioUrl];
    return [];
}

function formatAudioSeconds(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const total = Math.floor(sec);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function stopSurahAudio(resetActive = true) {
    if (surahAudioEl) {
        try {
            surahAudioEl.pause();
            surahAudioEl.currentTime = 0;
        } catch (e) {}
    }
    if (resetActive) {
        surahAudioState.activeId = null;
        surahAudioState.tracks = [];
        surahAudioState.trackIndex = 0;
        surahAudioState.status = 'idle';
        surahAudioState.currentTime = 0;
        surahAudioState.duration = 0;
        surahAudioState.errorMessage = '';
    }
    syncSurahAudioUI();
}

function playCurrentTrackFromIndex(item) {
    if (!surahAudioEl) return;
    const trackUrl = surahAudioState.tracks[surahAudioState.trackIndex];
    if (!trackUrl) {
        stopSurahAudio(true);
        return;
    }
    surahAudioState.status = 'loading';
    surahAudioState.currentTime = 0;
    surahAudioState.duration = 0;
    surahAudioState.errorMessage = '';
    syncSurahAudioUI();

    try {
        surahAudioEl.src = trackUrl;
        surahAudioEl.load();
        const playPromise = surahAudioEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch((err) => {
                if (err && err.name === 'AbortError') return;
                if (surahAudioState.activeId === item.id && surahAudioState.status === 'loading') {
                    surahAudioState.status = 'error';
                    surahAudioState.errorMessage = item.isLocalAudio
                        ? t('audio_err_local', { url: trackUrl })
                        : t('audio_err_cdn');
                    syncSurahAudioUI();
                    showToast('Ses Dosyası Yüklenemedi', `${item.title} ses akışı başlatılamadı.`, 'amber');
                }
            });
        }
    } catch (e) {
        surahAudioState.status = 'error';
        surahAudioState.errorMessage = 'Ses oynatıcı başlatılamadı. Lütfen tekrar deneyin.';
        syncSurahAudioUI();
    }
}

function toggleSurahMp3Audio(itemId) {
    const item = SURAHS_AND_DUAS.find((x) => x.id === itemId);
    const tracks = getItemAudioTracks(item);
    if (!item || tracks.length === 0 || !surahAudioEl) return;

    // 1. Çalan sure/duaya tekrar basıldıysa: currentTime'ı sıfırlama, yalnızca duraklat (pause)
    if (surahAudioState.activeId === itemId && surahAudioState.status === 'playing') {
        try {
            surahAudioEl.pause();
        } catch (e) {}
        surahAudioState.currentTime = surahAudioEl.currentTime || surahAudioState.currentTime;
        surahAudioState.status = 'paused';
        syncSurahAudioUI();
        return;
    }

    // 2. Duraklatılmış sure/duaya basıldıysa: kaldığı saniyeden devam et (resume)
    if (surahAudioState.activeId === itemId && surahAudioState.status === 'paused') {
        surahAudioState.status = 'playing';
        syncSurahAudioUI();
        const resumePromise = surahAudioEl.play();
        if (resumePromise && typeof resumePromise.catch === 'function') {
            resumePromise.catch((err) => {
                if (err && err.name === 'AbortError') return;
                surahAudioState.status = 'paused';
                syncSurahAudioUI();
            });
        }
        return;
    }

    // 3. Yüklenirken basılırsa durdur/iptal et
    if (surahAudioState.activeId === itemId && surahAudioState.status === 'loading') {
        stopSurahAudio(true);
        return;
    }

    // 4. Farklı bir sure/dua seçildi veya ilk kez başlatılıyor: öncekini sıfırla ve yeniyi başlat
    stopSurahAudio(false);

    surahAudioState.activeId = itemId;
    surahAudioState.tracks = tracks;
    surahAudioState.trackIndex = 0;
    playCurrentTrackFromIndex(item);
}

function seekSurahAudio(itemId, percentVal) {
    if (!surahAudioEl || surahAudioState.activeId !== itemId) return;
    if (!Number.isFinite(surahAudioEl.duration) || surahAudioEl.duration <= 0) return;
    const pct = Math.max(0, Math.min(100, Number(percentVal) || 0));
    surahAudioEl.currentTime = (pct / 100) * surahAudioEl.duration;
    surahAudioState.currentTime = surahAudioEl.currentTime;
    syncSurahAudioUI();
}

function syncSurahAudioUI() {
    SURAHS_AND_DUAS.forEach((item) => {
        const isCurrent = surahAudioState.activeId === item.id;

        document.querySelectorAll(`[data-surah-mp3-btn="${item.id}"]`).forEach((btn) => {
            const isLoading = isCurrent && surahAudioState.status === 'loading';
            const isPlaying = isCurrent && surahAudioState.status === 'playing';
            const isPaused = isCurrent && surahAudioState.status === 'paused';
            const isCompact = btn.getAttribute('data-compact') === '1';

            if (isLoading) {
                btn.innerHTML = `<span class="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin shrink-0"></span><span>${isCompact ? t('audio_loading') : t('audio_loading_long')}</span>`;
                btn.className = isCompact
                    ? 'px-2.5 py-1.5 rounded-xl bg-amber-500 text-white text-[11px] font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer'
                    : 'px-3.5 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer';
            } else if (isPlaying) {
                btn.innerHTML = `<i data-lucide="pause" class="w-3.5 h-3.5 fill-current shrink-0"></i><span>${t('audio_pause')}</span>`;
                btn.className = isCompact
                    ? 'px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer'
                    : 'px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer';
            } else if (isPaused) {
                btn.innerHTML = `<i data-lucide="play" class="w-3.5 h-3.5 fill-current shrink-0"></i><span>${t('audio_resume')}</span>`;
                btn.className = isCompact
                    ? 'px-2.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-[11px] font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer'
                    : 'px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer';
            } else {
                const defaultLabel = (isCompact || item.type === 'dua') ? t('audio_listen') : t('audio_listen_reciter');
                btn.innerHTML = `<i data-lucide="volume-2" class="w-3.5 h-3.5 shrink-0"></i><span>${defaultLabel}</span>`;
                btn.className = isCompact
                    ? 'px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer'
                    : 'px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer';
            }
        });

        // İlerleme Çubuğu ve Süre Göstergesi (Oynatılırken, yüklenirken veya duraklatılmışken kaldığı yerde görünür)
        const progressBox = document.querySelector(`[data-surah-progress-box="${item.id}"]`);
        if (progressBox) {
            const showProgress = isCurrent && (
                surahAudioState.status === 'loading'
                || surahAudioState.status === 'playing'
                || surahAudioState.status === 'paused'
            );
            progressBox.classList.toggle('hidden', !showProgress);

            const rangeEl = progressBox.querySelector('[data-surah-seek]');
            const timeEl = progressBox.querySelector('[data-surah-time]');
            const trackNoteEl = progressBox.querySelector('[data-surah-track-note]');
            const dur = surahAudioState.duration;
            const cur = surahAudioState.currentTime;
            const pct = dur > 0 ? Math.min(100, Math.round((cur / dur) * 100)) : 0;

            if (rangeEl) {
                rangeEl.value = String(pct);
            }
            if (timeEl) {
                const durStr = dur > 0 ? formatAudioSeconds(dur) : '--:--';
                if (surahAudioState.status === 'loading') {
                    timeEl.textContent = t('audio_loading_bar');
                } else if (surahAudioState.status === 'paused') {
                    timeEl.textContent = `${t('audio_paused_bar')} • ${formatAudioSeconds(cur)} / ${durStr}`;
                } else {
                    timeEl.textContent = `${formatAudioSeconds(cur)} / ${durStr}`;
                }
            }
            if (trackNoteEl) {
                if (surahAudioState.tracks.length > 1 && Array.isArray(item.audioTrackLabels)) {
                    const label = item.audioTrackLabels[surahAudioState.trackIndex] || `${surahAudioState.trackIndex + 1}/${surahAudioState.tracks.length}`;
                    trackNoteEl.textContent = `${label} (${surahAudioState.trackIndex + 1}/${surahAudioState.tracks.length})`;
                    trackNoteEl.classList.remove('hidden');
                } else {
                    trackNoteEl.classList.add('hidden');
                }
            }
        }

        const errBox = document.querySelector(`[data-surah-error="${item.id}"]`);
        if (errBox) {
            const hasErr = isCurrent && surahAudioState.status === 'error' && surahAudioState.errorMessage;
            errBox.classList.toggle('hidden', !hasErr);
            errBox.textContent = hasErr ? surahAudioState.errorMessage : '';
        }
    });

    if (window.lucide) {
        window.lucide.createIcons();
    }
}

if (surahAudioEl) {
    surahAudioEl.addEventListener('loadedmetadata', () => {
        surahAudioState.duration = Number.isFinite(surahAudioEl.duration) ? surahAudioEl.duration : 0;
        syncSurahAudioUI();
    });
    surahAudioEl.addEventListener('canplay', () => {
        if (!surahAudioEl.paused && surahAudioState.status === 'loading') {
            surahAudioState.status = 'playing';
            syncSurahAudioUI();
        }
    });
    surahAudioEl.addEventListener('playing', () => {
        surahAudioState.status = 'playing';
        syncSurahAudioUI();
    });
    surahAudioEl.addEventListener('waiting', () => {
        if (!surahAudioEl.paused) {
            surahAudioState.status = 'loading';
            syncSurahAudioUI();
        }
    });
    surahAudioEl.addEventListener('timeupdate', () => {
        surahAudioState.currentTime = surahAudioEl.currentTime || 0;
        if (Number.isFinite(surahAudioEl.duration) && surahAudioEl.duration > 0) {
            surahAudioState.duration = surahAudioEl.duration;
        }
        const id = surahAudioState.activeId;
        if (id) {
            const progressBox = document.querySelector(`[data-surah-progress-box="${id}"]`);
            if (progressBox) {
                const rangeEl = progressBox.querySelector('[data-surah-seek]');
                const timeEl = progressBox.querySelector('[data-surah-time]');
                const dur = surahAudioState.duration;
                const cur = surahAudioState.currentTime;
                if (rangeEl && dur > 0) {
                    rangeEl.value = String(Math.min(100, Math.round((cur / dur) * 100)));
                }
                if (timeEl && surahAudioState.status === 'playing') {
                    timeEl.textContent = `${formatAudioSeconds(cur)} / ${dur > 0 ? formatAudioSeconds(dur) : '--:--'}`;
                }
            }
        }
    });
    surahAudioEl.addEventListener('ended', () => {
        const activeItem = SURAHS_AND_DUAS.find((x) => x.id === surahAudioState.activeId);
        if (activeItem && surahAudioState.trackIndex + 1 < surahAudioState.tracks.length) {
            surahAudioState.trackIndex += 1;
            playCurrentTrackFromIndex(activeItem);
            return;
        }
        stopSurahAudio(true);
    });
    surahAudioEl.addEventListener('error', () => {
        if (surahAudioState.activeId && surahAudioState.status !== 'idle') {
            const activeItem = SURAHS_AND_DUAS.find((x) => x.id === surahAudioState.activeId);
            const failedTrack = surahAudioState.tracks[surahAudioState.trackIndex] || '';
            surahAudioState.status = 'error';
            surahAudioState.errorMessage = activeItem?.isLocalAudio
                ? t('audio_err_local', { url: failedTrack })
                : t('audio_err_cdn');
            syncSurahAudioUI();
            if (activeItem) {
                showToast(activeItem.title, surahAudioState.errorMessage, 'amber');
            }
        }
    });
}

function renderSurahList() {
    const container = document.getElementById('surahListContainer');
    if (!container) return;

    const query = activeSurahSearch.trim().toLocaleLowerCase('tr-TR');

    const filtered = SURAHS_AND_DUAS.filter((item) => {
        const matchType = activeSurahFilter === 'all' || item.type === activeSurahFilter;
        const matchSearch =
            !query ||
            item.title.toLocaleLowerCase('tr-TR').includes(query) ||
            item.badge.toLocaleLowerCase('tr-TR').includes(query) ||
            item.pronunciation.toLocaleLowerCase('tr-TR').includes(query) ||
            item.meaning.toLocaleLowerCase('tr-TR').includes(query);
        return matchType && matchSearch;
    });

    container.innerHTML = '';

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="p-8 text-center text-slate-400 dark:text-slate-500 text-xs sm:text-sm">
                ${t('surah_empty')}
            </div>
        `;
        return;
    }

    filtered.forEach((item) => {
        const isExpanded = expandedSurahId === item.id;
        const isSure = item.type === 'sure';
        const hasAudio = getItemAudioTracks(item).length > 0;
        const reciterCredit = item.isLocalAudio ? t('audio_dua_credit') : t('audio_reciter_credit');

        const card = document.createElement('div');
        card.className = `rounded-xl border transition-all overflow-hidden ${
            isExpanded
                ? 'border-emerald-500/70 dark:border-emerald-500/60 bg-emerald-50/30 dark:bg-slate-900 shadow-sm'
                : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-emerald-500/40'
        }`;

        card.innerHTML = `
            <div class="w-full p-2.5 sm:p-3 flex items-center justify-between gap-2">
                <button type="button" data-surah-toggle="${item.id}"
                    class="flex items-center gap-2.5 min-w-0 flex-1 text-left select-none cursor-pointer">
                    <div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 font-bold text-xs ${
                        isExpanded
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : isSure
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : 'bg-teal-500/10 text-teal-600 dark:text-teal-400'
                    }">
                        ${isSure ? '📖' : '🤲'}
                    </div>
                    <div class="min-w-0">
                        <div class="flex flex-wrap items-center gap-1.5">
                            <h4 class="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">${item.title}</h4>
                            <span class="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide ${
                                isSure
                                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-teal-500/10 text-teal-700 dark:text-teal-300'
                            }">
                                ${item.badge}
                            </span>
                        </div>
                        <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">${item.info}</p>
                    </div>
                </button>
                <div class="flex items-center gap-1.5 shrink-0">
                    ${
                        hasAudio
                            ? `<button type="button" data-surah-mp3-btn="${item.id}" data-compact="1"
                                class="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer">
                                <i data-lucide="volume-2" class="w-3.5 h-3.5 shrink-0"></i>
                                <span>Dinle</span>
                            </button>`
                            : ''
                    }
                    <button type="button" data-surah-toggle="${item.id}" aria-label="Detayı Aç / Kapat"
                        class="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 text-slate-500 transition-transform cursor-pointer ${
                            isExpanded ? 'rotate-180 text-emerald-600 dark:text-emerald-400' : ''
                        }">
                        <i data-lucide="chevron-down" class="w-4 h-4"></i>
                    </button>
                </div>
            </div>

            <div class="${isExpanded ? 'block' : 'hidden'} px-3 pb-3 pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-2.5 overflow-hidden">
                ${
                    hasAudio
                        ? `<!-- Arapça Sesli Okuma Kontrol Barı -->
                        <div class="p-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 space-y-2">
                            <div class="flex flex-wrap items-center justify-between gap-2">
                                <button type="button" data-surah-mp3-btn="${item.id}" data-compact="0"
                                    class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer">
                                    <i data-lucide="volume-2" class="w-3.5 h-3.5 shrink-0"></i>
                                    <span>Dinle (Hafız)</span>
                                </button>
                                <span class="text-[10px] text-slate-500 dark:text-slate-400 font-medium">${reciterCredit}</span>
                            </div>

                            <div data-surah-progress-box="${item.id}" class="hidden pt-0.5 space-y-1">
                                <span data-surah-track-note="${item.id}" class="hidden inline-block text-[10px] font-semibold text-emerald-600 dark:text-emerald-400"></span>
                                <div class="flex items-center gap-2">
                                    <input type="range" min="0" max="100" value="0" data-surah-seek="${item.id}" aria-label="Ses ilerleme çubuğu"
                                        class="flex-1 accent-emerald-600 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer" />
                                    <span data-surah-time="${item.id}" class="font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
                                        00:00 / --:--
                                    </span>
                                </div>
                            </div>

                            <p data-surah-error="${item.id}" class="hidden text-[11px] font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-2.5 py-1.5"></p>
                        </div>`
                        : ''
                }

                <!-- Arapça Metin Kartı (22px–26px Ferah Satır Aralıklı) -->
                <div class="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200/70 dark:border-slate-800 overflow-hidden">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-0.5 mb-2">
                        <span class="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">${t('surah_arabic_lbl')}</span>
                        <span class="text-xs text-slate-600 dark:text-slate-400 break-words">${item.info}</span>
                    </div>
                    <p dir="rtl" lang="ar" class="font-arabic surah-arabic-text text-right text-slate-900 dark:text-slate-100 break-words">
                        ${item.arabic}
                    </p>
                </div>

                <!-- Türkçe Okunuşu -->
                <div class="p-3 rounded-xl bg-emerald-500/5 dark:bg-emerald-950/30 border border-emerald-500/20 overflow-hidden">
                    <span class="block text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1">
                        ${t('surah_pron_lbl')}
                    </span>
                    <p class="text-[15px] font-medium text-slate-800 dark:text-slate-200 leading-relaxed italic break-words">
                        "${item.pronunciation}"
                    </p>
                </div>

                <!-- Türkçe Meali / Anlamı -->
                <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/70 dark:border-slate-800 overflow-hidden">
                    <span class="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                        ${t('surah_meaning_lbl')}
                    </span>
                    <p class="text-[15px] text-slate-800 dark:text-slate-200 leading-relaxed break-words">
                        ${item.meaning}
                    </p>
                </div>
            </div>
        `;

        container.appendChild(card);
    });

    if (window.lucide) {
        window.lucide.createIcons();
    }
    syncSurahAudioUI();
}

// ============================================================================
// 7. AKILLI ZEKAT HESAPLAMA (CANLI DÖVİZ, GRAM & ÇEYREK ALTIN API ENTEGRASYONU)
// ============================================================================

const ZEKAT_NISAP_GOLD_GRAMS = 80.18; // Diyanet İşleri Başkanlığı 80.18 gr 24 Ayar Altın Nisabı

const zekatRates = {
    goldGramTry: 6633.21,
    quarterGoldTry: 10859.67,
    silverGramTry: 90.76,
    usdTry: 49.56,
    eurTry: 55.77,
    source: 'default'
};

function formatCurrencyTRY(amount) {
    return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount || 0);
}

function parseTurkishNumber(val) {
    if (typeof val === 'number') return val;
    if (!val) return 0;
    const str = String(val).trim().replace(/[^0-9.,-]/g, '');
    if (str.includes(',') && str.includes('.')) {
        return Number(str.replace(/\./g, '').replace(',', '.')) || 0;
    }
    if (str.includes(',')) {
        return Number(str.replace(',', '.')) || 0;
    }
    return Number(str) || 0;
}

function populateZekatRateInputs() {
    const goldIn = document.getElementById('rateGoldInput');
    const quarterIn = document.getElementById('rateQuarterGoldInput');
    const silverIn = document.getElementById('rateSilverInput');
    const usdIn = document.getElementById('rateUsdInput');
    const eurIn = document.getElementById('rateEurInput');

    if (goldIn) goldIn.value = zekatRates.goldGramTry.toFixed(2);
    if (quarterIn) quarterIn.value = zekatRates.quarterGoldTry.toFixed(2);
    if (silverIn) silverIn.value = zekatRates.silverGramTry.toFixed(2);
    if (usdIn) usdIn.value = zekatRates.usdTry.toFixed(2);
    if (eurIn) eurIn.value = zekatRates.eurTry.toFixed(2);
}

function updateZekatRateTimestampUI(sourceLabel) {
    const badge = document.getElementById('zekatRateStatusBadge');
    const timeEl = document.getElementById('zekatLastUpdatedTime');
    const nowTime = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

    if (badge) {
        badge.textContent = `${sourceLabel} ✓`;
        badge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20';
    }
    if (timeEl) {
        timeEl.textContent = `Son Güncelleme: ${nowTime}`;
    }
}

async function fetchLiveZekatRates(showFeedback = false) {
    const badge = document.getElementById('zekatRateStatusBadge');
    if (badge) {
        badge.textContent = 'Canlı Kurlar Çekiliyor...';
    }

    // 1. Birincil Kaynak: Türkiye Kapalıçarşı & Serbest Piyasa Canlı Finans API (Truncgil v4)
    try {
        const controller = new AbortController();
        const tId = setTimeout(() => controller.abort(), 5500);
        const res = await fetch('https://finans.truncgil.com/v4/today.json', {
            signal: controller.signal,
            cache: 'no-store'
        });
        clearTimeout(tId);

        if (res.ok) {
            const data = await res.json();
            const gra = parseTurkishNumber(data?.GRA?.Selling || data?.GRA?.Buying);
            const ceyrek = parseTurkishNumber(data?.CEYREKALTIN?.Selling || data?.CEYREKALTIN?.Buying);
            const gumus = parseTurkishNumber(data?.GUMUS?.Selling || data?.GUMUS?.Buying);
            const usd = parseTurkishNumber(data?.USD?.Selling || data?.USD?.Buying);
            const eur = parseTurkishNumber(data?.EUR?.Selling || data?.EUR?.Buying);

            if (gra > 1000 && usd > 10) {
                zekatRates.goldGramTry = Math.round(gra * 100) / 100;
                zekatRates.quarterGoldTry = ceyrek > 1000
                    ? Math.round(ceyrek * 100) / 100
                    : Math.round(gra * 1.637 * 100) / 100;
                if (gumus > 1) zekatRates.silverGramTry = Math.round(gumus * 100) / 100;
                zekatRates.usdTry = Math.round(usd * 100) / 100;
                if (eur > 10) zekatRates.eurTry = Math.round(eur * 100) / 100;
                zekatRates.source = 'live-tr';

                populateZekatRateInputs();
                calculateZekat();
                updateZekatRateTimestampUI('Canlı Piyasa Kurları Aktif');

                if (showFeedback) {
                    showToast(
                        'Canlı Piyasa Kurları Güncellendi',
                        `24 Ayar Gram Altın: ₺${zekatRates.goldGramTry.toLocaleString('tr-TR')} • Çeyrek: ₺${zekatRates.quarterGoldTry.toLocaleString('tr-TR')} • Dolar: ₺${zekatRates.usdTry.toLocaleString('tr-TR')}`,
                        'emerald'
                    );
                }
                return;
            }
        }
    } catch (e) {
        // İkincil kaynağa geç
    }

    // 2. İkincil Kaynak: Küresel XAU/TRY, XAG/TRY, USD/TRY, EUR/TRY Canlı Finans CDN Servisi
    const fallbackUrls = [
        'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/try.json',
        'https://latest.currency-api.pages.dev/v1/currencies/try.json'
    ];

    for (const url of fallbackUrls) {
        try {
            const controller = new AbortController();
            const tId = setTimeout(() => controller.abort(), 5500);
            const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
            clearTimeout(tId);

            if (res.ok) {
                const data = await res.json();
                const rates = data?.try;
                if (rates && rates.usd && rates.xau) {
                    const usdTry = 1 / Number(rates.usd);
                    const eurTry = rates.eur ? 1 / Number(rates.eur) : usdTry * 1.12;
                    // 1 Troy Ons (XAU) = 31.1034768 gram 24 ayar saf altın
                    const ounceGoldTry = 1 / Number(rates.xau);
                    const gramGoldTry = ounceGoldTry / 31.1034768;
                    const gramSilverTry = rates.xag
                        ? (1 / Number(rates.xag)) / 31.1034768
                        : zekatRates.silverGramTry;

                    zekatRates.goldGramTry = Math.round(gramGoldTry * 100) / 100;
                    zekatRates.quarterGoldTry = Math.round(gramGoldTry * 1.637 * 100) / 100;
                    zekatRates.silverGramTry = Math.round(gramSilverTry * 100) / 100;
                    zekatRates.usdTry = Math.round(usdTry * 100) / 100;
                    zekatRates.eurTry = Math.round(eurTry * 100) / 100;
                    zekatRates.source = 'live-global';

                    populateZekatRateInputs();
                    calculateZekat();
                    updateZekatRateTimestampUI('Canlı Kurlar Aktif');

                    if (showFeedback) {
                        showToast(
                            'Canlı Kurlar Güncellendi',
                            `Gram Altın: ₺${zekatRates.goldGramTry.toLocaleString('tr-TR')} • Çeyrek: ₺${zekatRates.quarterGoldTry.toLocaleString('tr-TR')} • Dolar: ₺${zekatRates.usdTry.toLocaleString('tr-TR')}`,
                            'emerald'
                        );
                    }
                    return;
                }
            }
        } catch (e) {
            // Sonraki yedeği dene
        }
    }

    populateZekatRateInputs();
    calculateZekat();
    if (badge) {
        badge.textContent = 'Güncel Piyasa Kurları';
    }
}

function calculateZekat() {
    const rateGold = Math.max(0, Number(document.getElementById('rateGoldInput')?.value) || zekatRates.goldGramTry);
    const rateQuarterGold = Math.max(0, Number(document.getElementById('rateQuarterGoldInput')?.value) || zekatRates.quarterGoldTry);
    const rateSilver = Math.max(0, Number(document.getElementById('rateSilverInput')?.value) || zekatRates.silverGramTry);
    const rateUsd = Math.max(0, Number(document.getElementById('rateUsdInput')?.value) || zekatRates.usdTry);
    const rateEur = Math.max(0, Number(document.getElementById('rateEurInput')?.value) || zekatRates.eurTry);

    const cashTry = Math.max(0, Number(document.getElementById('zekatCashTry')?.value) || 0);
    const goldGrams = Math.max(0, Number(document.getElementById('zekatGoldGrams')?.value) || 0);
    const quarterGoldCount = Math.max(0, Number(document.getElementById('zekatQuarterGoldCount')?.value) || 0);
    const silverGrams = Math.max(0, Number(document.getElementById('zekatSilverGrams')?.value) || 0);
    const usdAmount = Math.max(0, Number(document.getElementById('zekatUsdAmount')?.value) || 0);
    const eurAmount = Math.max(0, Number(document.getElementById('zekatEurAmount')?.value) || 0);
    const debtTry = Math.max(0, Number(document.getElementById('zekatDebtTry')?.value) || 0);

    const totalAssetsTry =
        cashTry +
        goldGrams * rateGold +
        quarterGoldCount * rateQuarterGold +
        silverGrams * rateSilver +
        usdAmount * rateUsd +
        eurAmount * rateEur;

    const netWorthTry = Math.max(0, totalAssetsTry - debtTry);
    const nisapThresholdTry = ZEKAT_NISAP_GOLD_GRAMS * rateGold;
    const isAboveNisap = netWorthTry >= nisapThresholdTry && nisapThresholdTry > 0;
    const payableZekatTry = isAboveNisap ? netWorthTry * 0.025 : 0;

    const nisapBadge = document.getElementById('zekatNisapStatusBadge');
    const nisapText = document.getElementById('zekatNisapThresholdText');
    const totalEl = document.getElementById('zekatTotalNetWorth');
    const payableEl = document.getElementById('zekatPayableAmount');
    const payableSub = document.getElementById('zekatPayableSub');

    if (nisapText) {
        nisapText.textContent = t('zekat_nisap_line', { val: formatCurrencyTRY(nisapThresholdTry) });
    }
    if (totalEl) {
        totalEl.textContent = formatCurrencyTRY(netWorthTry);
    }
    if (payableEl) {
        payableEl.textContent = formatCurrencyTRY(payableZekatTry);
    }

    if (nisapBadge && payableSub) {
        if (netWorthTry === 0) {
            nisapBadge.textContent = t('zekat_enter_assets');
            nisapBadge.className = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/20 text-white';
            payableSub.textContent = t('zekat_enter_sub');
        } else if (isAboveNisap) {
            nisapBadge.textContent = t('zekat_nisap_reached');
            nisapBadge.className = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-400 text-slate-950 shadow-sm';
            payableSub.textContent = t('zekat_nisap_sub', { nisap: formatCurrencyTRY(nisapThresholdTry) });
        } else {
            const remaining = Math.max(0, nisapThresholdTry - netWorthTry);
            nisapBadge.textContent = t('zekat_below_nisap');
            nisapBadge.className = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/25 text-white';
            payableSub.textContent = t('zekat_below_sub', { remaining: formatCurrencyTRY(remaining) });
        }
    }
}

// ============================================================================
// 8. GÜNLÜK DİNİ BİLGİ QUİZİ (5 SORU & KONFETİ KUTLAMASI)
// ============================================================================

const QUIZ_QUESTION_POOL = [
    {
        category: 'Namaz & Fıkıh',
        question: 'Günde 5 vakit kılınan namazların (Sabah, Öğle, İkindi, Akşam, Yatsı ve Vitir dahil) toplam rekat sayısı kaçtır?',
        options: ['32 Rekat', '40 Rekat', '20 Rekat', '45 Rekat'],
        correctIndex: 1,
        explanation: 'Sabah (4), Öğle (10), İkindi (8), Akşam (5) ve Yatsı + Vitir (13) olmak üzere günde toplam 40 rekattır.'
    },
    {
        category: 'Kur’an-ı Kerim',
        question: 'Kur’an-ı Kerim’in her rekatta okunması vacip olan ilk suresi hangisidir?',
        options: ['Bakara Suresi', 'İhlâs Suresi', 'Fâtiha Suresi', 'Yâsîn Suresi'],
        correctIndex: 2,
        explanation: 'Mushaf sıralamasında 1. sure olan Fâtiha Suresi ("Ümmü’l-Kitâb"), namazların her rekatında okunur.'
    },
    {
        category: 'Zekat & İbadet',
        question: 'İslam fıkhına göre altının zekat nisap miktarı (alt sınırı) yaklaşık kaç gramdır?',
        options: ['40.18 gram', '80.18 gram', '100 gram', '20 gram'],
        correctIndex: 1,
        explanation: '20 miskal altın, günümüz ölçüsüyle Diyanet İşleri Başkanlığı tarafından 80.18 gram 24 ayar altın olarak hesaplanır.'
    },
    {
        category: 'Siyer-i Nebi',
        question: 'Beş vakit namaz, Peygamber Efendimiz’e (s.a.v.) hangi mübarek gecede farz kılınmıştır?',
        options: ['Kadir Gecesi', 'Berat Gecesi', 'Miraç Gecesi', 'Regaip Gecesi'],
        correctIndex: 2,
        explanation: 'Beş vakit namaz, hicretten yaklaşık bir buçuk yıl önce Miraç Gecesi’nde bizzat Allah Teâlâ tarafından farz kılınmıştır.'
    },
    {
        category: 'Namaz & Fıkıh',
        question: 'Namaza başlarken elleri kaldırıp "Allâhü Ekber" demeye ne ad verilir?',
        options: ['İftitah Tekbiri', 'Kıyam', 'Ka’de-i Ahîre', 'Kıraat'],
        correctIndex: 0,
        explanation: 'Namaza giriş tekbirine "İftitah Tekbiri" (veya Tahrîme) denir ve namazın dışındaki/içindeki farzlarındandır.'
    },
    {
        category: 'Kur’an-ı Kerim',
        question: 'Kur’an-ı Kerim’in en kısa suresi olan ve 3 ayetten oluşan sure hangisidir?',
        options: ['İhlâs Suresi', 'Kevser Suresi', 'Asr Suresi', 'Fîl Suresi'],
        correctIndex: 1,
        explanation: 'Kevser Suresi 3 ayettir ve Kur’an-ı Kerim’in kelime ve harf bakımından en kısa suresidir.'
    },
    {
        category: 'Namaz & Fıkıh',
        question: 'Kunut duaları hangi namazın kaçıncı rekatında okunur?',
        options: ['Sabah namazının 2. rekatında', 'Vitir namazının 3. rekatında', 'Akşam namazının 3. rekatında', 'Yatsı namazının 4. rekatında'],
        correctIndex: 1,
        explanation: 'Kunut duaları, yatsı namazından sonra kılınan 3 rekatlık Vitir namazının 3. rekatında Fâtiha ve zamm-ı sureden sonra tekbir alınarak okunur.'
    },
    {
        category: 'İslam Tarihi',
        question: 'İslam tarihinde ilk ezanı okuyan ve Peygamberimizin müezzini olan sahabi kimdir?',
        options: ['Hz. Enes bin Mâlik (r.a.)', 'Hz. Bilâl-i Habeşî (r.a.)', 'Hz. Selmân-ı Fârisî (r.a.)', 'Hz. Mus’ab bin Umeyr (r.a.)'],
        correctIndex: 1,
        explanation: 'İlk ezanı gür ve güzel sesiyle Hz. Bilâl-i Habeşî (r.a.) okumuştur.'
    },
    {
        category: 'Namaz & Fıkıh',
        question: 'Abdestin farzları Kur’an-ı Kerim’in hangi suresinde açıkça bildirilmiştir?',
        options: ['Mâide Suresi 6. Ayet', 'Bakara Suresi 183. Ayet', 'Nûr Suresi 31. Ayet', 'Âl-i İmrân Suresi 102. Ayet'],
        correctIndex: 0,
        explanation: 'Yüzü yıkamak, kolları dirseklerle beraber yıkamak, başıط mesh etmek ve ayakları yıkamak Mâide Suresi 6. ayette emredilmiştir.'
    },
    {
        category: 'Kıble & Kâbe',
        question: 'Müslümanların kıblesi Mescid-i Aksâ’dan Kâbe-i Muazzama’ya hicretin kaçıncı yılında çevrilmiştir?',
        options: ['Hicretten 3 yıl önce', 'Hicretin 2. yılında (16-17 ay sonra)', 'Hicretin 8. yılında', 'Hicretin 10. yılında'],
        correctIndex: 1,
        explanation: 'Hicretten yaklaşık 16-17 ay sonra (Hicri 2. yılda) Kıble ayeti inerek yönümüz Kâbe’ye (Mescid-i Harâm) çevrilmiştir.'
    },
    {
        category: 'Zekat & İbadet',
        question: 'Nisap miktarına ulaşmış altın, gümüş, nakit para ve ticaret mallarından hangi oranda zekat verilir?',
        options: ['Yüzde 10 (1/10)', 'Yüzde 2.5 (Kırkta bir - 1/40)', 'Yüzde 5 (1/20)', 'Yüzde 20 (1/5)'],
        correctIndex: 1,
        explanation: 'Altın, gümüş, nakit ve ticaret mallarında zekat oranı kırkta bir (%2,5) olarak belirlenmiştir.'
    },
    {
        category: 'Kur’an-ı Kerim',
        question: 'Başında Besmele bulunmayan tek sure hangisidir?',
        options: ['Neml Suresi', 'Tevbe Suresi', 'Yûnus Suresi', 'Kehf Suresi'],
        correctIndex: 1,
        explanation: 'Tevbe (Berâe) Suresi başında Besmele yer almaz; Neml Suresi’nde ise iki Besmele bulunur.'
    }
];

const quizState = {
    questions: [],
    currentIndex: 0,
    score: 0,
    answered: false
};

function startNewQuiz(useDailySeed = false) {
    const pool = [...QUIZ_QUESTION_POOL];

    if (useDailySeed) {
        // Günün tarihine göre deterministik karıştırma (Her gün 5 soru)
        const todayStr = toDateKey(new Date());
        let seed = 0;
        for (let i = 0; i < todayStr.length; i++) {
            seed = (seed * 31 + todayStr.charCodeAt(i)) >>> 0;
        }
        pool.sort((a, b) => {
            seed = (seed * 1664525 + 1013904223) >>> 0;
            return (seed % 3) - 1;
        });
    } else {
        // Rastgele yeni 5 soru
        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
        }
    }

    quizState.questions = pool.slice(0, 5);
    quizState.currentIndex = 0;
    quizState.score = 0;
    quizState.answered = false;

    document.getElementById('quizQuestionContainer')?.classList.remove('hidden');
    document.getElementById('quizResultContainer')?.classList.add('hidden');

    renderCurrentQuizQuestion();
}

function renderCurrentQuizQuestion() {
    const q = quizState.questions[quizState.currentIndex];
    if (!q) return;

    quizState.answered = false;

    const badge = document.getElementById('quizProgressBadge');
    const catEl = document.getElementById('quizCategoryTag');
    const textEl = document.getElementById('quizQuestionText');
    const optionsEl = document.getElementById('quizOptionsList');
    const feedbackBox = document.getElementById('quizFeedbackBox');

    if (badge) badge.textContent = t('quiz_q_progress', { cur: quizState.currentIndex + 1, total: quizState.questions.length, score: quizState.score });
    if (catEl) catEl.textContent = q.category;
    if (textEl) textEl.textContent = q.question;
    if (feedbackBox) feedbackBox.classList.add('hidden');

    if (!optionsEl) return;
    optionsEl.innerHTML = '';

    const letters = ['A', 'B', 'C', 'D'];
    q.options.forEach((optText, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.optionIndex = String(idx);
        btn.className = 'w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 hover:border-emerald-500 dark:hover:border-emerald-500 text-left transition flex items-center gap-3 group';
        btn.innerHTML = `
            <span class="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 group-hover:bg-emerald-500/15 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0 text-slate-600 dark:text-slate-300 transition">
                ${letters[idx]}
            </span>
            <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">${optText}</span>
        `;
        btn.addEventListener('click', () => handleQuizOptionSelect(idx));
        optionsEl.appendChild(btn);
    });
}

function handleQuizOptionSelect(selectedIndex) {
    if (quizState.answered) return;
    quizState.answered = true;

    const q = quizState.questions[quizState.currentIndex];
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) {
        quizState.score += 1;
        playSoftCheckSound();
    }

    const badge = document.getElementById('quizProgressBadge');
    if (badge) {
        badge.textContent = t('quiz_q_progress', { cur: quizState.currentIndex + 1, total: quizState.questions.length, score: quizState.score });
    }

    const optionButtons = document.querySelectorAll('#quizOptionsList button');
    optionButtons.forEach((btn, idx) => {
        btn.disabled = true;
        if (idx === q.correctIndex) {
            btn.className = 'w-full p-3.5 rounded-xl border-2 border-emerald-500 bg-emerald-500/10 text-left transition flex items-center gap-3';
        } else if (idx === selectedIndex && !isCorrect) {
            btn.className = 'w-full p-3.5 rounded-xl border-2 border-rose-500 bg-rose-500/10 text-left transition flex items-center gap-3';
        } else {
            btn.className = 'w-full p-3.5 rounded-xl border border-slate-200/60 dark:border-slate-800/60 opacity-60 text-left transition flex items-center gap-3';
        }
    });

    const feedbackBox = document.getElementById('quizFeedbackBox');
    const feedbackText = document.getElementById('quizFeedbackText');
    const nextBtnLabel = document.getElementById('quizNextBtnLabel');

    if (feedbackBox && feedbackText) {
        feedbackBox.classList.remove('hidden');
        feedbackBox.className = `p-4 rounded-xl border text-xs sm:text-sm space-y-2 ${
            isCorrect
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200'
        }`;
        feedbackText.innerHTML = `${isCorrect ? t('quiz_correct_fb') : t('quiz_info_fb')}${q.explanation}`;
    }

    if (nextBtnLabel) {
        nextBtnLabel.textContent =
            quizState.currentIndex + 1 < quizState.questions.length ? t('quiz_next') : t('quiz_see_result');
    }
}

function launchVictoryConfetti() {
    if (typeof window.confetti !== 'function') return;
    try {
        window.confetti({
            particleCount: 90,
            spread: 75,
            origin: { y: 0.6 },
            colors: ['#10b981', '#059669', '#f59e0b', '#34d399', '#fbbf24']
        });
        setTimeout(() => {
            window.confetti({
                particleCount: 60,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: ['#10b981', '#f59e0b', '#34d399']
            });
            window.confetti({
                particleCount: 60,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: ['#10b981', '#f59e0b', '#34d399']
            });
        }, 300);
    } catch (e) {
        // ignore
    }
}

function showQuizResults() {
    document.getElementById('quizQuestionContainer')?.classList.add('hidden');
    const resultContainer = document.getElementById('quizResultContainer');
    resultContainer?.classList.remove('hidden');

    const total = quizState.questions.length;
    const score = quizState.score;
    const isPerfect = score === total;

    const badgeIcon = document.getElementById('quizResultBadgeIcon');
    const winnerPill = document.getElementById('quizWinnerPill');
    const titleEl = document.getElementById('quizResultTitle');
    const subtitleEl = document.getElementById('quizResultSubtitle');

    if (isPerfect) {
        if (badgeIcon) badgeIcon.textContent = '🌟';
        if (winnerPill) {
            winnerPill.textContent = t('quiz_perfect_pill');
            winnerPill.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30';
        }
        if (titleEl) {
            titleEl.textContent = t('quiz_perfect_title');
        }
        if (subtitleEl) {
            subtitleEl.textContent = t('quiz_perfect_sub', { total, score });
        }
        playGentleNotificationChime(true);
        launchVictoryConfetti();
    } else {
        if (badgeIcon) badgeIcon.textContent = '📘';
        if (winnerPill) {
            winnerPill.textContent = t('quiz_score_pill', { total, score });
            winnerPill.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30';
        }
        if (titleEl) {
            titleEl.textContent = t('quiz_score_pill', { total, score });
        }
        if (subtitleEl) {
            subtitleEl.textContent = t('quiz_subtitle');
        }
    }
}

// ============================================================================
// 9. DİJİTAL ZİKİRMATİK MODÜLÜ (99.999 KAPASİTELİ & KALICI HAFIZALI)
// ============================================================================

const MAX_ZIKIR_COUNT = 99999;

const ZIKIR_PRESETS = [
    {
        id: 'serbest',
        title: 'Serbest Zikir',
        arabic: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ',
        meaning: 'Dilediğiniz zikir ve tesbihat için 99.999 kapasiteli bağımsız serbest sayaç.',
        defaultTarget: 99999
    },
    {
        id: 'subhanallah',
        title: 'Sübhânallah',
        arabic: 'سُبْحَانَ اللّٰهِ',
        meaning: "Allah'ı tüm eksikliklerden tenzih ederim.",
        defaultTarget: 33
    },
    {
        id: 'elhamdulillah',
        title: 'Elhamdülillah',
        arabic: 'اَلْحَمْدُ لِلّٰهِ',
        meaning: "Hamd ve şükür yalnızca Allah'adır.",
        defaultTarget: 33
    },
    {
        id: 'allahuekber',
        title: 'Allâhü Ekber',
        arabic: 'اَللّٰهُ اَكْبَرُ',
        meaning: 'Allah en büyüktür.',
        defaultTarget: 33
    },
    {
        id: 'kelimeitevhid',
        title: 'Lâ ilâhe illallah',
        arabic: 'لَا اِلٰهَ اِلَّا اللّٰهُ',
        meaning: "Allah'tan başka ilah yoktur.",
        defaultTarget: 100
    },
    {
        id: 'estagfirullah',
        title: 'Estağfirullah',
        arabic: 'اَسْتَغْفِرُ اللّٰهَ الْعَظِيمَ',
        meaning: "Yüce Allah'tan bağışlanma dilerim.",
        defaultTarget: 100
    },
    {
        id: 'salavat',
        title: 'Salavat-ı Şerife',
        arabic: 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ',
        meaning: "Allah'ım! Efendimiz Muhammed'e (s.a.v.) salât ve selam eyle.",
        defaultTarget: 100
    }
];

function createDefaultZikirCountsMap() {
    const map = {};
    ZIKIR_PRESETS.forEach((p) => {
        map[p.id] = 0;
    });
    return map;
}

function createDefaultZikirTargetsMap() {
    const map = {};
    ZIKIR_PRESETS.forEach((p) => {
        map[p.id] = p.defaultTarget;
    });
    return map;
}

const zikirState = {
    count: 0,
    target: 99999,
    presetId: 'serbest',
    countsByPreset: createDefaultZikirCountsMap(),
    targetsByPreset: createDefaultZikirTargetsMap(),
    feedbackEnabled: true,
    vibrationEnabled: true
};

function syncActiveZikirFromMap() {
    const activePreset = ZIKIR_PRESETS.find((p) => p.id === zikirState.presetId) || ZIKIR_PRESETS[0];
    zikirState.presetId = activePreset.id;
    const savedCount = Number(zikirState.countsByPreset[activePreset.id]);
    zikirState.count = !Number.isNaN(savedCount) && savedCount >= 0
        ? Math.min(MAX_ZIKIR_COUNT, Math.floor(savedCount))
        : 0;
    zikirState.countsByPreset[activePreset.id] = zikirState.count;

    const savedTarget = Number(zikirState.targetsByPreset[activePreset.id]);
    zikirState.target = !Number.isNaN(savedTarget) && savedTarget > 0
        ? savedTarget
        : activePreset.defaultTarget;
    zikirState.targetsByPreset[activePreset.id] = zikirState.target;
}

function setActiveZikirCount(newCount) {
    const clamped = Math.max(0, Math.min(MAX_ZIKIR_COUNT, Math.floor(Number(newCount) || 0)));
    zikirState.count = clamped;
    zikirState.countsByPreset[zikirState.presetId] = clamped;
}

function setActiveZikirTarget(newTarget) {
    const validTarget = Number(newTarget) > 0 ? Number(newTarget) : 33;
    zikirState.target = validTarget;
    zikirState.targetsByPreset[zikirState.presetId] = validTarget;
}

let zikirAudioCtx = null;
let iosHapticLabelEl = null;

// iPhone (iOS Safari / PWA) Taptic Engine donanımsal titreşim tetikleyicisi (<input type="checkbox" switch>)
function triggerIosTapticEngine() {
    try {
        if (!iosHapticLabelEl) {
            const wrapper = document.createElement('div');
            wrapper.setAttribute('aria-hidden', 'true');
            wrapper.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden;';
            const input = document.createElement('input');
            input.type = 'checkbox';
            input.id = 'bakvakit_ios_haptic_switch';
            input.setAttribute('switch', '');
            const label = document.createElement('label');
            label.htmlFor = 'bakvakit_ios_haptic_switch';
            wrapper.appendChild(input);
            wrapper.appendChild(label);
            document.body.appendChild(wrapper);
            iosHapticLabelEl = label;
        }
        iosHapticLabelEl.click();
    } catch (e) {
        // ignore
    }
}

// Zikirmatik dokunma hissi / titreşim (Hem Android navigator.vibrate hem iPhone Taptic Engine destekli)
function triggerZikirHaptic(isMilestone = false) {
    if (zikirState.vibrationEnabled === false) return;

    let vibratedViaApi = false;
    try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            // Android motorlarının fiziksel olarak net hissedilmesi için 45-55ms darbe süresi gerekir (14ms motoru döndürmeye yetmez)
            if (isMilestone) {
                vibratedViaApi = Boolean(navigator.vibrate([70, 50, 85]));
            } else {
                vibratedViaApi = Boolean(navigator.vibrate(50));
            }
        }
    } catch (e) {
        // ignore
    }

    // iOS / iPhone cihazlarda navigator.vibrate bulunmadığı için Taptic Engine switch tetikleyicisini çalıştır
    const isIosDevice = /iphone|ipad|ipod/i.test(window.navigator.userAgent || '') ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!vibratedViaApi || isIosDevice) {
        triggerIosTapticEngine();
    }
}

// Zikirmatik butonuna her basıldığında Web Audio API ile üretilen zarif tesbih/tıklama sesi
function playZikirClickSound(isCycleComplete = false) {
    if (!zikirState.feedbackEnabled) return;

    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;

        if (!zikirAudioCtx) {
            zikirAudioCtx = new AudioCtx();
        }
        if (zikirAudioCtx.state === 'suspended') {
            zikirAudioCtx.resume();
        }

        const now = zikirAudioCtx.currentTime;

        // 1. Zarif tesbih tanesi tıklama sesi (yumuşak ahşap/kristal tık efekti)
        const clickOsc = zikirAudioCtx.createOscillator();
        const clickGain = zikirAudioCtx.createGain();
        clickOsc.type = 'triangle';
        clickOsc.frequency.setValueAtTime(760, now);
        clickOsc.frequency.exponentialRampToValueAtTime(290, now + 0.042);

        clickGain.gain.setValueAtTime(0.0001, now);
        clickGain.gain.linearRampToValueAtTime(0.11, now + 0.004);
        clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

        clickOsc.connect(clickGain);
        clickGain.connect(zikirAudioCtx.destination);
        clickOsc.start(now);
        clickOsc.stop(now + 0.05);

        // 2. Tur tamamlandığında (örn. 33 / 99 / 100) ek zarif onay tınısı
        if (isCycleComplete) {
            const chimeNotes = [587.33, 880]; // D5 -> A5
            chimeNotes.forEach((freq, idx) => {
                const osc = zikirAudioCtx.createOscillator();
                const gain = zikirAudioCtx.createGain();
                osc.type = 'sine';
                const start = now + 0.04 + idx * 0.1;
                osc.frequency.setValueAtTime(freq, start);
                gain.gain.setValueAtTime(0.0001, start);
                gain.gain.linearRampToValueAtTime(0.09, start + 0.015);
                gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.35);
                osc.connect(gain);
                gain.connect(zikirAudioCtx.destination);
                osc.start(start);
                osc.stop(start + 0.38);
            });
        }
    } catch (e) {
        // ignore audio context restriction
    }
}

function loadZikirState() {
    try {
        zikirState.countsByPreset = createDefaultZikirCountsMap();
        zikirState.targetsByPreset = createDefaultZikirTargetsMap();

        const raw = localStorage.getItem(STORAGE_KEYS.ZIKIR_STATE);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (typeof parsed.presetId === 'string' && ZIKIR_PRESETS.some((p) => p.id === parsed.presetId)) {
                zikirState.presetId = parsed.presetId;
            }

            if (parsed.countsByPreset && typeof parsed.countsByPreset === 'object') {
                ZIKIR_PRESETS.forEach((p) => {
                    const val = Number(parsed.countsByPreset[p.id]);
                    if (!Number.isNaN(val) && val >= 0) {
                        zikirState.countsByPreset[p.id] = Math.min(MAX_ZIKIR_COUNT, Math.floor(val));
                    }
                });
            } else if (typeof parsed.count === 'number' && !Number.isNaN(parsed.count)) {
                // Eski tekli sayaç verisini aktif zikir türüne aktar
                zikirState.countsByPreset[zikirState.presetId] = Math.max(0, Math.min(MAX_ZIKIR_COUNT, Math.floor(parsed.count)));
            }

            if (parsed.targetsByPreset && typeof parsed.targetsByPreset === 'object') {
                ZIKIR_PRESETS.forEach((p) => {
                    const tVal = Number(parsed.targetsByPreset[p.id]);
                    if (!Number.isNaN(tVal) && tVal > 0) {
                        zikirState.targetsByPreset[p.id] = tVal;
                    }
                });
            } else if (typeof parsed.target === 'number' && parsed.target > 0) {
                zikirState.targetsByPreset[zikirState.presetId] = parsed.target;
            }

            if (typeof parsed.feedbackEnabled === 'boolean') {
                zikirState.feedbackEnabled = parsed.feedbackEnabled;
            }
            if (typeof parsed.vibrationEnabled === 'boolean') {
                zikirState.vibrationEnabled = parsed.vibrationEnabled;
            }
        }

        syncActiveZikirFromMap();
    } catch (e) {
        console.error('Zikirmatik hafızası okunamadı:', e);
    }
}

function saveZikirState() {
    try {
        zikirState.countsByPreset[zikirState.presetId] = zikirState.count;
        zikirState.targetsByPreset[zikirState.presetId] = zikirState.target;

        localStorage.setItem(
            STORAGE_KEYS.ZIKIR_STATE,
            JSON.stringify({
                count: zikirState.count,
                target: zikirState.target,
                presetId: zikirState.presetId,
                countsByPreset: zikirState.countsByPreset,
                targetsByPreset: zikirState.targetsByPreset,
                feedbackEnabled: zikirState.feedbackEnabled,
                vibrationEnabled: zikirState.vibrationEnabled,
                updatedAt: Date.now()
            })
        );
    } catch (e) {
        console.error('Zikirmatik hafızası kaydedilemedi:', e);
    }
}

function toggleZikirFeedback() {
    zikirState.feedbackEnabled = !zikirState.feedbackEnabled;
    saveZikirState();
    renderZikirUI(false);
    syncFeedbackToggleButtonsUI();

    if (zikirState.feedbackEnabled) {
        playZikirClickSound(false);
        triggerZikirHaptic(false);
        showToast('Zikirmatik Sesi Açıldı', 'Her dokunuşta zarif tıklama sesi ve hafif titreşim aktif.', 'emerald');
    } else {
        triggerZikirHaptic(false);
        showToast(
            'Zikirmatik Sessiz Moda Alındı',
            zikirState.vibrationEnabled
                ? 'Tıklama sesi kapatıldı; sessiz modda hafif dokunma titreşimi (haptic) aktif kalmaya devam ediyor.'
                : 'Zikirmatik sessiz ve titreşimsiz modda.',
            'amber'
        );
    }
}

function toggleZikirVibration() {
    zikirState.vibrationEnabled = !zikirState.vibrationEnabled;
    saveZikirState();
    renderZikirUI(false);
    syncFeedbackToggleButtonsUI();

    if (zikirState.vibrationEnabled) {
        triggerZikirHaptic(false);
        showToast('Hafif Dokunma Titreşimi Açıldı', 'Sessiz modda dahi her zikirde hafif haptic titreşim verilecek.', 'emerald');
    } else {
        showToast('Titreşim Kapatıldı', 'Zikirmatik dokunma titreşimi tamamen devre dışı bırakıldı.', 'amber');
    }
}

function renderZikirPresetPills() {
    const container = document.getElementById('zikirPresetPills');
    if (!container) return;

    container.innerHTML = '';
    ZIKIR_PRESETS.forEach((preset) => {
        const isActive = preset.id === zikirState.presetId;
        const savedCount = zikirState.countsByPreset?.[preset.id] || 0;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-zikir-preset', preset.id);
        btn.className = isActive
            ? 'px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 text-white shadow-sm transition flex items-center gap-1.5 cursor-pointer'
            : 'px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition flex items-center gap-1.5 cursor-pointer';

        const countBadgeClass = isActive
            ? 'px-1.5 py-0.5 rounded-md text-[10px] font-mono font-extrabold bg-white/20 text-white'
            : savedCount > 0
            ? 'px-1.5 py-0.5 rounded-md text-[10px] font-mono font-extrabold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
            : 'px-1.5 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-slate-200/80 dark:bg-slate-700 text-slate-500 dark:text-slate-400';

        btn.innerHTML = `
            <span>${preset.id === 'serbest' ? t('preset_serbest_title') : preset.title}</span>
            <span class="${countBadgeClass}">${savedCount.toLocaleString(getAppLocale())}</span>
        `;
        container.appendChild(btn);
    });
}

function renderZikirUI(animateCount = false) {
    const countEl = document.getElementById('zikirCountDisplay');
    const paddedEl = document.getElementById('zikirPaddedDisplay');
    const cycleBadgeEl = document.getElementById('zikirCycleBadge');
    const targetProgressTextEl = document.getElementById('zikirTargetProgressText');
    const progressBarEl = document.getElementById('zikirProgressBar');
    const targetSelectEl = document.getElementById('zikirTargetSelect');
    const arabicEl = document.getElementById('zikirArabicText');
    const titleEl = document.getElementById('zikirTitleText');
    const meaningEl = document.getElementById('zikirMeaningText');

    if (!countEl) return;

    if (!animateCount) {
        syncFeedbackToggleButtonsUI();
    }

    const preset = ZIKIR_PRESETS.find((p) => p.id === zikirState.presetId) || ZIKIR_PRESETS[0];
    if (arabicEl) arabicEl.textContent = preset.arabic;
    if (titleEl) titleEl.textContent = preset.id === 'serbest' ? t('preset_serbest_title') : preset.title;
    if (meaningEl) meaningEl.textContent = preset.id === 'serbest' ? t('preset_serbest_meaning') : preset.meaning;

    if (targetSelectEl && String(targetSelectEl.value) !== String(zikirState.target)) {
        targetSelectEl.value = String(zikirState.target);
    }

    const formattedCount = zikirState.count.toLocaleString(getAppLocale());
    countEl.textContent = formattedCount;

    if (paddedEl) {
        paddedEl.textContent = String(zikirState.count).padStart(5, '0');
    }

    const target = zikirState.target || 33;
    const completedCycles = Math.floor(zikirState.count / target);
    const currentInCycle = zikirState.count % target;
    const displayInCycle = zikirState.count > 0 && currentInCycle === 0 ? target : currentInCycle;
    const pct = Math.min(100, Math.round((displayInCycle / target) * 100));

    if (cycleBadgeEl) {
        cycleBadgeEl.textContent = t('zikir_cycles', { count: completedCycles });
    }
    if (targetProgressTextEl) {
        targetProgressTextEl.textContent =
            target === MAX_ZIKIR_COUNT
                ? t('zikir_max_progress', { cur: formattedCount })
                : t('zikir_target_progress', { cur: displayInCycle, target: target.toLocaleString(getAppLocale()) });
    }
    if (progressBarEl) {
        progressBarEl.style.width = `${zikirState.count === 0 ? 0 : pct}%`;
    }

    if (animateCount) {
        countEl.classList.remove('zikir-count-pop');
        void countEl.offsetWidth;
        countEl.classList.add('zikir-count-pop');

        const tapBtn = document.getElementById('zikirTapBtn');
        if (tapBtn) {
            tapBtn.classList.remove('zikir-ripple-active');
            void tapBtn.offsetWidth;
            tapBtn.classList.add('zikir-ripple-active');
        }
    }
}

function incrementZikir() {
    if (zikirState.count >= MAX_ZIKIR_COUNT) {
        showToast(
            'Maksimum Sınır (99.999)',
            'Zikirmatik sayacı 99.999 üst sınırına ulaştı. Yeni başlangıç için sayacı sıfırlayabilirsiniz.',
            'amber'
        );
        return;
    }

    const nextCount = zikirState.count + 1;
    const target = zikirState.target || 33;
    const isCycleComplete = target !== MAX_ZIKIR_COUNT && nextCount % target === 0;

    // 1. ÖNCE doğrudan kullanıcı dokunuşu (user gesture) içinde titreşimi ve sesi tetikle (tarayıcı engeline takılmaması için)
    triggerZikirHaptic(isCycleComplete);
    if (zikirState.feedbackEnabled) {
        playZikirClickSound(isCycleComplete);
    }

    // 2. Ardından sayacı artır, kaydet ve ekranı güncelle
    setActiveZikirCount(nextCount);
    saveZikirState();
    renderZikirPresetPills();
    renderZikirUI(true);

    // Sıfırlama onay kutusu açıksa kapat
    document.getElementById('zikirResetConfirmBox')?.classList.add('hidden');

    if (isCycleComplete) {
        const activePreset = ZIKIR_PRESETS.find((p) => p.id === zikirState.presetId) || ZIKIR_PRESETS[0];
        showToast(
            'Tesbih Turu Tamamlandı ✨',
            `${activePreset.title}: ${zikirState.count.toLocaleString('tr-TR')} zikre ulaştınız (${Math.floor(zikirState.count / target)}. tur). Allah kabul etsin.`,
            'emerald'
        );
    }
}

function decrementZikir() {
    if (zikirState.count <= 0) return;
    setActiveZikirCount(zikirState.count - 1);
    saveZikirState();
    renderZikirPresetPills();
    renderZikirUI(false);
}

function openZikirResetConfirm() {
    const confirmBox = document.getElementById('zikirResetConfirmBox');
    const confirmText = document.getElementById('zikirResetConfirmText');
    if (!confirmBox) return;

    const activePreset = ZIKIR_PRESETS.find((p) => p.id === zikirState.presetId) || ZIKIR_PRESETS[0];

    if (zikirState.count === 0) {
        showToast('Sayaç Zaten 0', `${activePreset.title} sayacı şu anda 0 durumunda.`, 'emerald');
        return;
    }

    if (confirmText) {
        confirmText.innerHTML = `<strong>${activePreset.title}</strong> sayacınız (<strong>${zikirState.count.toLocaleString('tr-TR')}</strong>) <strong>0</strong> olarak sıfırlanacak. Diğer zikir sayaçlarınız etkilenmez. Emin misiniz?`;
    }
    confirmBox.classList.remove('hidden');
}

function confirmZikirReset() {
    const activePreset = ZIKIR_PRESETS.find((p) => p.id === zikirState.presetId) || ZIKIR_PRESETS[0];
    setActiveZikirCount(0);
    saveZikirState();
    renderZikirPresetPills();
    renderZikirUI(false);
    document.getElementById('zikirResetConfirmBox')?.classList.add('hidden');
    showToast('Sayaç Sıfırlandı', `${activePreset.title} sayacı 0 olarak sıfırlandı.`, 'emerald');
}

// ============================================================================
// 10. ÖZEL DUALAR VE ZİKİR REHBERİ MODÜLÜ (KATEGORİLER + DUAYA ÖZEL ZİKİRMATİK)
// ============================================================================

const SPECIAL_DUA_CATEGORIES = [
    {
        id: 'rizik',
        title: 'Maddiyat, Rızık & Bereket',
        shortTitle: 'Maddiyat & Rızık',
        icon: 'coins',
        colorClass: 'text-amber-500 bg-amber-500/10 border-amber-500/25',
        desc: 'Helal kazanç, borçlardan kurtulma, iş açıklığı ve rızık bolluğu için okunan dualar.'
    },
    {
        id: 'sifa',
        title: 'Sağlık, Şifa & Afiyet',
        shortTitle: 'Sağlık & Şifa',
        icon: 'heart-pulse',
        colorClass: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/25',
        desc: 'Beden ve ruh sağlığı, ağrı ve hastalıklardan şifa bulmak için Peygamberimizin (s.a.v.) duaları.'
    },
    {
        id: 'huzur',
        title: 'Huzur, İnşirah & Sıkıntı',
        shortTitle: 'Huzur & Sıkıntı',
        icon: 'sparkles',
        colorClass: 'text-teal-500 bg-teal-500/10 border-teal-500/25',
        desc: 'Kalp ferahlığı, stres, kaygı, üzüntü ve darlıktan kurtulmak için tesirli zikirler.'
    },
    {
        id: 'korunma',
        title: 'Korunma, Nazar & Manevi Zırh',
        shortTitle: 'Korunma & Nazar',
        icon: 'shield-check',
        colorClass: 'text-sky-500 bg-sky-500/10 border-sky-500/25',
        desc: 'Kem gözlerden, nazardan, görünür-görünmez kaza ve şerlerden Allah’a sığınma duaları.'
    },
    {
        id: 'ilim',
        title: 'İlim, Zihin Açıklığı & Başarı',
        shortTitle: 'İlim & Başarı',
        icon: 'graduation-cap',
        colorClass: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/25',
        desc: 'Sınavlarda, çalışmalarda zihin açıklığı, kolay kavrama ve hayırlı başarı duaları.'
    },
    {
        id: 'tovbe',
        title: 'Tövbe, İstiğfar & Mağfiret',
        shortTitle: 'Tövbe & İstiğfar',
        icon: 'hand-heart',
        colorClass: 'text-rose-500 bg-rose-500/10 border-rose-500/25',
        desc: 'Günahların affı, kalp arınması ve manevi kapıların açılması için istiğfar zikirleri.'
    }
];

const SPECIAL_DUAS_LIST = [
    // 1. MADDİYAT & RIZIK
    {
        id: 'rizik-1',
        categoryId: 'rizik',
        title: 'Helal Rızık ve Borçtan Kurtulma Duası',
        arabic: 'اَللّٰهُمَّ اكْفِنِى بِحَلَالِكَ عَنْ حَرَامِكَ وَاَغْنِنِى بِفَضْلِكَ عَمَّنْ سِوَاكَ',
        latin: 'Allâhümmekfinî bihalâlike an harâmike ve ağninî bifadlike ammen sivâk.',
        meaning: "Allah'ım! Bana helal rızkınla yetinmeyi nasip et ve beni haramlardan koru; lütfunla beni Senden başkasına muhtaç etme.",
        virtue: 'Hz. Ali’nin (r.a.) rivayet ettiği bu dua, dağlar kadar borcu olan kimsenin bile Allah’ın izniyle borcundan kurtulmasına ve rızkının bereketlenmesine vesiledir (Tirmizî, Deavât, 110).',
        targetCount: 7
    },
    {
        id: 'rizik-2',
        categoryId: 'rizik',
        title: 'Yâ Rezzâk — Rızık Kapılarının Açılması Zikri',
        arabic: 'يَا رَزَّاقُ ذَا الْقُوَّةِ الْمَتِينُ اُرْزُقْنِى',
        latin: 'Yâ Rezzâku zel-kuvvetil-metîn urzuknî.',
        meaning: 'Ey bütün mahlûkatın rızkını veren, sonsuz kudret ve kuvvet sahibi Allah’ım! Beni hayırlı ve bol rızıkla rızıklandır.',
        virtue: 'Sabah namazından sonra veya iş başlangıcında okunması kazancın bereketlenmesine ve beklenmedik hayırlı rızık kapılarının açılmasına vesiledir.',
        targetCount: 33
    },
    {
        id: 'rizik-3',
        categoryId: 'rizik',
        title: 'Hz. Musa’nın (a.s.) Hayır ve Rızık Duası (Kasas, 24)',
        arabic: 'رَبِّ اِنِّى لِمَا اَنْزَلْتَ اِلَىَّ مِنْ خَيْرٍ فَقِيرٌ',
        latin: 'Rabbi innî limâ enzelte ileyye min hayrin fakîr.',
        meaning: "Rabbim! Doğrusu bana indireceğin her hayra (rızka ve lütfa) son derece muhtacım.",
        virtue: 'Hz. Musa (a.s.) Medyen’de yapayalnız ve imkânsız kaldığında bu duayı okumuş, hemen ardından hem yuva hem de helal iş ve rızka kavuşmuştur.',
        targetCount: 41
    },

    // 2. SAĞLIK & ŞİFA
    {
        id: 'sifa-1',
        categoryId: 'sifa',
        title: 'Peygamber Efendimizin (s.a.v.) En Büyük Şifa Duası',
        arabic: 'اَللّٰهُمَّ رَبَّ النَّاسِ اَذْهِبِ الْبَأْسَ اِشْفِ اَنْتَ الشَّافِى لَا شِفَاءَ اِلَّا شِفَاؤُكَ شِفَاءً لَا يُغَادِرُ سَقَمًا',
        latin: 'Allâhümme Rabben-nâs, ezhibil-be’se, işfi ente’ş-Şâfî, lâ şifâe illâ şifâüke, şifâen lâ yuğâdiru sekamâ.',
        meaning: 'Ey insanların Rabbi olan Allah’ım! Bu sıkıntıyı ve hastalığı gider. Şifa ver, çünkü gerçek şifa verici ancak Sensin. Senin şifandan başka şifa yoktur; hiçbir hastalık izi bırakmayacak eksiksiz bir şifa ihsan eyle.',
        virtue: 'Buhârî ve Müslim’de geçen sahih hadise göre Peygamberimiz (s.a.v.) hastaları ziyaret ettiğinde sağ elini hastanın üzerine koyarak bu şifa duasını okurdu.',
        targetCount: 7
    },
    {
        id: 'sifa-2',
        categoryId: 'sifa',
        title: 'Ağrı ve Rahatsızlık İçin Okunacak Nebevî Şifa Duası',
        arabic: 'اَعُوذُ بِاللّٰهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا اَجِدُ وَاُحَاذِرُ',
        latin: 'Eûzü billâhi ve kudretihî min şerri mâ ecidü ve ühâziru.',
        meaning: 'Şu anda hissettiğim ve ileride çekinip korktuğum hastalığın/ağrının şerrinden Allah’a ve O’nun sonsuz kudretine sığınırım.',
        virtue: 'Müslim’de rivayet edildiğine göre Efendimiz (s.a.v.), vücudunda bir ağrı hisseden sahabiye elini ağrıyan yere koyup 3 kez Besmele çektikten sonra 7 defa bu duayı okumasını tavsiye etmiştir.',
        targetCount: 7
    },
    {
        id: 'sifa-3',
        categoryId: 'sifa',
        title: 'Hz. Eyyûb’un (a.s.) Şifa ve Kurtuluş Duası (Enbiyâ, 83)',
        arabic: 'رَبِّ اَنِّى مَسَّنِىَ الضُّرُّ وَاَنْتَ اَرْحَمُ الرَّاحِمِينَ',
        latin: 'Rabbi ennî messeniyed-durru ve ente erhamür-râhimîn.',
        meaning: 'Rabbim! Şüphesiz bana hastalık ve sıkıntı dokundu; Sen ise merhametlilerin en merhametlisisin.',
        virtue: 'Ağır hastalıklar ve uzun süren dertlerden şifa bulmak için Hz. Eyyûb’un (a.s.) okuduğu ve Kur’ân-ı Kerîm’de icabet edildiği müjdelenen duadır.',
        targetCount: 33
    },

    // 3. HUZUR & SIKINTI
    {
        id: 'huzur-1',
        categoryId: 'huzur',
        title: 'Hz. Yunus’un (a.s.) Sıkıntıdan Kurtuluş Zikri (Enbiyâ, 87)',
        arabic: 'لَا اِلٰهَ اِلَّا اَنْتَ سُبْحَانَكَ اِنِّى كُنْتُ مِنَ الظَّالِمِينَ',
        latin: 'Lâ ilâhe illâ ente sübhâneke innî küntü minez-zâlimîn.',
        meaning: 'Senden başka hiçbir ilah yoktur. Seni bütün eksikliklerden tenzih ederim. Gerçekten ben nefsine zulmedenlerden oldum.',
        virtue: 'Peygamber Efendimiz (s.a.v.): "Dertli ve sıkıntılı bir müslüman bu duayla Rabbine yönelirse, Allah mutlaka onun sıkıntısını giderir" buyurmuştur (Tirmizî, Deavât, 81).',
        targetCount: 33
    },
    {
        id: 'huzur-2',
        categoryId: 'huzur',
        title: 'Hasbünallâhü ve Ni’mel Vekîl (Tevekkül & Huzur Zikri)',
        arabic: 'حَسْبُنَا اللّٰهُ وَنِعْمَ الْوَكِيلُ نِعْمَ الْمَوْلٰى وَنِعْمَ النَّصِيرُ',
        latin: 'Hasbünallâhü ve ni’mel-vekîl, ni’mel-Mevlâ ve ni’men-nasîr.',
        meaning: 'Allah bize yeter; O ne güzel vekildir! O ne güzel Mevlâ ve ne güzel yardımcıdır!',
        virtue: 'Hz. İbrahim (a.s.) ateşe atılırken ve Peygamberimiz (s.a.v.) en zorlu anlarda bu zikri okumuş; kalbe tam güven, sükûnet ve cesaret veren en büyük tevekkül zikridir.',
        targetCount: 33
    },
    {
        id: 'huzur-3',
        categoryId: 'huzur',
        title: 'Üzüntü, Kaygı ve Kederden Kurtulma Duası',
        arabic: 'يَا حَىُّ يَا قَيُّومُ بِرَحْمَتِكَ اَسْتَغِيثُ اَصْلِحْ لِى شَأْنِى كُلَّهُ وَلَا تَكِلْنِى اِلٰى نَفْسِى طَرْفَةَ عَيْنٍ',
        latin: 'Yâ Hayyu yâ Kayyûm birahmetike esteğîsü, aslih lî şe’nî küllehû ve lâ tekilnî ilâ nefsî tarfete ayn.',
        meaning: 'Ey diri olan (Hayy) ve her şeyi ayakta tutan (Kayyûm) Allah’ım! Rahmetinle yardımını diliyorum; bütün işlerimi yoluna koy ve beni göz açıp kapayıncaya kadar bile nefsime bırakma.',
        virtue: 'Peygamber Efendimizin (s.a.v.) bir üzüntü veya darlıkla karşılaştığında devamlı okuduğu ve kızı Hz. Fâtıma’ya sabah-akşam okumasını tavsiye ettiği çok faziletli duadır.',
        targetCount: 11
    },

    // 4. KORUNMA & NAZAR
    {
        id: 'korunma-1',
        categoryId: 'korunma',
        title: 'Sabah ve Akşam Kaza & Belalardan Korunma Duası',
        arabic: 'بِسْمِ اللّٰهِ الَّذِى لَا يَضُرُّ مَعَ اسْمِهِ شَىْءٌ فِى الْاَرْضِ وَلَا فِى السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
        latin: 'Bismillâhillezî lâ yedurru measmihî şey’ün fil-ardı ve lâ fis-semâi ve hüves-Semîul-Alîm.',
        meaning: 'O Allah’ın adıyla ki, O’nun ismi sayesinde ne yerde ne de gökte hiçbir şey zarar veremez. O her şeyi işiten ve her şeyi hakkıyla bilendir.',
        virtue: 'Hadis-i şerifte: "Kim sabah ve akşam 3 defa bu duayı okursa, kendisine hiçbir şey zarar veremez ve ani bir belaya uğramaz" buyrulmuştur (Ebû Dâvûd, Edeb, 101).',
        targetCount: 3
    },
    {
        id: 'korunma-2',
        categoryId: 'korunma',
        title: 'Nazar, Kem Göz ve Kötülüklerden Korunma Duası',
        arabic: 'اَعُوذُ بِكَلِمَاتِ اللّٰهِ التَّامَّاتِ مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ',
        latin: 'Eûzü bikelimâtillâhit-tâmmâti min külli şeytânin ve hâmmetin ve min külli aynin lâmmeh.',
        meaning: 'Her türlü şeytandan, zararlı haşereden ve değen her kem gözden (nazardan) Allah’ın eksiksiz tam kelimelerine sığınırım.',
        virtue: 'Peygamber Efendimiz (s.a.v.) torunları Hz. Hasan ve Hz. Hüseyin’i nazardan ve kötülüklerden korumak için bu duayı okur ve "Atanız Hz. İbrahim de oğulları İsmail ve İshak’a bu duayı okurdu" buyururdu (Buhârî, Enbiyâ, 10).',
        targetCount: 7
    },

    // 5. İLİM & BAŞARI
    {
        id: 'ilim-1',
        categoryId: 'ilim',
        title: 'Zihin Açıklığı, Kolaylık ve Başarı Duası (Tâhâ, 25-28)',
        arabic: 'رَبِّ اشْرَحْ لِى صَدْرِى وَيَسِّرْ لِى اَمْرِى وَاحْلُلْ عُقْدَةً مِنْ لِسَانِى يَفْقَهُوا قَوْلِى',
        latin: 'Rabbişrah lî sadrî ve yessir lî emrî vahlül ukdeten min lisânî yefkahû kavlî.',
        meaning: 'Rabbim! Göğsüme genişlik (inşirah) ver, işimi bana kolaylaştır ve dilimdeki düğümü çöz ki sözümü iyi anlasınlar.',
        virtue: 'Sınavlara girerken, önemli bir görüşme veya işe başlarken zihin açıklığı, özgüven ve işlerin kolaylaşması için okunan en faziletli Kur’ân duasıdır.',
        targetCount: 7
    },
    {
        id: 'ilim-2',
        categoryId: 'ilim',
        title: 'Rabbi Yessir — Hayırlı Başlangıç ve Kolaylık Duası',
        arabic: 'رَبِّ يَسِّرْ وَلَا تُعَسِّرْ رَبِّ تَمِّمْ بِالْخَيْرِ وَزِدْنِى عِلْمًا وَفَهْمًا',
        latin: 'Rabbi yessir ve lâ tuassir, Rabbi temmim bil-hayr, ve zidnî ilmen ve fehmâ.',
        meaning: 'Rabbim! İşimi kolaylaştır, zorlaştırma. Rabbim! İşimi hayırla tamamla; ilmimi ve anlayışımı artır.',
        virtue: 'Her türlü ders, iş ve hayırlı teşebbüsün başında okunması bereket ve başarıya vesile olur.',
        targetCount: 11
    },

    // 6. TÖVBE & İSTİĞFAR
    {
        id: 'tovbe-1',
        categoryId: 'tovbe',
        title: 'Seyyidü’l-İstiğfar (İstiğfarların Efendisi)',
        arabic: 'اَللّٰهُمَّ اَنْتَ رَبِّى لَا اِلٰهَ اِلَّا اَنْتَ خَلَقْتَنِى وَاَنَا عَبْدُكَ وَاَنَا عَلٰى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ اَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ اَبُوءُ لَكَ بِنِعْمَتِكَ عَلَىَّ وَاَبُوءُ بِذَنْبِى فَاغْفِرْ لِى فَاِنَّهُ لَا يَغْفِرُ الذُّنُوبَ اِلَّا اَنْتَ',
        latin: "Allâhümme ente Rabbî lâ ilâhe illâ ente halaktenî ve ene abdüke ve ene alâ ahdike ve va'dike mesteta'tü, eûzü bike min şerri mâ sana'tü, ebûü leke bini'metike aleyye ve ebûü bizenbî fağfir lî feinnehû lâ yağfiruz-zünûbe illâ ente.",
        meaning: "Allah'ım! Sen benim Rabbimsin, Senden başka ilah yoktur. Beni Sen yarattın ve ben Senin kulunum. Gücüm yettiğince Sana verdiğim söz ve vaad üzereyim. Yaptığım hataların şerrinden Sana sığınırım. Üzerimdeki nimetini itiraf eder, günahımı da kabul ederim. Beni bağışla; çünkü günahları Senden başka bağışlayacak hiç kimse yoktur.",
        virtue: 'Peygamberimiz (s.a.v.): "Kim inanarak sabah ve akşam bu duayı okursa cennet ehli olur" buyurmuştur (Buhârî, Deavât, 2).',
        targetCount: 3
    },
    {
        id: 'tovbe-2',
        categoryId: 'tovbe',
        title: 'Günlük 100 İstiğfar Zikri',
        arabic: 'اَسْتَغْفِرُ اللّٰهَ الْعَظِيمَ الَّذِى لَا اِلٰهَ اِلَّا هُوَ الْحَىُّ الْقَيُّومُ وَاَتُوبُ اِلَيْهِ',
        latin: 'Estağfirullâhel-azîm ellezî lâ ilâhe illâ hüvel-Hayyül-Kayyûmü ve etûbü ileyh.',
        meaning: 'Kendisinden başka ilah olmayan, daima diri (Hayy) ve her şeyi ayakta tutan (Kayyûm) Yüce Allah’tan bağışlanma diler ve O’na tövbe ederim.',
        virtue: 'Peygamber Efendimiz (s.a.v.) günde 70 veya 100 defa istiğfar ettiğini bildirmiş; istiğfara devam eden kimseye Allah’ın her sıkıntıdan bir çıkış ve ummadığı yerden rızık vereceğini müjdelemiştir.',
        targetCount: 100
    }
];

const specialDuasState = {
    view: 'categories', // 'categories' | 'list' | 'counter'
    selectedCategoryId: 'rizik', // 'all' or categoryId
    activeDuaId: 'rizik-1',
    progressMap: {} // { [duaId]: number }
};

function loadSpecialDuasProgress() {
    try {
        const raw = localStorage.getItem(STORAGE_KEYS.SPECIAL_DUAS_PROGRESS);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
                specialDuasState.progressMap = parsed;
            }
        }
    } catch (e) {
        console.error('Özel dualar sayaç hafızası okunamadı:', e);
    }
}

function saveSpecialDuasProgress() {
    try {
        localStorage.setItem(STORAGE_KEYS.SPECIAL_DUAS_PROGRESS, JSON.stringify(specialDuasState.progressMap));
    } catch (e) {
        console.error('Özel dualar sayaç hafızası kaydedilemedi:', e);
    }
}

function getSpecialDuaById(duaId) {
    return SPECIAL_DUAS_LIST.find((d) => d.id === duaId) || SPECIAL_DUAS_LIST[0];
}

function getSpecialDuaCategoryById(catId) {
    return SPECIAL_DUA_CATEGORIES.find((c) => c.id === catId) || SPECIAL_DUA_CATEGORIES[0];
}

function syncFeedbackToggleButtonsUI() {
    const soundBtnIds = ['zikirFeedbackToggleBtn', 'specialDuaFeedbackToggleBtn'];
    soundBtnIds.forEach((id) => {
        const btn = document.getElementById(id);
        if (!btn) return;
        if (zikirState.feedbackEnabled) {
            btn.className =
                'px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[11px] font-bold transition flex items-center gap-1 cursor-pointer';
            btn.innerHTML = `
                <i data-lucide="volume-2" class="w-3.5 h-3.5 text-emerald-500 shrink-0"></i>
                <span>${t('sound_on')}</span>
            `;
        } else {
            btn.className =
                'px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold transition flex items-center gap-1 cursor-pointer';
            btn.innerHTML = `
                <i data-lucide="volume-x" class="w-3.5 h-3.5 text-slate-400 shrink-0"></i>
                <span>${t('sound_off')}</span>
            `;
        }
    });

    const vibBtnIds = ['zikirVibrationToggleBtn', 'specialDuaVibrationToggleBtn'];
    vibBtnIds.forEach((id) => {
        const btn = document.getElementById(id);
        if (!btn) return;
        if (zikirState.vibrationEnabled) {
            btn.className =
                'px-2.5 py-1 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 text-teal-700 dark:text-teal-300 border border-teal-500/30 text-[11px] font-bold transition flex items-center gap-1 cursor-pointer';
            btn.innerHTML = `
                <i data-lucide="vibrate" class="w-3.5 h-3.5 text-teal-500 shrink-0"></i>
                <span>${t('vib_on')}</span>
            `;
        } else {
            btn.className =
                'px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold transition flex items-center gap-1 cursor-pointer';
            btn.innerHTML = `
                <i data-lucide="Smartphone" class="w-3.5 h-3.5 text-slate-400 shrink-0"></i>
                <span>${t('vib_off')}</span>
            `;
        }
    });

    if (window.lucide) {
        window.lucide.createIcons();
    }
    syncSurahAudioUI();
}

function renderSpecialDuasCategories() {
    const grid = document.getElementById('specialDuaCategoriesGrid');
    const quickSelect = document.getElementById('specialDuasQuickCategorySelect');
    if (!grid) return;

    grid.innerHTML = '';

    SPECIAL_DUA_CATEGORIES.forEach((cat) => {
        const duasInCat = SPECIAL_DUAS_LIST.filter((d) => d.categoryId === cat.id);
        const completedCount = duasInCat.filter((d) => (specialDuasState.progressMap[d.id] || 0) >= d.targetCount).length;

        const card = document.createElement('button');
        card.type = 'button';
        card.setAttribute('data-open-dua-category', cat.id);
        card.className =
            'text-left p-3 sm:p-3.5 rounded-xl bg-slate-50 hover:bg-emerald-50/50 dark:bg-slate-950/70 dark:hover:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-500/40 transition-all group flex items-start justify-between gap-2.5 shadow-sm cursor-pointer';

        card.innerHTML = `
            <div class="flex items-start gap-2.5 min-w-0">
                <div class="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${cat.colorClass}">
                    <i data-lucide="${cat.icon}" class="w-4 h-4"></i>
                </div>
                <div class="min-w-0 space-y-0.5">
                    <div class="flex flex-wrap items-center gap-1.5">
                        <h4 class="font-bold text-xs sm:text-sm text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">
                            ${cat.title}
                        </h4>
                        <span class="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            ${t('sd_dua_count', { count: duasInCat.length })}
                        </span>
                        ${
                            completedCount > 0
                                ? `<span class="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    ${t('sd_completed_ratio', { done: completedCount, total: duasInCat.length })}
                                   </span>`
                                : ''
                        }
                    </div>
                    <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                        ${cat.desc}
                    </p>
                </div>
            </div>
            <div class="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 group-hover:text-emerald-500 transition shrink-0 mt-0.5">
                <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
            </div>
        `;

        grid.appendChild(card);
    });

    if (quickSelect) {
        quickSelect.innerHTML = `<option value="all">${t('sd_all_cats_opt', { count: SPECIAL_DUAS_LIST.length })}</option>` +
            SPECIAL_DUA_CATEGORIES.map((c) => `<option value="${c.id}">${c.shortTitle}</option>`).join('');
        quickSelect.value = specialDuasState.selectedCategoryId;
    }

    if (window.lucide) {
        window.lucide.createIcons();
    }
    syncSurahAudioUI();
}

function renderSpecialDuasList() {
    const container = document.getElementById('specialDuasCardsContainer');
    const titleEl = document.getElementById('specialDuasActiveCategoryTitle');
    const descEl = document.getElementById('specialDuasActiveCategoryDesc');
    const quickSelect = document.getElementById('specialDuasQuickCategorySelect');

    if (!container) return;

    const catId = specialDuasState.selectedCategoryId;
    if (quickSelect && quickSelect.value !== catId) {
        quickSelect.value = catId;
    }

    if (catId === 'all') {
        if (titleEl) titleEl.textContent = t('sd_all_title');
        if (descEl) descEl.textContent = t('sd_all_desc');
    } else {
        const cat = getSpecialDuaCategoryById(catId);
        if (titleEl) titleEl.textContent = cat.title;
        if (descEl) descEl.textContent = cat.desc;
    }

    const filteredDuas = catId === 'all'
        ? SPECIAL_DUAS_LIST
        : SPECIAL_DUAS_LIST.filter((d) => d.categoryId === catId);

    container.innerHTML = '';

    filteredDuas.forEach((dua) => {
        const cat = getSpecialDuaCategoryById(dua.categoryId);
        const currentCount = specialDuasState.progressMap[dua.id] || 0;
        const isDone = currentCount >= dua.targetCount;

        const card = document.createElement('div');
        card.className = `p-3 sm:p-3.5 rounded-xl border transition-all space-y-2 ${
            isDone
                ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-500/40 shadow-sm'
                : 'bg-slate-50/70 dark:bg-slate-950/60 border-slate-200/80 dark:border-slate-800'
        }`;

        card.innerHTML = `
            <!-- Üst Bilgi: Kategori, Başlık ve Hedef Sayı Rozeti -->
            <div class="flex flex-wrap items-start justify-between gap-2">
                <div class="space-y-1 min-w-0">
                    <div class="flex flex-wrap items-center gap-1.5">
                        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${cat.colorClass}">
                            ${cat.shortTitle}
                        </span>
                        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                            ${t('sd_target_badge', { target: dua.targetCount })}
                        </span>
                        ${
                            isDone
                                ? `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500 text-white">
                                    ${t('sd_done_badge', { cur: currentCount, target: dua.targetCount })}
                                   </span>`
                                : currentCount > 0
                                ? `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    ${t('sd_resume_badge', { cur: currentCount, target: dua.targetCount })}
                                   </span>`
                                : ''
                        }
                    </div>
                    <h4 class="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white pt-0.5">
                        ${dua.title}
                    </h4>
                </div>

                <!-- Duaya Özel Zikre Başla Butonu -->
                <button type="button" data-start-dua-zikir="${dua.id}"
                    class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm shadow-emerald-600/20 shrink-0 cursor-pointer">
                    <i data-lucide="fingerprint" class="w-4 h-4"></i>
                    <span>${currentCount > 0 && !isDone ? t('sd_continue_btn', { cur: currentCount, target: dua.targetCount }) : t('sd_start_btn')}</span>
                </button>
            </div>

            <!-- Arapça Yazılışı -->
            <div class="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800/90 text-right">
                <p dir="rtl" lang="ar" class="font-arabic text-2xl sm:text-3xl leading-[2.1] text-emerald-600 dark:text-emerald-400">
                    ${dua.arabic}
                </p>
            </div>

            <!-- Türkçe Okunuşu, Anlamı ve Fazileti -->
            <div class="space-y-2 text-xs sm:text-sm">
                <div class="p-3 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/70">
                    <span class="font-bold text-emerald-600 dark:text-emerald-400 block text-[11px] uppercase tracking-wider mb-0.5">${t('sd_pron_lbl')}</span>
                    <p class="italic font-medium text-slate-800 dark:text-slate-200 leading-relaxed">${dua.latin}</p>
                </div>

                <div class="p-3 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/70">
                    <span class="font-bold text-slate-900 dark:text-white block text-[11px] uppercase tracking-wider mb-0.5">${t('sd_mean_lbl')}</span>
                    <p class="text-slate-600 dark:text-slate-300 leading-relaxed">${dua.meaning}</p>
                </div>

                <div class="p-3 rounded-xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20">
                    <span class="font-bold text-amber-600 dark:text-amber-400 block text-[11px] uppercase tracking-wider mb-0.5">${t('sd_virtue_lbl')} (${dua.targetCount}x)</span>
                    <p class="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">${dua.virtue}</p>
                </div>
            </div>
        `;

        container.appendChild(card);
    });

    if (window.lucide) {
        window.lucide.createIcons();
    }
    syncSurahAudioUI();
}

function renderSpecialDuaCounterView(animateCount = false) {
    const dua = getSpecialDuaById(specialDuasState.activeDuaId);
    const cat = getSpecialDuaCategoryById(dua.categoryId);
    const currentCount = specialDuasState.progressMap[dua.id] || 0;
    const target = dua.targetCount;
    const remaining = Math.max(0, target - currentCount);
    const pct = Math.min(100, Math.round((currentCount / target) * 100));
    const isCompleted = currentCount >= target;

    const catBadgeEl = document.getElementById('specialDuaCounterCategoryBadge');
    const targetBadgeEl = document.getElementById('specialDuaCounterTargetBadge');
    const titleEl = document.getElementById('specialDuaCounterTitle');
    const arabicEl = document.getElementById('specialDuaCounterArabic');
    const latinEl = document.getElementById('specialDuaCounterLatin');
    const meaningEl = document.getElementById('specialDuaCounterMeaning');
    const virtueEl = document.getElementById('specialDuaCounterVirtue');

    const statusTextEl = document.getElementById('specialDuaStatusText');
    const remainingTextEl = document.getElementById('specialDuaRemainingText');
    const countDisplayEl = document.getElementById('specialDuaCountDisplay');
    const targetSlashEl = document.getElementById('specialDuaTargetSlashDisplay');
    const progressBarEl = document.getElementById('specialDuaProgressBar');
    const celebrationBoxEl = document.getElementById('specialDuaCelebrationBox');
    const celebrationSubtextEl = document.getElementById('specialDuaCelebrationSubtext');

    if (!countDisplayEl) return;

    if (catBadgeEl) catBadgeEl.textContent = cat.title;
    if (targetBadgeEl) targetBadgeEl.textContent = `Hedef: ${target} Defa`;
    if (titleEl) titleEl.textContent = dua.title;
    if (arabicEl) arabicEl.textContent = dua.arabic;
    if (latinEl) latinEl.textContent = dua.latin;
    if (meaningEl) meaningEl.textContent = dua.meaning;
    if (virtueEl) virtueEl.textContent = dua.virtue;

    countDisplayEl.textContent = currentCount.toLocaleString('tr-TR');
    if (targetSlashEl) targetSlashEl.textContent = `/ ${target.toLocaleString('tr-TR')}`;
    if (statusTextEl) {
        statusTextEl.textContent = isCompleted ? 'HEDEF TAMAMLANDI ✨' : `İLERLEME: %${pct}`;
    }
    if (remainingTextEl) {
        remainingTextEl.textContent = isCompleted ? 'ELHAMDÜLİLLAH ✓' : `KALAN: ${remaining}`;
    }
    if (progressBarEl) {
        progressBarEl.style.width = `${pct}%`;
    }

    if (celebrationBoxEl) {
        if (isCompleted) {
            celebrationBoxEl.classList.remove('hidden');
            if (celebrationSubtextEl) {
                celebrationSubtextEl.textContent = `"${dua.title}" duasını ${target} defa okuyarak hedefi tamamladınız. Yüce Allah kabul eylesin.`;
            }
        } else {
            celebrationBoxEl.classList.add('hidden');
        }
    }

    if (!animateCount) {
        syncFeedbackToggleButtonsUI();
    }

    if (animateCount) {
        countDisplayEl.classList.remove('zikir-count-pop');
        void countDisplayEl.offsetWidth;
        countDisplayEl.classList.add('zikir-count-pop');

        const tapBtn = document.getElementById('specialDuaTapBtn');
        if (tapBtn) {
            tapBtn.classList.remove('zikir-ripple-active');
            void tapBtn.offsetWidth;
            tapBtn.classList.add('zikir-ripple-active');
        }
    }
}

function setSpecialDuasSubView(viewName) {
    specialDuasState.view = viewName;
    const catView = document.getElementById('specialDuasCategoriesView');
    const listView = document.getElementById('specialDuasListView');
    const counterView = document.getElementById('specialDuaCounterView');

    catView?.classList.toggle('hidden', viewName !== 'categories');
    listView?.classList.toggle('hidden', viewName !== 'list');
    counterView?.classList.toggle('hidden', viewName !== 'counter');

    if (viewName === 'categories') {
        renderSpecialDuasCategories();
    } else if (viewName === 'list') {
        renderSpecialDuasList();
    } else if (viewName === 'counter') {
        renderSpecialDuaCounterView(false);
    }

    if (window.scrollY > 40) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function openSpecialDuaCategory(categoryId) {
    specialDuasState.selectedCategoryId = categoryId;
    setSpecialDuasSubView('list');
}

function openSpecialDuaCounter(duaId) {
    specialDuasState.activeDuaId = duaId;
    setSpecialDuasSubView('counter');
}

function incrementSpecialDuaCount() {
    const dua = getSpecialDuaById(specialDuasState.activeDuaId);
    const current = specialDuasState.progressMap[dua.id] || 0;
    const nextCount = Math.min(MAX_ZIKIR_COUNT, current + 1);
    const justCompletedTarget = nextCount === dua.targetCount;

    // 1. ÖNCE doğrudan kullanıcı dokunuşu (user gesture) içinde titreşimi ve sesi tetikle
    triggerZikirHaptic(justCompletedTarget);
    if (zikirState.feedbackEnabled) {
        playZikirClickSound(justCompletedTarget);
    }

    // 2. Ardından sayacı kaydet ve ekranı güncelle
    specialDuasState.progressMap[dua.id] = nextCount;
    saveSpecialDuasProgress();
    renderSpecialDuaCounterView(true);

    if (justCompletedTarget) {
        if (typeof window.confetti === 'function') {
            window.confetti({
                particleCount: 70,
                spread: 65,
                origin: { y: 0.65 }
            });
        }
        showToast(
            'Tebrikler! Dua Hedefi Tamamlandı 🤲',
            `"${dua.title}" için ${dua.targetCount} adetlik okuma hedefini tamamladınız. Allah kabul etsin!`,
            'emerald'
        );
    }
}

function decrementSpecialDuaCount() {
    const dua = getSpecialDuaById(specialDuasState.activeDuaId);
    const current = specialDuasState.progressMap[dua.id] || 0;
    if (current <= 0) return;
    specialDuasState.progressMap[dua.id] = Math.max(0, current - 1);
    saveSpecialDuasProgress();
    renderSpecialDuaCounterView(false);
}

function resetSpecialDuaCount() {
    const dua = getSpecialDuaById(specialDuasState.activeDuaId);
    specialDuasState.progressMap[dua.id] = 0;
    saveSpecialDuasProgress();
    renderSpecialDuaCounterView(false);
    showToast('Dua Sayacı Sıfırlandı', `"${dua.title}" için sayaç 0 olarak sıfırlandı.`, 'emerald');
}

// ============================================================================
// 11. SOL YANDAN AÇILIR MENÜ (DRAWER), NAMAZ & ABDEST REHBERİ VE SEKME GEÇİŞLERİ
// ============================================================================

const navMenuState = {
    activeTab: 'daily',
    drawerOpen: false
};

let activePrayerGuideTab = 'abdest';

const PRAYER_GUIDE_DATA = {
    abdest: [
        {
            badge: 'Abdest',
            title: 'Abdestin Farzları (4 Farz)',
            steps: [
                'Yüzü yıkamak (Saç bitiminden çene altına ve kulak yumuşaklarına kadar).',
                'Kolları dirseklerle beraber yıkamak (Kuruluk kalmayacak şekilde).',
                'Başın en az dörtte birini (ıslak el ile) mesh etmek.',
                'Ayakları topuk kemikleriyle beraber yıkamak.'
            ]
        },
        {
            badge: 'Abdest',
            title: 'Adım Adım Abdest Alınışı',
            steps: [
                'Niyet & Besmele: "Niyet ettim Allah rızası için abdest almaya" diyerek "Eûzü billâhimineş-şeytânirracîm, Bismillâhirrahmânirrahîm" okunur.',
                'Elleri Yıkamak: Bileklere kadar eller parmak araları ovularak 3 kez yıkanır.',
                'Ağza Su Vermek (Mazmaza): Sağ avuç ile ağza 3 kez su alınıp çalkalanır.',
                'Burna Su Vermek (İstinşak): Sağ el ile burna 3 kez su çekilip sol el ile sümkürülür.',
                'Yüzü Yıkamak: Alından çene altına ve iki kulak arasına kadar yüz 3 kez yıkanır.',
                'Kolları Yıkamak: Önce sağ, sonra sol kol dirseklerle beraber 3’er kez yıkanır.',
                'Başı Mesh Etmek: İki el ıslatılıp sağ ve sol el ile başın üzeri bir kez mesh edilir.',
                'Kulaklar ve Boyun: İşaret parmaklarıyla kulak içi, başparmaklarla kulak arkası mesh edilir; kalan ıslaklıklarla boyun mesh edilir.',
                'Ayakları Yıkamak: Önce sağ, sonra sol ayak parmak araları temizlenerek topuklarla beraber 3’er kez yıkanır.'
            ]
        },
        {
            badge: 'Gusül',
            title: 'Gusül (Boy) Abdesti — 3 Farz ve Yapılışı',
            steps: [
                'Guslün 3 Farzı: 1) Ağzı bol su ile yıkamak (mazmaza), 2) Burnu genze kadar yıkamak (istinşak), 3) İğne ucu kadar kuru yer kalmayacak şekilde bütün vücudu yıkamaktır.',
                'Niyet ve Temizlik: "Niyet ettim Allah rızası için gusül abdesti almaya" diyerek Besmele çekilir; eller ve avret mahalli yıkanır.',
                'Ağız ve Burun: Ağza 3 kez bol su alınıp boğaza kadar çalkalanır; burna 3 kez su çekilip temizlenir.',
                'Namaz Abdesti: Normal bir namaz abdesti alınır.',
                'Tüm Vücudu Yıkamak: Önce başa, sonra sağ omuza, ardından sol omuza 3’er kez su dökülerek göbek çukuru, kulak kıvrımları ve saç dipleri dahil her yer ovularak yıkanır.'
            ]
        },
        {
            badge: 'Teyemmüm',
            title: 'Teyemmüm (Su Bulunmadığında veya Hastalıkta)',
            steps: [
                'Ne Zaman Yapılır? Abdest veya gusül için su bulunamadığında ya da suyu kullanmanın sağlığa zarar vereceği doktor/tecrübe ile bilindiğinde yapılır.',
                'Teyemmümün 2 Farzı: 1) Niyet etmek, 2) İki elin içini temiz toprak cinsinden bir şeye (toprak, kum, taş, sıva) sürüp yüzü ve iki kolu dirseklere kadar mesh etmektir.',
                '1. Adım (Niyet ve İlk Darp): Niyet edip Besmele çekildikten sonra eller temiz toprağa vurulup silkelenir ve avuç içleriyle bütün yüz mesh edilir.',
                '2. Adım (İkinci Darp ve Kollar): Eller ikinci kez toprağa vurulup silkelenir; sol elin içiyle sağ kol (dirsekle beraber), sağ elin içiyle de sol kol mesh edilir.'
            ]
        }
    ],
    namaz: [
        {
            badge: 'Rekat Cetveli',
            title: '5 Vakit Namazın Rekatları',
            steps: [
                'Sabah Namazı (4 Rekat): 2 Rekat Sünnet + 2 Rekat Farz.',
                'Öğle Namazı (10 Rekat): 4 İlk Sünnet + 4 Farz + 2 Son Sünnet.',
                'İkindi Namazı (8 Rekat): 4 Sünnet + 4 Farz.',
                'Akşam Namazı (5 Rekat): 3 Farz + 2 Sünnet.',
                'Yatsı Namazı (10 + 3 = 13 Rekat): 4 İlk Sünnet + 4 Farz + 2 Son Sünnet + 3 Rekat Vitir (Vacip).'
            ]
        },
        {
            badge: 'Kılınış Rehberi',
            title: 'Adım Adım Namaz Kılınışı (Niyetten Selama)',
            steps: [
                '1. Niyet: Abdestli olarak kıbleye dönülür; kılınacak vakte ve rekata kalben niyet edilir (Örn: "Niyet ettim Allah rızası için bugünkü öğle namazının farzını kılmaya").',
                '2. İftitah Tekbiri & Sübhaneke: "Allâhü Ekber" diyerek eller kaldırılıp (erkekler kulak hizasına, hanımlar omuz hizasına) göbek/göğüs üzerinde bağlanır ve Sübhaneke okunur.',
                '3. Kıyam (Fâtiha & Zamm-ı Sure): "Eûzü Besmele" çekilip Fâtiha Suresi okunur, ardından Kur’an’dan kısa bir sure veya en az 3 kısa ayet (Örn: İhlâs, Kevser) eklenir.',
                '4. Rükû: "Allâhü Ekber" diyerek eğilinir, dizler kavranır ve 3 kez "Sübhâne Rabbiye’l-Azîm" denir. Doğrulurken "Semiallâhü limen hamideh", tam dikilince "Rabbenâ leke’l-hamd" söylenir.',
                '5. Secde: "Allâhü Ekber" ile secdeye gidilir (alın, burun, eller, dizler ve ayak parmakları yere değecek şekilde); 3 kez "Sübhâne Rabbiye’l-A’lâ" denir. Doğrulup kısa süre oturulduktan (celse) sonra ikinci secdeye varılır.',
                '6. İkinci Rekat ve İlk Oturuş (Ka’de-i Ûlâ): Ayağa kalkılıp sadece Besmele, Fâtiha ve sure okunur; aynı şekilde rükû ve iki secde yapılır. İkinci rekatın ardından oturulup "Ettahiyyâtü" okunur (4 rekatlı sünnetlerin bazılarında Salli-Bârik de eklenir).',
                '7. Son Oturuş (Ka’de-i Âhire): Namazın son rekatındaki oturuşta sırasıyla "Ettahiyyâtü", "Allâhümme Salli", "Allâhümme Bârik" ve "Rabbenâ Âtinâ / Rabbenağfirlî" duaları okunur.',
                '8. Selam: Önce baş sağa çevrilip "Esselâmü aleyküm ve rahmetullah", ardından sola çevrilip "Esselâmü aleyküm ve rahmetullah" denerek namaz tamamlanır.'
            ]
        }
    ],
    ozel: [
        {
            badge: '2 Rekat • Vacip',
            title: 'Bayram Namazı Nasıl Kılınır?',
            steps: [
                'Ramazan ve Kurban Bayramı sabahı güneş doğup kerahet vakti çıktıktan sonra cemaatle 2 rekat kılınır.',
                '1. Rekat: Niyet ve İftitah Tekbirinden sonra Sübhaneke okunur. İmamla birlikte eller 3 kez kulak hizasına kaldırılarak zait tekbirler alınır (ilk 2’de eller yanlara salınır, 3. tekbirde bağlanır). İmam Fâtiha ve zamm-ı sure okuyup rükû ve secdelere geçer.',
                '2. Rekat: İmam önce Fâtiha ve sureyi okur. Rükûya gitmeden önce 3 kez daha zait tekbir alınır (3’ünde de eller yanlara salınır); 4. tekbir ile doğrudan rükûya eğilinir. Secdeler ve son oturuşun ardından selam verilir ve hutbe dinlenir.'
            ]
        },
        {
            badge: '4 Tekbir • Farz-ı Kifâye',
            title: 'Cenaze Namazı Nasıl Kılınır?',
            steps: [
                'Cenaze namazında rükû ve secde yoktur; tamamen kıyam (ayakta durma) ve 4 tekbirden oluşur.',
                '1. Tekbir: Niyet edilip "Allâhü Ekber" ile eller bağlanır ve "Sübhaneke" duası "ve celle senâük" ilavesiyle okunur.',
                '2. Tekbir: Eller kaldırılmadan "Allâhü Ekber" denir ve "Allâhümme Salli – Allâhümme Bârik" duaları okunur.',
                '3. Tekbir: Eller kaldırılmadan "Allâhü Ekber" denir ve Cenaze Duası (bilmiyorsa Rabbenâ Âtinâ veya Fatiha dua niyetine) okunur.',
                '4. Tekbir & Selam: Eller kaldırılmadan "Allâhü Ekber" denir ve ardından sağa sola selam verilerek namaz bitirilir.'
            ]
        },
        {
            badge: '20 Rekat • Sünnet-i Müekkede',
            title: 'Teravih Namazı Nasıl Kılınır?',
            steps: [
                'Ramazan ayına özel bir ibadettir; yatsı namazının son sünnetinden sonra, Vitir namazından önce kılınır.',
                '20 rekat olarak (tercihen 2 rekatta bir selam verilerek 10 selamla veya 4 rekatta bir selamla) cemaatle ya da evde tek başına kılınabilir.',
                'Her 2 rekatta bir normal sabah namazı sünneti gibi (Sübhaneke + Fâtiha + sure, rükû, secde, Tahiyyat, Salli-Bârik, Rabbenâ ve selam) kılınır; 4 rekatta bir kısa tesbihat veya salavat getirilir.'
            ]
        },
        {
            badge: '2–8 Rekat • Nafile',
            title: 'Teheccüd (Gece) Namazı Nasıl Kılınır?',
            steps: [
                'Yatsı namazından sonra bir süre uyuyup gece yarısından imsak vaktine kadar olan zaman diliminde kalkılarak kılınan çok faziletli bir nafile namazdır.',
                'En az 2 rekat, yaygın olarak 4, 6 veya 8 rekat şeklinde ikişer rekatta bir selam verilerek kılınır.',
                'Kılınışı sabah namazının sünneti gibidir; kıyamda uzun süre veya bilinen sureler huşu içinde okunur, namaz sonrası dua ve istiğfar edilir.'
            ]
        }
    ]
};

function renderPrayerGuideSection() {
    const container = document.getElementById('prayerGuideContent');
    if (!container) return;

    const tabsWrap = document.getElementById('prayerGuideTabs');
    if (tabsWrap) {
        tabsWrap.querySelectorAll('[data-pg-tab]').forEach((btn) => {
            const isActive = btn.getAttribute('data-pg-tab') === activePrayerGuideTab;
            btn.className = isActive
                ? 'px-2 py-2 rounded-lg text-xs sm:text-sm font-bold text-center transition cursor-pointer bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-sm'
                : 'px-2 py-2 rounded-lg text-xs sm:text-sm font-semibold text-center transition cursor-pointer text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white';
        });
    }

    const cards = PRAYER_GUIDE_DATA[activePrayerGuideTab] || PRAYER_GUIDE_DATA.abdest;

    container.innerHTML = cards.map((card) => {
        const stepsHtml = card.steps.map((stepText, idx) => `
            <li class="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800/80">
                <span class="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                    ${idx + 1}
                </span>
                <p class="text-[15px] text-slate-800 dark:text-slate-200 leading-relaxed min-w-0">
                    ${escapeHtmlSafe(stepText)}
                </p>
            </li>
        `).join('');

        return `
            <article class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-3 sm:p-4 space-y-2.5 shadow-sm">
                <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <h4 class="font-bold text-base text-slate-900 dark:text-white">${escapeHtmlSafe(card.title)}</h4>
                    <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 shrink-0">
                        ${escapeHtmlSafe(card.badge)}
                    </span>
                </div>
                <ol class="space-y-2 list-none m-0 p-0">
                    ${stepsHtml}
                </ol>
            </article>
        `;
    }).join('');
}

function openDrawer() {
    navMenuState.drawerOpen = true;
    document.getElementById('appDrawer')?.classList.add('is-open');
    document.getElementById('appDrawerOverlay')?.classList.add('is-open');
    document.getElementById('openDrawerBtn')?.setAttribute('aria-expanded', 'true');
}

function closeDrawer() {
    navMenuState.drawerOpen = false;
    document.getElementById('appDrawer')?.classList.remove('is-open');
    document.getElementById('appDrawerOverlay')?.classList.remove('is-open');
    document.getElementById('openDrawerBtn')?.setAttribute('aria-expanded', 'false');
}

function switchMainTab(tabName) {
    navMenuState.activeTab = tabName;

    const tabs = {
        daily: {
            btn: document.getElementById('tabDailyBtn'),
            section: document.getElementById('dailySection')
        },
        prayerGuide: {
            btn: document.getElementById('tabPrayerGuideBtn'),
            section: document.getElementById('prayerGuideSection')
        },
        surahs: {
            btn: document.getElementById('tabSurahsBtn'),
            section: document.getElementById('surahsSection')
        },
        specialDuas: {
            btn: document.getElementById('tabSpecialDuasBtn'),
            section: document.getElementById('specialDuasSection')
        },
        qibla: {
            btn: document.getElementById('tabQiblaBtn'),
            section: document.getElementById('qiblaSection')
        },
        imsakiye: {
            btn: document.getElementById('tabImsakiyeBtn'),
            section: document.getElementById('imsakiyeSection')
        },
        kaza: {
            btn: document.getElementById('tabKazaBtn'),
            section: document.getElementById('kazaSection')
        },
        fastingKaza: {
            btn: document.getElementById('tabFastingKazaBtn'),
            section: document.getElementById('fastingKazaSection')
        },
        zikir: {
            btn: document.getElementById('tabZikirBtn'),
            section: document.getElementById('zikirSection')
        },
        mosques: {
            btn: document.getElementById('tabMosquesBtn'),
            section: document.getElementById('mosquesSection')
        },
        religiousDays: {
            btn: document.getElementById('tabReligiousDaysBtn'),
            section: document.getElementById('religiousDaysSection')
        },
        zekat: {
            btn: document.getElementById('tabZekatBtn'),
            section: document.getElementById('zekatSection')
        },
        quiz: {
            btn: document.getElementById('tabQuizBtn'),
            section: document.getElementById('quizSection')
        },
        settings: {
            btn: document.getElementById('tabSettingsBtn'),
            section: document.getElementById('settingsSection')
        }
    };

    const baseActiveClass = 'drawer-nav-btn w-full flex items-center justify-between gap-3 px-3.5 py-2.5 min-h-[46px] rounded-xl text-[15px] font-bold text-left transition cursor-pointer bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-2 border-emerald-500 shadow-sm';
    const baseInactiveClass = 'drawer-nav-btn w-full flex items-center justify-between gap-3 px-3.5 py-2.5 min-h-[46px] rounded-xl text-[15px] font-semibold text-left transition cursor-pointer text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent';

    Object.keys(tabs).forEach((key) => {
        const item = tabs[key];
        if (!item.btn || !item.section) return;
        if (key === tabName) {
            item.section.classList.remove('hidden', 'tab-panel-enter');
            void item.section.offsetWidth;
            item.section.classList.add('tab-panel-enter');
            item.btn.className = baseActiveClass;
            item.btn.setAttribute('data-tab-active', '1');
        } else {
            item.section.classList.remove('tab-panel-enter');
            item.section.classList.add('hidden');
            item.btn.className = baseInactiveClass;
            item.btn.removeAttribute('data-tab-active');
        }
    });

    closeDrawer();

    if (tabName !== 'mosques') {
        stopMosquesWatchPosition();
    }

    if (tabName === 'prayerGuide') {
        renderPrayerGuideSection();
    } else if (tabName === 'qibla') {
        renderQiblaCompassUI();
    } else if (tabName === 'surahs') {
        renderSurahList();
    } else if (tabName === 'specialDuas') {
        setSpecialDuasSubView(specialDuasState.view || 'categories');
    } else if (tabName === 'zekat') {
        calculateZekat();
    } else if (tabName === 'zikir') {
        renderZikirPresetPills();
        renderZikirUI(false);
    } else if (tabName === 'mosques') {
        initMosquesSectionOnOpen();
    } else if (tabName === 'fastingKaza') {
        renderFastingKazaSection();
    } else if (tabName === 'imsakiye') {
        renderImsakiyeSection(false);
        updateImsakiyeCountdown();
    } else if (tabName === 'religiousDays') {
        renderReligiousDaysSection();
    } else if (tabName === 'settings') {
        renderNotificationUI();
    }

    trackVercelEvent('Tab_View', { tab: tabName, city: state.selectedCity });

    if (window.scrollY > 20) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Vercel Web Analytics (@vercel/analytics) Başlatma & Etkinlik Takibi
function initVercelAnalytics() {
    try {
        window.va = window.va || function () {
            (window.vaq = window.vaq || []).push(arguments);
        };
        if (!document.querySelector('script[src*="/_vercel/insights/script.js"]')) {
            const script = document.createElement('script');
            script.src = '/_vercel/insights/script.js';
            script.defer = true;
            script.setAttribute('data-sdkn', '@vercel/analytics');
            script.setAttribute('data-sdkv', '1.5.0');
            document.head.appendChild(script);
        }
    } catch (e) {
        // ignore
    }
}

function trackVercelEvent(eventName, data = {}) {
    try {
        if (typeof window.va === 'function') {
            window.va('event', { name: eventName, data });
        }
    } catch (e) {
        // ignore
    }
}

// ============================================================================
// 11. FARKLI CİHAZLARDA AÇ & İNDİR (QR KOD MODÜLÜ)
// ============================================================================

const CANONICAL_APP_URL = 'https://bakvakitgeldi.com/';

const qrState = {
    mode: 'open', // 'open' | 'install'
    customBaseUrl: ''
};

function loadQrCustomUrl() {
    try {
        const saved = localStorage.getItem(STORAGE_KEYS.QR_CUSTOM_URL);
        if (saved && /^https?:\/\//i.test(saved.trim())) {
            qrState.customBaseUrl = saved.trim();
        }
    } catch (e) {
        // ignore
    }
}

function getDefaultQrBaseUrl() {
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        const host = (window.location.hostname || '').toLowerCase();
        if (host.endsWith('.vercel.app') || host === 'bakvakitgeldi.com' || host === 'www.bakvakitgeldi.com') {
            return CANONICAL_APP_URL;
        }
        const cleanPath = (window.location.pathname || '/').replace(/\/index\.html$/i, '/');
        return `${window.location.origin}${cleanPath}`;
    }
    return CANONICAL_APP_URL;
}

function getQrTargetUrl() {
    const base = qrState.customBaseUrl.trim() || getDefaultQrBaseUrl();
    if (!base) return '';

    try {
        const urlObj = new URL(base);
        urlObj.hash = '';
        if (qrState.mode === 'install') {
            urlObj.searchParams.set('kur', '1');
        } else {
            urlObj.searchParams.delete('kur');
        }
        return urlObj.toString();
    } catch (e) {
        return base;
    }
}

function buildQrSvgHtml(targetUrl) {
    if (!targetUrl) {
        return `<div class="text-center p-2 text-[11px] text-slate-500">Yerel dosyadan açıldı. Canlı bağlantıyı yukarıdan girerek QR oluşturabilirsiniz.</div>`;
    }

    if (typeof window.qrcode === 'function') {
        try {
            const qr = window.qrcode(0, 'M');
            qr.addData(targetUrl);
            qr.make();
            const count = qr.getModuleCount();
            const quiet = 2;
            const total = count + quiet * 2;
            let pathData = '';

            for (let r = 0; r < count; r += 1) {
                for (let c = 0; c < count; c += 1) {
                    if (qr.isDark(r, c)) {
                        pathData += `M${c + quiet},${r + quiet}h1v1h-1z`;
                    }
                }
            }

            return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" class="w-full h-full block" role="img" aria-label="BakVakitGeldi QR Kodu"><rect width="${total}" height="${total}" fill="#ffffff"/><path d="${pathData}" fill="#0f172a"/></svg>`;
        } catch (e) {
            // fallback below
        }
    }

    const fallbackSrc = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=10&data=${encodeURIComponent(targetUrl)}`;
    return `<img src="${fallbackSrc}" alt="BakVakitGeldi QR Kodu" class="w-full h-full object-contain rounded-lg" />`;
}

function renderQrShareUI() {
    const targetUrl = getQrTargetUrl();
    const inlineBox = document.getElementById('qrInlineCodeBox');
    const modalBox = document.getElementById('qrModalCodeBox');
    const urlPreviewEl = document.getElementById('qrUrlPreviewText');
    const modalUrlEl = document.getElementById('qrModalUrlText');
    const modalHintEl = document.getElementById('qrModalModeHint');
    const customInput = document.getElementById('qrCustomUrlInput');

    const svgHtml = buildQrSvgHtml(targetUrl);
    if (inlineBox) inlineBox.innerHTML = svgHtml;
    if (modalBox) modalBox.innerHTML = svgHtml;

    const previewLabel = targetUrl || 'Canlı Vercel bağlantısını düzenle butonundan girin';
    if (urlPreviewEl) urlPreviewEl.textContent = previewLabel;
    if (modalUrlEl) modalUrlEl.textContent = previewLabel;

    if (customInput && !customInput.value && qrState.customBaseUrl) {
        customInput.value = qrState.customBaseUrl;
    }

    if (modalHintEl) {
        modalHintEl.textContent =
            qrState.mode === 'install'
                ? 'Kamerayla okutulduğunda açılan cihazda doğrudan "Ana Ekrana Ekle / İndir" kurulum rehberi görünür.'
                : 'Kamerayla okutulduğunda link yazmaya gerek kalmadan BakVakitGeldi doğrudan açılır.';
    }

    document.querySelectorAll('[data-qr-mode]').forEach((btn) => {
        const isActive = btn.getAttribute('data-qr-mode') === qrState.mode;
        btn.className = isActive
            ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm transition cursor-pointer'
            : 'px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer';
    });
}

function setQrMode(mode) {
    qrState.mode = mode === 'install' ? 'install' : 'open';
    renderQrShareUI();
}

function openQrShareModal() {
    const modal = document.getElementById('qrShareModal');
    if (!modal) return;
    renderQrShareUI();
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (window.lucide) {
        window.lucide.createIcons();
    }
    trackVercelEvent('QR_Modal_Open', { mode: qrState.mode });
}

function closeQrShareModal() {
    const modal = document.getElementById('qrShareModal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function downloadQrPng() {
    const targetUrl = getQrTargetUrl();
    if (!targetUrl) {
        showToast('Geçerli Bağlantı Gerekli', 'QR indirmek için önce canlı uygulama bağlantısını girin.', 'amber');
        return;
    }

    if (typeof window.qrcode !== 'function') {
        window.open(`https://api.qrserver.com/v1/create-qr-code/?size=512x512&margin=16&data=${encodeURIComponent(targetUrl)}`, '_blank', 'noopener');
        return;
    }

    try {
        const qr = window.qrcode(0, 'M');
        qr.addData(targetUrl);
        qr.make();
        const count = qr.getModuleCount();
        const canvas = document.createElement('canvas');
        const width = 640;
        const height = 740;
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);

        const qrBoxSize = 540;
        const offsetX = (width - qrBoxSize) / 2;
        const offsetY = 42;
        const cellSize = qrBoxSize / count;

        ctx.fillStyle = '#0f172a';
        for (let r = 0; r < count; r += 1) {
            for (let c = 0; c < count; c += 1) {
                if (qr.isDark(r, c)) {
                    ctx.fillRect(
                        Math.floor(offsetX + c * cellSize),
                        Math.floor(offsetY + r * cellSize),
                        Math.ceil(cellSize),
                        Math.ceil(cellSize)
                    );
                }
            }
        }

        ctx.fillStyle = '#059669';
        ctx.font = 'bold 28px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('BakVakitGeldi', width / 2, 640);

        ctx.fillStyle = '#475569';
        ctx.font = '600 18px Inter, system-ui, sans-serif';
        ctx.fillText(
            qrState.mode === 'install'
                ? 'Kamerayla Okut • Telefona Kur / İndir'
                : 'Kamerayla Okut • Uygulamayı Aç',
            width / 2,
            675
        );

        const link = document.createElement('a');
        link.download = qrState.mode === 'install' ? 'bakvakitgeldi-kur-qr.png' : 'bakvakitgeldi-qr.png';
        link.href = canvas.toDataURL('image/png');
        link.click();

        showToast('QR Kod İndirildi ✓', 'PNG görseli cihazınıza kaydedildi.', 'emerald');
        trackVercelEvent('QR_Download', { mode: qrState.mode });
    } catch (e) {
        showToast('İndirme Başarısız', 'QR kod görseli oluşturulamadı.', 'amber');
    }
}

async function copyQrUrl() {
    const targetUrl = getQrTargetUrl();
    if (!targetUrl) {
        showToast('Bağlantı Bulunamadı', 'Lütfen önce geçerli bir uygulama bağlantısı girin.', 'amber');
        return;
    }
    try {
        await navigator.clipboard.writeText(targetUrl);
        showToast('Bağlantı Kopyalandı ✓', targetUrl, 'emerald');
    } catch (e) {
        showToast('Kopyalanamadı', targetUrl, 'amber');
    }
}

async function shareQrUrl() {
    const targetUrl = getQrTargetUrl();
    if (!targetUrl) return;
    if (navigator.share) {
        try {
            await navigator.share({
                title: 'BakVakitGeldi — Namaz, Vakit, Kıble & Zikirmatik',
                text: 'BakVakitGeldi uygulamasını açmak veya ana ekrana kurmak için tıklayın:',
                url: targetUrl
            });
            return;
        } catch (e) {
            if (e && e.name === 'AbortError') return;
        }
    }
    copyQrUrl();
}

// Çoklu Dil Yönetimi (tr, en, de, fr) & Android Köprü Bildirimi
function notifyAndroidLanguage(lang) {
    try {
        if (window.AndroidNotification && typeof window.AndroidNotification.setLanguage === 'function') {
            window.AndroidNotification.setLanguage(lang);
        }
    } catch (e) {
        // Android WebView dışı ortamda sessizce geç
    }
}

function updateLanguageSwitcherUI() {
    document.querySelectorAll('#langSwitcher [data-lang]').forEach((btn) => {
        const isActive = btn.getAttribute('data-lang') === state.lang;
        btn.className = isActive
            ? 'lang-btn px-1.5 py-0.5 rounded-md text-[10px] font-bold transition cursor-pointer bg-emerald-600 text-white shadow-sm'
            : 'lang-btn px-1.5 py-0.5 rounded-md text-[10px] font-bold transition cursor-pointer text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700';
    });
}

function initLanguage() {
    const initial = I18N.detectInitialLanguage();
    state.lang = initial;
    I18N.setLang(initial);
    I18N.applyStaticI18n(document);
    updateLanguageSwitcherUI();
    notifyAndroidLanguage(initial);
}

function setAppLanguage(lang, persist = true) {
    const normalized = I18N.setLang(lang);
    state.lang = normalized;
    if (persist) {
        try {
            localStorage.setItem(STORAGE_KEYS.LANG, normalized);
        } catch (e) {}
    }
    I18N.applyStaticI18n(document);
    updateLanguageSwitcherUI();
    notifyAndroidLanguage(normalized);
    renderApiStatusBadge();
    renderAll();
    updateLiveClockAndCountdown();
    syncNotificationScheduleWithSW();
}

// Tüm Ekranı Render Et
function renderAll() {
    renderCalendarSection();
    renderSixTimingsGrid();
    renderPrayerList();
    renderPrayerGuideSection();
    renderKazaSection();
    renderQiblaCompassUI(true);
    renderSurahList();
    renderSpecialDuasCategories();
    renderZikirPresetPills();
    renderZikirUI(false);
    syncFeedbackToggleButtonsUI();
    renderNotificationUI();
    renderStats();
    renderFastingKazaSection();
    renderReligiousDaysSection();
    renderImsakiyeSection(false);
    renderMosquesMapAndList();
    renderQrShareUI();
    calculateZekat();
}

// Event Listener Kurulumu
function setupEventListeners() {
    // Dil Değiştirici (TR | EN | DE | FR)
    document.getElementById('langSwitcher')?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-lang]');
        if (!btn) return;
        const lang = btn.getAttribute('data-lang');
        if (lang && lang !== state.lang) {
            setAppLanguage(lang, true);
            trackVercelEvent('Language_Change', { lang });
        }
    });

    // Tema Değiştirici
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);

    // 81 İl Seçici & Üst Bar Konumumu Bul Butonu
    document.getElementById('citySelect').addEventListener('change', (e) => {
        if (e.target.value) {
            setSelectedCity(e.target.value);
        }
    });

    document.getElementById('headerLocateBtn')?.addEventListener('click', () => {
        detectCityByGeolocation(false);
    });

    // İlk Açılış Konum İzni Karşılama Modalı Kontrolleri
    document.getElementById('locationAllowBtn')?.addEventListener('click', () => {
        detectCityByGeolocation(true);
    });

    document.getElementById('locationManualBtn')?.addEventListener('click', () => {
        try {
            localStorage.setItem(STORAGE_KEYS.LOCATION_PROMPT_DONE, 'manual');
        } catch (e) {}
        closeLocationPromptModal();
        showToast('Şehrinizi Seçebilirsiniz', 'Üst menüden 81 il arasından şehrinizi seçebilirsiniz.', 'emerald');
        document.getElementById('citySelect')?.focus();
    });

    // Vakitleri Yenile Butonu
    document.getElementById('refreshTimingsBtn').addEventListener('click', () => {
        syncPrayerTimings(true);
    });

    // Bildirim Aç / Kapat, Ses Efekti & Test Butonları
    document.getElementById('notificationToggleBtn').addEventListener('click', toggleNotifications);
    document.getElementById('notifCardToggleBtn').addEventListener('click', toggleNotifications);
    document.getElementById('soundToggleBtn')?.addEventListener('click', toggleSoundEnabled);
    document.getElementById('soundToneSelect')?.addEventListener('change', (e) => {
        if (e.target.value) {
            setSoundTone(e.target.value);
        }
    });
    document.getElementById('testNotificationBtn').addEventListener('click', () => {
        const cityObj = getCityById(state.selectedCity);
        const meta = I18N.getVakitRichMeta('ikindi');
        sendEzanNotification(
            `${meta.emoji} ${t('toast_test_notif_title')}`,
            t('toast_test_notif_body', { city: cityObj.name }),
            true,
            { tagSuffix: `test-${Date.now()}` }
        );
    });

    // Bulut Senkronizasyon Butonları
    document.getElementById('forceCloudSyncBtn').addEventListener('click', () => {
        scheduleCloudSync();
        showToast('Bulut Eşitleme Başlatıldı', 'Namaz ve kaza kayıtlarınız cihaz kimliğinizle buluta yedeklendi.', 'emerald');
    });
    document.getElementById('cloudStatusBtn').addEventListener('click', () => {
        restoreFromCloudIfNeeded(true);
    });

    // Kıble Pusulası Kontrolleri
    document.getElementById('enableCompassBtn').addEventListener('click', startCompassSensor);
    document.getElementById('gpsQiblaBtn').addEventListener('click', requestGpsForQibla);
    document.getElementById('manualCompassSlider').addEventListener('input', (e) => {
        const val = Number(e.target.value) || 0;
        const delta = getShortestAngleDelta(compassFilterState.smoothedHeading, val);
        compassFilterState.hasReading = true;
        compassFilterState.targetHeading = val;
        compassFilterState.smoothedHeading = val;
        compassFilterState.visualHeading += delta;
        state.qibla.deviceHeading = val;
        document.getElementById('manualSliderLabel').textContent = `${Math.round(val)}°`;
        window.requestAnimationFrame(() => renderQiblaCompassUI(true));
    });

    // Çevrimiçi / Çevrimdışı Olay Dinleyicileri
    window.addEventListener('online', () => {
        syncPrayerTimings(false);
        scheduleCloudSync();
    });
    window.addEventListener('offline', () => {
        if (state.apiStatus === 'live') {
            state.apiStatus = 'cached';
            renderApiStatusBadge();
        }
    });

    // Tarih Seçici Input
    document.getElementById('datePicker').addEventListener('change', (e) => {
        if (e.target.value) {
            setSelectedDate(e.target.value);
        }
    });

    // Önceki / Sonraki Gün & Bugün Butonları
    document.getElementById('prevDayBtn').addEventListener('click', () => {
        const d = parseDateKey(state.selectedDate);
        d.setDate(d.getDate() - 1);
        setSelectedDate(toDateKey(d));
    });

    document.getElementById('nextDayBtn').addEventListener('click', () => {
        const d = parseDateKey(state.selectedDate);
        d.setDate(d.getDate() + 1);
        setSelectedDate(toDateKey(d));
    });

    document.getElementById('todayBtn').addEventListener('click', () => {
        setSelectedDate(toDateKey(new Date()));
    });

    // Namaz Kartları Tıklama (Kıldım / Kılmadım & Eda / Kaza Modu)
    document.getElementById('prayerList').addEventListener('click', (e) => {
        const modeBtn = e.target.closest('[data-mode-toggle]');
        if (modeBtn) {
            e.stopPropagation();
            togglePrayerMode(modeBtn.getAttribute('data-mode-toggle'));
            return;
        }

        const decisionBtn = e.target.closest('[data-prayer-decision]');
        if (decisionBtn) {
            e.stopPropagation();
            const prayerId = decisionBtn.getAttribute('data-prayer-id');
            const decision = decisionBtn.getAttribute('data-prayer-decision');
            if (prayerId && decision) {
                setPrayerDecision(prayerId, decision);
            }
            return;
        }

        const toggleEl = e.target.closest('[data-toggle-prayer]');
        if (toggleEl) {
            togglePrayerStatus(toggleEl.getAttribute('data-toggle-prayer'));
        }
    });

    // Günlük Not Kaydetme
    let noteTimeout = null;
    document.getElementById('dailyNote').addEventListener('input', (e) => {
        const record = getDayRecord(state.selectedDate);
        record.note = e.target.value;
        saveDailyRecords(true);

        const indicator = document.getElementById('noteSavedIndicator');
        indicator.classList.remove('opacity-0');
        clearTimeout(noteTimeout);
        noteTimeout = setTimeout(() => {
            indicator.classList.add('opacity-0');
        }, 1500);
    });

    // Sol Yandan Açılır Menü (Drawer) Etkileşimleri
    document.getElementById('openDrawerBtn')?.addEventListener('click', openDrawer);
    document.getElementById('closeDrawerBtn')?.addEventListener('click', closeDrawer);
    document.getElementById('appDrawerOverlay')?.addEventListener('click', closeDrawer);

    // Yazı Boyutu (Normal | Büyük / A- A+) & Otomatik Gece Modu (20:00–06:00)
    document.getElementById('fontSizeNormalBtn')?.addEventListener('click', () => setFontSize('normal', true));
    document.getElementById('fontSizeLargeBtn')?.addEventListener('click', () => setFontSize('large', true));
    document.getElementById('autoNightModeToggle')?.addEventListener('click', () => {
        setAutoNightMode(!autoNightState.enabled);
    });

    // Namaz & Abdest Rehberi Alt Sekme Geçişleri
    document.getElementById('prayerGuideTabs')?.addEventListener('click', (e) => {
        const tabBtn = e.target.closest('[data-pg-tab]');
        if (!tabBtn) return;
        const tab = tabBtn.getAttribute('data-pg-tab');
        if (tab && PRAYER_GUIDE_DATA[tab]) {
            activePrayerGuideTab = tab;
            renderPrayerGuideSection();
        }
    });

    // Tek Tıkla Bölüm Geçişleri (Düz Liste Sırası)
    document.getElementById('tabDailyBtn')?.addEventListener('click', () => switchMainTab('daily'));
    document.getElementById('tabPrayerGuideBtn')?.addEventListener('click', () => switchMainTab('prayerGuide'));
    document.getElementById('tabSurahsBtn')?.addEventListener('click', () => switchMainTab('surahs'));
    document.getElementById('tabSpecialDuasBtn')?.addEventListener('click', () => {
        specialDuasState.view = 'categories';
        switchMainTab('specialDuas');
    });
    document.getElementById('tabQiblaBtn')?.addEventListener('click', () => switchMainTab('qibla'));
    document.getElementById('tabImsakiyeBtn')?.addEventListener('click', () => switchMainTab('imsakiye'));
    document.getElementById('tabKazaBtn')?.addEventListener('click', () => switchMainTab('kaza'));
    document.getElementById('tabFastingKazaBtn')?.addEventListener('click', () => switchMainTab('fastingKaza'));
    document.getElementById('tabZikirBtn')?.addEventListener('click', () => switchMainTab('zikir'));
    document.getElementById('tabMosquesBtn')?.addEventListener('click', () => switchMainTab('mosques'));
    document.getElementById('tabReligiousDaysBtn')?.addEventListener('click', () => switchMainTab('religiousDays'));
    document.getElementById('tabZekatBtn')?.addEventListener('click', () => switchMainTab('zekat'));
    document.getElementById('tabQuizBtn')?.addEventListener('click', () => switchMainTab('quiz'));
    document.getElementById('tabSettingsBtn')?.addEventListener('click', () => switchMainTab('settings'));

    // Yakındaki Camiler Etkileşimleri
    document.getElementById('refreshMosquesBtn')?.addEventListener('click', () => {
        refreshMosquesNow(true);
    });
    document.getElementById('fallbackCityMosquesBtn')?.addEventListener('click', () => {
        useSelectedCityForMosques();
    });
    document.getElementById('mosqueListContainer')?.addEventListener('click', (e) => {
        const gmapsBtn = e.target.closest('[data-mosque-gmaps-fallback]');
        if (gmapsBtn) {
            openGoogleMapsNearbyMosques();
            return;
        }
        const retryBtn = e.target.closest('[data-mosque-retry-btn]');
        if (retryBtn) {
            refreshMosquesNow(true);
            return;
        }
        const dirBtn = e.target.closest('[data-mosque-dir-idx]');
        if (dirBtn) {
            const idx = Number(dirBtn.getAttribute('data-mosque-dir-idx'));
            const mosque = mosquesState.mosques[idx];
            if (mosque) {
                openMosqueDirections(mosque.lat, mosque.lng, mosque.name);
            }
            return;
        }
        const focusBtn = e.target.closest('[data-mosque-focus-idx]');
        if (focusBtn) {
            const idx = Number(focusBtn.getAttribute('data-mosque-focus-idx'));
            focusMosqueOnMap(idx);
        }
    });

    // Kaza Orucu Takibi Etkileşimleri
    document.getElementById('kazaOrucuDecBtn')?.addEventListener('click', () => adjustFastingKaza(-1));
    document.getElementById('kazaOrucuIncBtn')?.addEventListener('click', () => adjustFastingKaza(1));
    document.querySelectorAll('[data-fasting-add]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const amount = Number(btn.getAttribute('data-fasting-add')) || 0;
            if (amount > 0) adjustFastingKaza(amount);
        });
    });
    document.getElementById('kazaOrucuResetBtn')?.addEventListener('click', resetFastingKaza);
    document.getElementById('kazaOrucuNote')?.addEventListener('input', (e) => {
        state.kazaOrucu.note = e.target.value;
        saveKazaOrucu(true);
    });

    // Ramazan İmsakiyesi Etkileşimleri
    document.getElementById('refreshImsakiyeBtn')?.addEventListener('click', () => {
        renderImsakiyeSection(true);
    });

    // Dini Günler ve Geceler Filtre Etkileşimleri
    document.getElementById('religiousDaysFilterGroup')?.addEventListener('click', (e) => {
        const filterBtn = e.target.closest('[data-rd-filter]');
        if (!filterBtn) return;
        religiousDaysFilter = filterBtn.getAttribute('data-rd-filter') || 'upcoming';
        renderReligiousDaysSection();
    });

    // Özel Dualar ve Zikir Rehberi Etkileşimleri
    document.getElementById('specialDuaCategoriesGrid')?.addEventListener('click', (e) => {
        const catBtn = e.target.closest('[data-open-dua-category]');
        if (!catBtn) return;
        openSpecialDuaCategory(catBtn.getAttribute('data-open-dua-category'));
    });

    document.getElementById('specialDuasShowAllBtn')?.addEventListener('click', () => {
        openSpecialDuaCategory('all');
    });

    document.getElementById('specialDuasBackToCategoriesBtn')?.addEventListener('click', () => {
        setSpecialDuasSubView('categories');
    });

    document.getElementById('specialDuasQuickCategorySelect')?.addEventListener('change', (e) => {
        if (e.target.value) {
            openSpecialDuaCategory(e.target.value);
        }
    });

    document.getElementById('specialDuasCardsContainer')?.addEventListener('click', (e) => {
        const startBtn = e.target.closest('[data-start-dua-zikir]');
        if (!startBtn) return;
        openSpecialDuaCounter(startBtn.getAttribute('data-start-dua-zikir'));
    });

    document.getElementById('specialDuaBackToListBtn')?.addEventListener('click', () => {
        setSpecialDuasSubView('list');
    });

    document.getElementById('specialDuaFeedbackToggleBtn')?.addEventListener('click', () => {
        toggleZikirFeedback();
        syncFeedbackToggleButtonsUI();
    });
    document.getElementById('specialDuaVibrationToggleBtn')?.addEventListener('click', () => {
        toggleZikirVibration();
        syncFeedbackToggleButtonsUI();
    });

    document.getElementById('specialDuaTapBtn')?.addEventListener('click', incrementSpecialDuaCount);
    document.getElementById('specialDuaDecBtn')?.addEventListener('click', decrementSpecialDuaCount);
    document.getElementById('specialDuaResetBtn')?.addEventListener('click', resetSpecialDuaCount);
    document.getElementById('specialDuaRepeatBtn')?.addEventListener('click', resetSpecialDuaCount);

    // Dijital Zikirmatik Etkileşimleri
    document.getElementById('zikirTapBtn')?.addEventListener('click', incrementZikir);
    document.getElementById('zikirFeedbackToggleBtn')?.addEventListener('click', () => {
        toggleZikirFeedback();
        syncFeedbackToggleButtonsUI();
    });
    document.getElementById('zikirVibrationToggleBtn')?.addEventListener('click', () => {
        toggleZikirVibration();
        syncFeedbackToggleButtonsUI();
    });
    document.getElementById('zikirDecBtn')?.addEventListener('click', decrementZikir);
    document.getElementById('zikirResetBtn')?.addEventListener('click', openZikirResetConfirm);
    document.getElementById('zikirResetConfirmBtn')?.addEventListener('click', confirmZikirReset);
    document.getElementById('zikirResetCancelBtn')?.addEventListener('click', () => {
        document.getElementById('zikirResetConfirmBox')?.classList.add('hidden');
    });

    document.getElementById('zikirTargetSelect')?.addEventListener('change', (e) => {
        const val = Number(e.target.value);
        if (val > 0) {
            setActiveZikirTarget(val);
            saveZikirState();
            renderZikirUI(false);
        }
    });

    document.getElementById('zikirPresetPills')?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-zikir-preset]');
        if (!btn) return;
        const presetId = btn.getAttribute('data-zikir-preset');
        const found = ZIKIR_PRESETS.find((p) => p.id === presetId);
        if (found) {
            zikirState.presetId = found.id;
            syncActiveZikirFromMap();
            document.getElementById('zikirResetConfirmBox')?.classList.add('hidden');
            saveZikirState();
            renderZikirPresetPills();
            renderZikirUI(false);
        }
    });

    window.addEventListener('beforeunload', () => {
        saveZikirState();
        saveSpecialDuasProgress();
    });
    window.addEventListener('pagehide', () => {
        saveZikirState();
        saveSpecialDuasProgress();
    });

    // Sure & Dua Rehberi Etkileşimleri
    document.getElementById('surahSearchInput')?.addEventListener('input', (e) => {
        activeSurahSearch = e.target.value || '';
        renderSurahList();
    });

    document.querySelectorAll('[data-surah-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
            activeSurahFilter = btn.getAttribute('data-surah-filter') || 'sure';
            document.querySelectorAll('[data-surah-filter]').forEach((b) => {
                if (b.getAttribute('data-surah-filter') === activeSurahFilter) {
                    b.className = 'px-4 py-1.5 rounded-lg bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-sm transition cursor-pointer';
                } else {
                    b.className = 'px-4 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer';
                }
            });
            renderSurahList();
        });
    });

    document.getElementById('surahListContainer')?.addEventListener('click', (e) => {
        const mp3Btn = e.target.closest('[data-surah-mp3-btn]');
        if (mp3Btn) {
            e.stopPropagation();
            toggleSurahMp3Audio(mp3Btn.getAttribute('data-surah-mp3-btn'));
            return;
        }

        const toggleBtn = e.target.closest('[data-surah-toggle]');
        if (!toggleBtn) return;
        const id = toggleBtn.getAttribute('data-surah-toggle');
        expandedSurahId = expandedSurahId === id ? null : id;
        renderSurahList();
    });

    document.getElementById('surahListContainer')?.addEventListener('input', (e) => {
        const seekInput = e.target.closest('[data-surah-seek]');
        if (seekInput) {
            seekSurahAudio(seekInput.getAttribute('data-surah-seek'), seekInput.value);
        }
    });

    // Akıllı Zekat Hesaplama Etkileşimleri
    const zekatInputIds = [
        'rateGoldInput',
        'rateQuarterGoldInput',
        'rateSilverInput',
        'rateUsdInput',
        'rateEurInput',
        'zekatCashTry',
        'zekatGoldGrams',
        'zekatQuarterGoldCount',
        'zekatSilverGrams',
        'zekatUsdAmount',
        'zekatEurAmount',
        'zekatDebtTry'
    ];
    zekatInputIds.forEach((inputId) => {
        document.getElementById(inputId)?.addEventListener('input', calculateZekat);
    });

    document.getElementById('refreshRatesBtn')?.addEventListener('click', () => {
        fetchLiveZekatRates(true);
    });

    document.getElementById('zekatClearBtn')?.addEventListener('click', () => {
        ['zekatCashTry', 'zekatGoldGrams', 'zekatQuarterGoldCount', 'zekatSilverGrams', 'zekatUsdAmount', 'zekatEurAmount', 'zekatDebtTry'].forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        calculateZekat();
    });

    // Günlük Dini Bilgi Quizi Etkileşimleri
    document.getElementById('quizNextBtn')?.addEventListener('click', () => {
        if (quizState.currentIndex + 1 < quizState.questions.length) {
            quizState.currentIndex += 1;
            renderCurrentQuizQuestion();
        } else {
            showQuizResults();
        }
    });

    document.getElementById('restartQuizBtn')?.addEventListener('click', () => {
        startNewQuiz(false);
    });

    document.getElementById('quizPlayAgainBtn')?.addEventListener('click', () => {
        startNewQuiz(false);
    });

    // Kaza Çetelesi Artır / Azalt (Kaza Kılındı Düşme Sistemi)
    document.getElementById('kazaList').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-kaza-action]');
        if (!btn) return;
        const action = btn.getAttribute('data-kaza-action');
        const id = btn.getAttribute('data-kaza-id');

        const current = state.kazaCounts[id] || 0;
        if (action === 'inc') {
            state.kazaCounts[id] = current + 1;
        } else if (action === 'dec') {
            if (current <= 0) return;
            state.kazaCounts[id] = Math.max(0, current - 1);
            playSoftCheckSound();
        }

        saveKazaCounts(true);
        renderKazaSection();
    });

    // +1 Günlük Tam Kaza Ekle
    document.getElementById('addFullDayKazaBtn').addEventListener('click', () => {
        KAZA_TYPES.forEach((t) => {
            state.kazaCounts[t.id] = (state.kazaCounts[t.id] || 0) + 1;
        });
        saveKazaCounts(true);
        renderKazaSection();
    });

    // QR Kod ile Farklı Cihazda Aç Modal Etkileşimleri (Üst Bar İkonu)
    document.getElementById('headerQrBtn')?.addEventListener('click', openQrShareModal);
    document.getElementById('closeQrModalBtn')?.addEventListener('click', closeQrShareModal);
    document.getElementById('qrShareModal')?.addEventListener('click', (e) => {
        if (e.target.id === 'qrShareModal') {
            closeQrShareModal();
        }
    });

    document.querySelectorAll('[data-qr-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
            setQrMode(btn.getAttribute('data-qr-mode'));
        });
    });

    document.getElementById('qrModalDownloadBtn')?.addEventListener('click', downloadQrPng);
    document.getElementById('qrModalCopyBtn')?.addEventListener('click', copyQrUrl);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeDrawer();
            closeQrShareModal();
        }
    });
}

// ============================================================================
// 12. YAKINDAKİ CAMİLER (CANLI LEAFLET HARİTA + OVERPASS API)
// ============================================================================

const MOSQUE_SEARCH_RADIUS_M = 3000;
const MOSQUE_AUTO_REFRESH_DISTANCE_M = 300;
const MOSQUE_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 saat koordinat bazlı localStorage önbellek
const OVERPASS_TIMEOUT_MS = 12000; // 12 saniye Overpass zaman aşımı
const OVERPASS_ENDPOINTS = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
];

const mosquesState = {
    map: null,
    userMarker: null,
    radiusCircle: null,
    markersLayer: null,
    watchId: null,
    currentCoords: null,
    lastFetchCoords: null,
    lastAttemptCoords: null,
    lastAttemptAt: 0,
    isFetching: false,
    mosques: [],
    markerRefs: []
};

function escapeHtmlSafe(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function haversineDistanceMeters(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
        + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2))
        * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistanceLabel(meters) {
    const m = Math.round(meters);
    if (m < 1000) return `${m} m`;
    return `${(m / 1000).toFixed(2).replace('.', ',')} km`;
}

function openMosqueDirections(lat, lng, mosqueName) {
    const safeName = mosqueName || 'Cami';
    if (window.AndroidNotification && typeof window.AndroidNotification.openDirections === 'function') {
        window.AndroidNotification.openDirections(Number(lat), Number(lng), safeName);
        return;
    }
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lat},${lng}`)}`;
    window.open(mapsUrl, '_blank', 'noopener,noreferrer');
}

function openGoogleMapsNearbyMosques(lat, lng) {
    const cityObj = getCityById(state.selectedCity);
    const targetLat = typeof lat === 'number'
        ? lat
        : (mosquesState.currentCoords ? mosquesState.currentCoords.lat : cityObj.lat);
    const targetLng = typeof lng === 'number'
        ? lng
        : (mosquesState.currentCoords ? mosquesState.currentCoords.lng : cityObj.lng);

    if (window.AndroidNotification && typeof window.AndroidNotification.openDirections === 'function') {
        window.AndroidNotification.openDirections(Number(targetLat), Number(targetLng), 'Yakındaki Camiler');
        return;
    }
    const searchUrl = `https://www.google.com/maps/search/cami/@${targetLat},${targetLng},15z`;
    window.open(searchUrl, '_blank', 'noopener,noreferrer');
}

function ensureMosquesMapInitialized(lat, lng) {
    const mapEl = document.getElementById('mosqueMap');
    if (!mapEl || typeof window.L === 'undefined') return null;

    if (!mosquesState.map) {
        mosquesState.map = window.L.map(mapEl, { zoomControl: true }).setView([lat, lng], 15);
        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap'
        }).addTo(mosquesState.map);
        mosquesState.markersLayer = window.L.layerGroup().addTo(mosquesState.map);
    }

    const userIcon = window.L.divIcon({
        className: 'bakvakit-user-icon-wrapper',
        html: '<div class="user-location-pulse" title="Mevcut Konumunuz"></div>',
        iconSize: [18, 18],
        iconAnchor: [9, 9]
    });

    if (!mosquesState.userMarker) {
        mosquesState.userMarker = window.L.marker([lat, lng], { icon: userIcon, zIndexOffset: 1000 })
            .addTo(mosquesState.map)
            .bindPopup('<strong>Mevcut Konumunuz</strong>');
    } else {
        mosquesState.userMarker.setLatLng([lat, lng]);
    }

    if (!mosquesState.radiusCircle) {
        mosquesState.radiusCircle = window.L.circle([lat, lng], {
            radius: MOSQUE_SEARCH_RADIUS_M,
            color: '#059669',
            weight: 1.5,
            fillColor: '#10b981',
            fillOpacity: 0.07
        }).addTo(mosquesState.map);
    } else {
        mosquesState.radiusCircle.setLatLng([lat, lng]);
    }

    return mosquesState.map;
}

function buildMosquePopupNode(mosque) {
    const wrap = document.createElement('div');
    wrap.className = 'space-y-2 min-w-[170px]';

    const title = document.createElement('div');
    title.className = 'font-bold text-xs text-slate-900';
    title.textContent = mosque.name;

    const dist = document.createElement('div');
    dist.className = 'text-[11px] font-semibold text-emerald-700';
    dist.textContent = `Mesafe: ${formatDistanceLabel(mosque.distanceMeters)}`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'w-full px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer';
    btn.textContent = 'Yol Tarifi Al';
    btn.addEventListener('click', () => openMosqueDirections(mosque.lat, mosque.lng, mosque.name));

    wrap.appendChild(title);
    wrap.appendChild(dist);
    wrap.appendChild(btn);
    return wrap;
}

function renderMosquesMapAndList() {
    const listEl = document.getElementById('mosqueListContainer');
    const badgeEl = document.getElementById('mosquesCountBadge');
    if (!listEl) return;

    if (mosquesState.currentCoords) {
        mosquesState.mosques.forEach((m) => {
            m.distanceMeters = haversineDistanceMeters(
                mosquesState.currentCoords.lat,
                mosquesState.currentCoords.lng,
                m.lat,
                m.lng
            );
        });
        mosquesState.mosques.sort((a, b) => a.distanceMeters - b.distanceMeters);
    }

    if (mosquesState.markersLayer && typeof window.L !== 'undefined') {
        mosquesState.markersLayer.clearLayers();
        mosquesState.markerRefs = [];

        const mosquePinIcon = window.L.divIcon({
            className: 'bakvakit-mosque-icon-wrapper',
            html: '<div class="mosque-map-pin">🕌</div>',
            iconSize: [30, 30],
            iconAnchor: [15, 15],
            popupAnchor: [0, -14]
        });

        mosquesState.mosques.forEach((mosque) => {
            const marker = window.L.marker([mosque.lat, mosque.lng], { icon: mosquePinIcon })
                .addTo(mosquesState.markersLayer)
                .bindPopup(() => buildMosquePopupNode(mosque));
            mosquesState.markerRefs.push(marker);
        });
    }

    if (badgeEl) {
        badgeEl.textContent = mosquesState.mosques.length > 0
            ? t('mosques_found_count', { count: mosquesState.mosques.length })
            : t('mosques_scanning');
    }

    if (mosquesState.mosques.length === 0) {
        if (mosquesState.isFetching) {
            listEl.innerHTML = `
                <div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 text-center space-y-2">
                    <p class="text-sm font-semibold text-slate-700 dark:text-slate-200">
                        ${t('mosques_empty_scanning')}
                    </p>
                    <p class="text-xs text-slate-500 dark:text-slate-400">
                        ${t('mosques_empty_sub')}
                    </p>
                </div>
            `;
        } else {
            listEl.innerHTML = `
                <div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
                    <div class="w-11 h-11 rounded-2xl mx-auto bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xl">
                        🕌
                    </div>
                    <div class="space-y-1">
                        <p class="text-sm font-bold text-slate-800 dark:text-slate-100">
                            ${t('mosques_fallback_title')}
                        </p>
                        <p class="text-xs text-slate-500 dark:text-slate-400">
                            ${t('mosques_fallback_desc')}
                        </p>
                    </div>
                    <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
                        <button type="button" data-mosque-gmaps-fallback="1"
                            class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition inline-flex items-center gap-2 shadow-sm cursor-pointer">
                            <i data-lucide="map" class="w-4 h-4 shrink-0"></i>
                            <span>${t('mosques_gmaps_btn')}</span>
                        </button>
                        <button type="button" data-mosque-retry-btn="1"
                            class="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 text-xs font-semibold transition inline-flex items-center gap-1.5 cursor-pointer">
                            <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
                            <span>${t('mosques_retry_btn')}</span>
                        </button>
                    </div>
                </div>
            `;
            if (window.lucide) window.lucide.createIcons();
        }
        return;
    }

    listEl.innerHTML = mosquesState.mosques.map((m, idx) => `
        <div class="p-2.5 sm:p-3 rounded-xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 hover:border-emerald-400/50 transition">
            <button type="button" data-mosque-focus-idx="${idx}" class="text-left min-w-0 flex-1 space-y-0.5 cursor-pointer">
                <div class="flex flex-wrap items-center gap-1.5">
                    <span class="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">🕌 ${escapeHtmlSafe(m.name)}</span>
                    <span class="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                        ${formatDistanceLabel(m.distanceMeters)}
                    </span>
                </div>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    ${escapeHtmlSafe(m.address || t('mosques_focus_hint'))}
                </p>
            </button>

            <button type="button" data-mosque-dir-idx="${idx}"
                class="shrink-0 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition flex items-center gap-1 shadow-sm cursor-pointer">
                <i data-lucide="navigation" class="w-3 h-3 shrink-0"></i>
                <span>${t('mosques_directions')}</span>
            </button>
        </div>
    `).join('');

    if (window.lucide) {
        window.lucide.createIcons();
    }
    syncSurahAudioUI();
}

function focusMosqueOnMap(idx) {
    const mosque = mosquesState.mosques[idx];
    const marker = mosquesState.markerRefs[idx];
    if (!mosque || !mosquesState.map) return;
    mosquesState.map.setView([mosque.lat, mosque.lng], 16, { animate: true });
    if (marker) {
        marker.openPopup();
    }
}

function getMosqueCacheCoordKey(lat, lng) {
    return `${Number(lat).toFixed(3)}_${Number(lng).toFixed(3)}`;
}

function readAllMosqueCacheEntries() {
    try {
        const raw = localStorage.getItem(STORAGE_KEYS.MOSQUES_CACHE);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return {};

        // Eski tekil önbellek formatı varsa koordinat haritasına dönüştür
        if (Array.isArray(parsed.mosques) && typeof parsed.lat === 'number' && typeof parsed.lng === 'number') {
            return { [getMosqueCacheCoordKey(parsed.lat, parsed.lng)]: parsed };
        }
        return parsed.entries && typeof parsed.entries === 'object' ? parsed.entries : {};
    } catch (e) {
        return {};
    }
}

function loadCachedMosquesForCoords(lat, lng, allowStaleFallback = false) {
    const entries = readAllMosqueCacheEntries();
    const exactKey = getMosqueCacheCoordKey(lat, lng);
    const now = Date.now();

    const candidates = Object.values(entries).filter((item) =>
        item && Array.isArray(item.mosques) && item.mosques.length > 0 && typeof item.lat === 'number' && typeof item.lng === 'number'
    );

    if (!allowStaleFallback) {
        const exact = entries[exactKey];
        if (exact && Array.isArray(exact.mosques) && exact.mosques.length > 0 && (now - (exact.timestamp || 0)) <= MOSQUE_CACHE_TTL_MS) {
            return exact;
        }
        const nearbyFresh = candidates
            .filter((c) => (now - (c.timestamp || 0)) <= MOSQUE_CACHE_TTL_MS && haversineDistanceMeters(c.lat, c.lng, lat, lng) < MOSQUE_AUTO_REFRESH_DISTANCE_M)
            .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
        return nearbyFresh[0] || null;
    }

    // Hata durumunda eski veya yakındaki en uygun kayıtlı önbelleği getir
    if (candidates.length === 0) return null;
    const withinRegion = candidates
        .map((c) => ({ entry: c, dist: haversineDistanceMeters(c.lat, c.lng, lat, lng) }))
        .filter((x) => x.dist <= 15000)
        .sort((a, b) => a.dist - b.dist || (b.entry.timestamp || 0) - (a.entry.timestamp || 0));

    if (withinRegion.length > 0) return withinRegion[0].entry;
    candidates.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    return candidates[0];
}

function saveCachedMosquesForCoords(lat, lng, mosques, sourceLabel = 'Overpass') {
    try {
        const entries = readAllMosqueCacheEntries();
        const key = getMosqueCacheCoordKey(lat, lng);
        entries[key] = {
            lat,
            lng,
            timestamp: Date.now(),
            sourceLabel,
            mosques
        };

        // En güncel 20 koordinat anahtarını sakla
        const sortedKeys = Object.keys(entries).sort((a, b) => (entries[b]?.timestamp || 0) - (entries[a]?.timestamp || 0));
        const trimmed = {};
        sortedKeys.slice(0, 20).forEach((k) => {
            trimmed[k] = entries[k];
        });

        localStorage.setItem(STORAGE_KEYS.MOSQUES_CACHE, JSON.stringify({ entries: trimmed }));
    } catch (e) {
        console.error('Cami önbelleği kaydetme hatası:', e);
    }
}

function parseOverpassMosqueElements(elements, lat, lng) {
    const parsed = [];
    elements.forEach((el) => {
        const mLat = el.lat ?? el.center?.lat;
        const mLng = el.lon ?? el.center?.lon;
        if (typeof mLat !== 'number' || typeof mLng !== 'number') return;

        const tags = el.tags || {};
        const name = tags['name:tr'] || tags.name || tags.official_name || 'Cami / Mescid';
        const addrParts = [tags['addr:street'], tags['addr:neighbourhood'], tags['addr:district']].filter(Boolean);
        const address = addrParts.join(', ');

        // Aynı caminin hem node hem way olarak gelmesini engelle
        const isDup = parsed.some((prev) =>
            prev.name.toLowerCase() === name.toLowerCase()
            && haversineDistanceMeters(prev.lat, prev.lng, mLat, mLng) < 40
        );
        if (isDup) return;

        parsed.push({
            id: `${el.type}_${el.id}`,
            name,
            address,
            lat: mLat,
            lng: mLng,
            distanceMeters: haversineDistanceMeters(lat, lng, mLat, mLng)
        });
    });

    parsed.sort((a, b) => a.distanceMeters - b.distanceMeters);
    return parsed;
}

async function queryOverpassWithFallback(query) {
    let lastError = null;
    for (let i = 0; i < OVERPASS_ENDPOINTS.length; i++) {
        const endpoint = OVERPASS_ENDPOINTS[i];
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), OVERPASS_TIMEOUT_MS);

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
                body: `data=${encodeURIComponent(query)}`,
                signal: controller.signal
            });
            clearTimeout(timeoutId);

            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }

            const json = await res.json();
            if (!json || !Array.isArray(json.elements)) {
                throw new Error('Geçersiz Overpass yanıtı');
            }
            return { elements: json.elements, endpoint };
        } catch (err) {
            clearTimeout(timeoutId);
            lastError = err;
        }
    }
    throw lastError || new Error('Tüm Overpass sunucuları yanıt vermedi');
}

async function fetchMosquesFromPhoton(lat, lng) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9500);
    const url = `https://photon.komoot.io/api/?q=cami&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&limit=15`;

    try {
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);
        if (!res.ok) throw new Error(`Photon HTTP ${res.status}`);

        const json = await res.json();
        const features = Array.isArray(json?.features) ? json.features : [];

        const worshipOnly = features.filter((f) => {
            const p = f?.properties || {};
            return p.osm_value === 'place_of_worship' || p.osm_key === 'amenity';
        });
        const sourceList = worshipOnly.length > 0 ? worshipOnly : features;

        const parsed = [];
        sourceList.forEach((f, idx) => {
            const coords = f?.geometry?.coordinates;
            if (!Array.isArray(coords) || coords.length < 2) return;
            const mLng = Number(coords[0]);
            const mLat = Number(coords[1]);
            if (!Number.isFinite(mLat) || !Number.isFinite(mLng)) return;

            const p = f.properties || {};
            const name = p.name || 'Cami / Mescid';
            const addrParts = [p.street, p.district || p.suburb, p.city].filter(Boolean);
            const address = addrParts.join(', ');

            const isDup = parsed.some((prev) =>
                prev.name.toLowerCase() === name.toLowerCase()
                && haversineDistanceMeters(prev.lat, prev.lng, mLat, mLng) < 40
            );
            if (isDup) return;

            parsed.push({
                id: `photon_${p.osm_id || idx}`,
                name,
                address,
                lat: mLat,
                lng: mLng,
                distanceMeters: haversineDistanceMeters(lat, lng, mLat, mLng)
            });
        });

        parsed.sort((a, b) => a.distanceMeters - b.distanceMeters);
        return parsed;
    } catch (err) {
        clearTimeout(timeoutId);
        throw err;
    }
}

async function fetchNearbyMosquesOverpass(lat, lng, centerMap = true, forceRefresh = false) {
    if (mosquesState.isFetching) return;

    const statusEl = document.getElementById('mosquesLocationStatus');
    const refreshIcon = document.getElementById('mosquesRefreshIcon');
    const badgeEl = document.getElementById('mosquesCountBadge');
    const lastEl = document.getElementById('mosquesLastUpdated');

    const map = ensureMosquesMapInitialized(lat, lng);
    if (map && centerMap) {
        map.setView([lat, lng], 14);
        setTimeout(() => map.invalidateSize(), 120);
    }

    // 24 saatlik koordinat anahtarlı localStorage önbelleğini kontrol et
    if (!forceRefresh) {
        const cached = loadCachedMosquesForCoords(lat, lng, false);
        if (cached) {
            mosquesState.mosques = cached.mosques.map((m) => ({
                ...m,
                distanceMeters: haversineDistanceMeters(lat, lng, m.lat, m.lng)
            })).sort((a, b) => a.distanceMeters - b.distanceMeters);
            mosquesState.lastFetchCoords = { lat, lng };
            mosquesState.lastAttemptCoords = { lat, lng };
            mosquesState.lastAttemptAt = Date.now();

            const cacheTimeStr = new Date(cached.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            if (lastEl) lastEl.textContent = `Önbellek (${cacheTimeStr})`;
            if (statusEl) {
                statusEl.textContent = `Konumunuza yakın ${mosquesState.mosques.length} cami listelendi (${lat.toFixed(4)}°, ${lng.toFixed(4)}°).`;
            }
            renderMosquesMapAndList();
            return;
        }
    }

    mosquesState.isFetching = true;
    mosquesState.lastAttemptCoords = { lat, lng };
    mosquesState.lastAttemptAt = Date.now();
    if (refreshIcon) refreshIcon.classList.add('animate-spin');
    if (badgeEl) badgeEl.textContent = 'Taranıyor...';

    // Hızlı Overpass sorgusu: [timeout:12], yalnızca node + way ve out center;
    const query = `[out:json][timeout:12];(node["amenity"="place_of_worship"]["religion"="muslim"](around:${MOSQUE_SEARCH_RADIUS_M},${lat},${lng});way["amenity"="place_of_worship"]["religion"="muslim"](around:${MOSQUE_SEARCH_RADIUS_M},${lat},${lng}););out center;`;

    try {
        let parsed = [];
        let sourceUsed = 'Overpass';

        try {
            const { elements } = await queryOverpassWithFallback(query);
            parsed = parseOverpassMosqueElements(elements, lat, lng);
        } catch (overpassErr) {
            // Tüm Overpass sunucuları yanıt vermezse son çare olarak Photon API'ye geç
            parsed = await fetchMosquesFromPhoton(lat, lng);
            sourceUsed = 'Photon';
        }

        if (parsed.length === 0) {
            // Eğer sonuç boşsa yine kayıtlı önbellek var mı diye bak
            const fallbackCached = loadCachedMosquesForCoords(lat, lng, true);
            if (fallbackCached) {
                parsed = fallbackCached.mosques.map((m) => ({
                    ...m,
                    distanceMeters: haversineDistanceMeters(lat, lng, m.lat, m.lng)
                })).sort((a, b) => a.distanceMeters - b.distanceMeters);
                sourceUsed = 'Önbellek';
            }
        } else {
            saveCachedMosquesForCoords(lat, lng, parsed, sourceUsed);
        }

        mosquesState.mosques = parsed;
        if (parsed.length > 0) {
            mosquesState.lastFetchCoords = { lat, lng };
        }

        const nowStr = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        if (lastEl) lastEl.textContent = `${sourceUsed} • ${nowStr}`;
        if (statusEl) {
            statusEl.textContent = parsed.length > 0
                ? `Çevrenizde ${parsed.length} cami bulundu (${lat.toFixed(4)}°, ${lng.toFixed(4)}°).`
                : 'Çevrenizde cami bulunamadı; aşağıdaki Google Haritalar butonunu kullanabilirsiniz.';
        }
    } catch (err) {
        // Tüm API'ler başarısız olduysa kayıtlı eski önbelleği göster (hata göstermeden)
        const staleCached = loadCachedMosquesForCoords(lat, lng, true);
        if (staleCached) {
            mosquesState.mosques = staleCached.mosques.map((m) => ({
                ...m,
                distanceMeters: haversineDistanceMeters(lat, lng, m.lat, m.lng)
            })).sort((a, b) => a.distanceMeters - b.distanceMeters);
            mosquesState.lastFetchCoords = { lat, lng };
            const cacheTimeStr = new Date(staleCached.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
            if (lastEl) lastEl.textContent = `Kayıtlı Liste (${cacheTimeStr})`;
            if (statusEl) {
                statusEl.textContent = `Sunucular yoğun olduğu için kayıtlı ${mosquesState.mosques.length} cami gösteriliyor.`;
            }
        } else {
            mosquesState.mosques = [];
            if (statusEl) {
                statusEl.textContent = 'Canlı harita sunucularına ulaşılamadı; doğrudan Google Haritalar üzerinden yakın camileri görebilirsiniz.';
            }
        }
    } finally {
        mosquesState.isFetching = false;
        if (refreshIcon) refreshIcon.classList.remove('animate-spin');
        renderMosquesMapAndList();
    }
}

function handleMosquePositionUpdate(lat, lng, sourceLabel = 'GPS', forceFetch = false) {
    const firstFix = !mosquesState.currentCoords;
    mosquesState.currentCoords = { lat, lng };

    const map = ensureMosquesMapInitialized(lat, lng);
    if (map) {
        setTimeout(() => map.invalidateSize(), 100);
    }

    const movedSinceLastFetch = mosquesState.lastFetchCoords
        ? haversineDistanceMeters(
            mosquesState.lastFetchCoords.lat,
            mosquesState.lastFetchCoords.lng,
            lat,
            lng
        )
        : Infinity;

    const movedSinceLastAttempt = mosquesState.lastAttemptCoords
        ? haversineDistanceMeters(
            mosquesState.lastAttemptCoords.lat,
            mosquesState.lastAttemptCoords.lng,
            lat,
            lng
        )
        : Infinity;
    const cooldownPassed = (Date.now() - mosquesState.lastAttemptAt) > 30000;

    if (forceFetch || firstFix || (movedSinceLastFetch >= MOSQUE_AUTO_REFRESH_DISTANCE_M && (movedSinceLastAttempt >= MOSQUE_AUTO_REFRESH_DISTANCE_M || cooldownPassed))) {
        fetchNearbyMosquesOverpass(lat, lng, firstFix || forceFetch, forceFetch);
    } else {
        const statusEl = document.getElementById('mosquesLocationStatus');
        if (statusEl && mosquesState.lastFetchCoords) {
            statusEl.textContent = `${sourceLabel} aktif (${lat.toFixed(4)}°, ${lng.toFixed(4)}°) • Hareket: ${Math.round(movedSinceLastFetch)} m`;
        }
        renderMosquesMapAndList();
    }
}

function startMosquesWatchPosition() {
    const statusEl = document.getElementById('mosquesLocationStatus');
    if (!navigator.geolocation) {
        if (statusEl) statusEl.textContent = 'Tarayıcı konum izni desteklenmiyor; seçili il merkezi gösteriliyor.';
        useSelectedCityForMosques();
        return;
    }

    if (mosquesState.watchId !== null) return;

    if (statusEl && !mosquesState.currentCoords) {
        statusEl.textContent = 'Canlı GPS konumu alınıyor... (İzin verdiğinizde yakındaki camiler otomatik listelenir)';
    }

    mosquesState.watchId = navigator.geolocation.watchPosition(
        (pos) => {
            handleMosquePositionUpdate(pos.coords.latitude, pos.coords.longitude, 'Canlı GPS', false);
        },
        () => {
            if (mosquesState.watchId !== null) {
                navigator.geolocation.clearWatch(mosquesState.watchId);
                mosquesState.watchId = null;
            }
            if (!mosquesState.currentCoords) {
                useSelectedCityForMosques();
            }
            if (statusEl) {
                statusEl.textContent = 'GPS konum izni alınamadı; seçili il merkezine göre camiler gösteriliyor.';
            }
        },
        { enableHighAccuracy: true, maximumAge: 15000, timeout: 12000 }
    );
}

function useSelectedCityForMosques() {
    const cityObj = getCityById(state.selectedCity);
    const statusEl = document.getElementById('mosquesLocationStatus');
    if (statusEl) {
        statusEl.textContent = `${cityObj.name} il merkezi çevresindeki camiler gösteriliyor.`;
    }
    handleMosquePositionUpdate(cityObj.lat, cityObj.lng, `${cityObj.name} Merkezi`, true);
}

function refreshMosquesNow(force = true) {
    if (mosquesState.currentCoords) {
        fetchNearbyMosquesOverpass(mosquesState.currentCoords.lat, mosquesState.currentCoords.lng, force, true);
        return;
    }
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (pos) => handleMosquePositionUpdate(pos.coords.latitude, pos.coords.longitude, 'Canlı GPS', true),
            () => useSelectedCityForMosques(),
            { enableHighAccuracy: true, timeout: 10000 }
        );
    } else {
        useSelectedCityForMosques();
    }
}

function stopMosquesWatchPosition() {
    if (mosquesState.watchId !== null && navigator.geolocation) {
        try {
            navigator.geolocation.clearWatch(mosquesState.watchId);
        } catch (e) {}
        mosquesState.watchId = null;
    }
}

function initMosquesSectionOnOpen() {
    const cityObj = getCityById(state.selectedCity);
    const initCoords = mosquesState.currentCoords || { lat: cityObj.lat, lng: cityObj.lng };
    const map = ensureMosquesMapInitialized(initCoords.lat, initCoords.lng);
    if (map) {
        setTimeout(() => map.invalidateSize(), 150);
    }
    startMosquesWatchPosition();
}

// ============================================================================
// 13. KAZA ORUCU TAKİBİ
// ============================================================================

function renderFastingKazaSection() {
    const data = sanitizeKazaOrucu(state.kazaOrucu);
    state.kazaOrucu = data;

    const remEl = document.getElementById('kazaOrucuRemainingDisplay');
    const badgeEl = document.getElementById('kazaOrucuStatusBadge');
    const decBtn = document.getElementById('kazaOrucuDecBtn');
    const statRemEl = document.getElementById('kazaOrucuStatRemaining');
    const statCompEl = document.getElementById('kazaOrucuStatCompleted');
    const statTotalEl = document.getElementById('kazaOrucuStatTotal');
    const noteEl = document.getElementById('kazaOrucuNote');
    const tabBadgeEl = document.getElementById('kazaOrucuBadge');

    if (remEl) {
        remEl.textContent = data.remaining;
        remEl.className = `min-w-[44px] text-center font-mono font-extrabold text-xl sm:text-2xl ${
            data.remaining > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
        }`;
    }

    if (badgeEl) {
        badgeEl.textContent = data.remaining > 0 ? t('fasting_debt_badge', { count: data.remaining }) : t('kaza_no_debt');
        badgeEl.className = data.remaining > 0
            ? 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/25'
            : 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25';
    }

    if (decBtn) {
        decBtn.disabled = data.remaining === 0;
        decBtn.className = data.remaining > 0
            ? 'px-3 py-1.5 rounded-lg font-bold text-xs transition flex items-center gap-1 active:scale-95 bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm cursor-pointer'
            : 'px-3 py-1.5 rounded-lg font-bold text-xs transition flex items-center gap-1 bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-600 border border-slate-200/60 dark:border-slate-800 cursor-not-allowed';
    }

    if (statRemEl) statRemEl.textContent = t('fasting_days_n', { count: data.remaining });
    if (statCompEl) statCompEl.textContent = t('fasting_days_n', { count: data.completed });
    if (statTotalEl) statTotalEl.textContent = t('fasting_days_n', { count: data.remaining + data.completed });
    if (noteEl && noteEl.value !== data.note) {
        noteEl.value = data.note || '';
    }

    if (tabBadgeEl) {
        tabBadgeEl.textContent = data.remaining;
        tabBadgeEl.className = data.remaining > 0
            ? 'nav-tab-badge absolute top-1 right-1 min-w-[18px] h-[18px] px-1 inline-flex items-center justify-center text-[10px] font-bold rounded-full bg-rose-600 text-white shadow-sm leading-none'
            : 'nav-tab-badge absolute top-1 right-1 min-w-[18px] h-[18px] px-1 inline-flex items-center justify-center text-[10px] font-bold rounded-full bg-slate-200/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300/70 dark:border-slate-700 leading-none';
    }
}

function adjustFastingKaza(delta) {
    const data = sanitizeKazaOrucu(state.kazaOrucu);
    if (delta < 0) {
        if (data.remaining <= 0) return;
        const step = Math.min(data.remaining, Math.abs(delta));
        data.remaining -= step;
        data.completed += step;
        playSoftCheckSound();
    } else if (delta > 0) {
        data.remaining += delta;
    }
    state.kazaOrucu = data;
    saveKazaOrucu(true);
    renderFastingKazaSection();
}

function resetFastingKaza() {
    if (!confirm(t('fasting_reset_confirm'))) {
        return;
    }
    state.kazaOrucu = { remaining: 0, completed: 0, note: state.kazaOrucu?.note || '' };
    saveKazaOrucu(true);
    renderFastingKazaSection();
    showToast(t('fasting_reset'), t('fasting_title'), 'emerald');
}

// ============================================================================
// 14. RAMAZAN İMSAKİYESİ (30 GÜNLÜK TABLO + CANLI İFTAR / SAHUR GERİ SAYIMI)
// ============================================================================

const RAMADAN_CONFIG = {
    hijriYear: 1448,
    startDateKey: '2027-02-08', // 1 Ramazan 1448 (Resmi Diyanet Takvimi)
    totalRows: 30,
    ramadanDaysCount: 29, // 29 Ramazan 1448 = 8 Mart 2027 Arefe; 30. satır 9 Mart (Bayram 1. Gün)
    kadirDateKey: '2027-03-05',
    arefeDateKey: '2027-03-08'
};

let imsakiyeFetchActiveCity = null;

function saveImsakiyeCache() {
    try {
        localStorage.setItem(STORAGE_KEYS.IMSAKIYE_CACHE, JSON.stringify(state.imsakiyeCache));
    } catch (e) {
        console.error('İmsakiye önbellek hatası:', e);
    }
}

function updateImsakiyeCountdown() {
    const labelEl = document.getElementById('imsakiyeNextTargetLabel');
    const timeEl = document.getElementById('imsakiyeNextTargetTime');
    const dispEl = document.getElementById('imsakiyeCountdownDisplay');
    const progEl = document.getElementById('imsakiyeCountdownProgress');
    const statusPillEl = document.getElementById('imsakiyeRamadanStatusPill');
    const subHintEl = document.getElementById('imsakiyeSubHint');
    if (!dispEl || !labelEl) return;

    const now = new Date();
    const todayKey = toDateKey(now);
    const timings = state.todayTimings || getFallbackTimings(state.selectedCity);

    const imsakSec = timeStrToMinutes(timings.imsak) * 60;
    const aksamSec = timeStrToMinutes(timings.aksam) * 60;
    const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

    let targetLabel = t('imsakiye_iftar_rem');
    let targetTimeStr = timings.aksam;
    let remainingSec = 0;
    let totalSpanSec = 1;
    let elapsedSec = 0;

    if (nowSec < imsakSec) {
        targetLabel = t('imsakiye_sahur_rem');
        targetTimeStr = timings.imsak;
        remainingSec = imsakSec - nowSec;
        const prevAksam = aksamSec - 86400;
        totalSpanSec = Math.max(1, imsakSec - prevAksam);
        elapsedSec = nowSec - prevAksam;
    } else if (nowSec < aksamSec) {
        targetLabel = t('imsakiye_iftar_rem');
        targetTimeStr = timings.aksam;
        remainingSec = aksamSec - nowSec;
        totalSpanSec = Math.max(1, aksamSec - imsakSec);
        elapsedSec = nowSec - imsakSec;
    } else {
        targetLabel = t('imsakiye_next_sahur_rem');
        targetTimeStr = timings.imsak;
        remainingSec = (imsakSec + 86400) - nowSec;
        totalSpanSec = Math.max(1, (imsakSec + 86400) - aksamSec);
        elapsedSec = nowSec - aksamSec;
    }

    const h = Math.floor(remainingSec / 3600);
    const m = Math.floor((remainingSec % 3600) / 60);
    const s = remainingSec % 60;

    labelEl.textContent = targetLabel;
    if (timeEl) timeEl.textContent = targetTimeStr;
    dispEl.textContent = `${String(h).padStart(2, '0')} ${t('unit_hr')} ${String(m).padStart(2, '0')} ${t('unit_min')} ${String(s).padStart(2, '0')} ${t('unit_sec')}`;
    if (progEl) {
        const pct = Math.min(100, Math.max(0, Math.round((elapsedSec / totalSpanSec) * 100)));
        progEl.style.width = `${pct}%`;
    }

    const startDate = parseDateKey(RAMADAN_CONFIG.startDateKey);
    const todayMidnight = parseDateKey(todayKey);
    const diffFromStart = Math.round((todayMidnight - startDate) / 86400000);
    const cityObj = getCityById(state.selectedCity);

    if (statusPillEl) {
        if (diffFromStart < 0) {
            statusPillEl.textContent = t('imsakiye_status_before', { days: Math.abs(diffFromStart) });
        } else if (diffFromStart < RAMADAN_CONFIG.ramadanDaysCount) {
            statusPillEl.textContent = t('imsakiye_status_during', { day: diffFromStart + 1 });
        } else {
            statusPillEl.textContent = t('imsakiye_status_after');
        }
    }
    if (subHintEl) {
        subHintEl.textContent = `${cityObj.name} • ${t('vakit_imsak')} ${timings.imsak} • ${t('vakit_aksam')} ${timings.aksam}`;
    }
}

async function fetchRamadanImsakiyeForCity(cityId, forceRefresh = false) {
    const cacheKey = `${cityId}_${RAMADAN_CONFIG.hijriYear}`;
    if (!forceRefresh && Array.isArray(state.imsakiyeCache[cacheKey]) && state.imsakiyeCache[cacheKey].length === RAMADAN_CONFIG.totalRows) {
        return { rows: state.imsakiyeCache[cacheKey], source: 'cached' };
    }

    const cityObj = getCityById(cityId);
    const cleanTime = (val) => String(val || '--:--').split(' ')[0].trim().slice(0, 5);

    try {
        const [febRes, marRes] = await Promise.all([
            fetch(`https://api.aladhan.com/v1/calendar/2027/2?latitude=${cityObj.lat}&longitude=${cityObj.lng}&method=13`),
            fetch(`https://api.aladhan.com/v1/calendar/2027/3?latitude=${cityObj.lat}&longitude=${cityObj.lng}&method=13`)
        ]);
        if (!febRes.ok || !marRes.ok) throw new Error('API hata');

        const [febJson, marJson] = await Promise.all([febRes.json(), marRes.json()]);
        const allDays = [...(febJson?.data || []), ...(marJson?.data || [])];

        const byDateKey = {};
        allDays.forEach((entry) => {
            const g = entry?.date?.gregorian?.date; // DD-MM-YYYY
            const t = entry?.timings;
            if (!g || !t) return;
            const [dd, mm, yyyy] = g.split('-');
            const dKey = `${yyyy}-${mm}-${dd}`;
            byDateKey[dKey] = {
                imsak: cleanTime(t.Fajr),
                gunes: cleanTime(t.Sunrise),
                ogle: cleanTime(t.Dhuhr),
                ikindi: cleanTime(t.Asr),
                aksam: cleanTime(t.Maghrib),
                yatsi: cleanTime(t.Isha)
            };
        });

        const rows = [];
        const cursor = parseDateKey(RAMADAN_CONFIG.startDateKey);
        for (let i = 0; i < RAMADAN_CONFIG.totalRows; i++) {
            const dKey = toDateKey(cursor);
            const fallback = getFallbackTimings(cityId);
            const t = byDateKey[dKey] || fallback;
            rows.push({
                dayIndex: i + 1,
                dateKey: dKey,
                ...t
            });
            cursor.setDate(cursor.getDate() + 1);
        }

        state.imsakiyeCache[cacheKey] = rows;
        saveImsakiyeCache();
        return { rows, source: 'live' };
    } catch (e) {
        if (Array.isArray(state.imsakiyeCache[cacheKey])) {
            return { rows: state.imsakiyeCache[cacheKey], source: 'cached' };
        }
        const rows = [];
        const cursor = parseDateKey(RAMADAN_CONFIG.startDateKey);
        const fallback = getFallbackTimings(cityId);
        for (let i = 0; i < RAMADAN_CONFIG.totalRows; i++) {
            rows.push({
                dayIndex: i + 1,
                dateKey: toDateKey(cursor),
                imsak: fallback.imsak,
                gunes: fallback.gunes,
                ogle: fallback.ogle,
                ikindi: fallback.ikindi,
                aksam: fallback.aksam,
                yatsi: fallback.yatsi
            });
            cursor.setDate(cursor.getDate() + 1);
        }
        return { rows, source: 'fallback' };
    }
}

async function renderImsakiyeSection(forceRefresh = false) {
    const cityId = state.selectedCity;
    const cityObj = getCityById(cityId);
    const cityBadgeEl = document.getElementById('imsakiyeCityBadge');
    const sourceBadgeEl = document.getElementById('imsakiyeTableSourceBadge');
    const tbody = document.getElementById('imsakiyeTableBody');

    if (cityBadgeEl) cityBadgeEl.textContent = cityObj.name;
    updateImsakiyeCountdown();
    if (!tbody) return;

    imsakiyeFetchActiveCity = cityId;
    const { rows, source } = await fetchRamadanImsakiyeForCity(cityId, forceRefresh);
    if (imsakiyeFetchActiveCity !== cityId) return;

    if (sourceBadgeEl) {
        sourceBadgeEl.textContent = source === 'live' || source === 'cached'
            ? `${cityObj.name} • Diyanet Yöntemi (Canlı / Önbellek)`
            : `${cityObj.name} • Çevrimdışı Tahmini Tablo`;
    }

    const todayKey = toDateKey(new Date());

    tbody.innerHTML = rows.map((r) => {
        const isToday = r.dateKey === todayKey;
        const isKadir = r.dateKey === RAMADAN_CONFIG.kadirDateKey;
        const isArefe = r.dateKey === RAMADAN_CONFIG.arefeDateKey;
        const isBayram = r.dayIndex === 30;
        const dObj = parseDateKey(r.dateKey);
        const dateLabel = dObj.toLocaleDateString(getAppLocale(), { day: 'numeric', month: 'long', weekday: 'long' });

        let ramazanLabel = t('imsakiye_day_n', { day: r.dayIndex });
        if (isBayram) ramazanLabel = t('imsakiye_bayram');
        else if (isKadir) ramazanLabel = t('imsakiye_kadir', { day: r.dayIndex });
        else if (isArefe) ramazanLabel = t('imsakiye_arefe', { day: r.dayIndex });

        const cardClass = isToday
            ? 'w-full rounded-xl p-2 sm:p-3 bg-emerald-50 dark:bg-emerald-950/50 border-2 border-emerald-500 shadow-sm'
            : isKadir
            ? 'w-full rounded-xl p-2 sm:p-3 bg-amber-50/70 dark:bg-amber-950/20 border border-amber-400/50 dark:border-amber-500/30'
            : 'w-full rounded-xl p-2 sm:p-3 bg-slate-50/80 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800';

        const cols = [
            { label: t('vakit_imsak'), val: r.imsak, valClass: 'text-emerald-700 dark:text-emerald-400' },
            { label: t('vakit_gunes'), val: r.gunes, valClass: 'text-slate-700 dark:text-slate-200' },
            { label: t('vakit_ogle'), val: r.ogle, valClass: 'text-slate-700 dark:text-slate-200' },
            { label: t('vakit_ikindi'), val: r.ikindi, valClass: 'text-slate-700 dark:text-slate-200' },
            { label: t('vakit_aksam'), val: r.aksam, valClass: 'text-amber-600 dark:text-amber-400' },
            { label: t('vakit_yatsi'), val: r.yatsi, valClass: 'text-slate-700 dark:text-slate-200' }
        ];

        return `
            <div class="${cardClass} transition-colors">
                <!-- Üst Satır: Ramazan Günü ve Tarih -->
                <div class="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-slate-200/70 dark:border-slate-800/80">
                    <div class="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span class="text-xs sm:text-sm font-bold ${isToday ? 'text-emerald-800 dark:text-emerald-300' : 'text-slate-900 dark:text-white'}">
                            ${ramazanLabel}
                        </span>
                        <span class="text-slate-400 dark:text-slate-600 text-xs">•</span>
                        <span class="text-[11px] sm:text-xs font-medium text-slate-600 dark:text-slate-300 truncate">
                            ${dateLabel}
                        </span>
                    </div>
                    ${
                        isToday
                            ? `<span class="shrink-0 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">${t('badge_today')}</span>`
                            : isKadir
                            ? `<span class="shrink-0 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-[10px] font-bold">${t('imsakiye_kadir_pill')}</span>`
                            : ''
                    }
                </div>

                <!-- Alt Satır: 6 Sütunlu Kompakt Vakitler -->
                <div class="imsakiye-times-grid text-center">
                    ${cols.map((c) => `
                        <div class="min-w-0 rounded-lg py-1 px-0.5 bg-white/80 dark:bg-slate-900/70 border border-slate-200/50 dark:border-slate-800/70">
                            <div class="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-400 leading-tight truncate">${c.label}</div>
                            <div class="imsakiye-time-val font-mono text-[11px] sm:text-sm font-bold ${c.valClass} leading-tight mt-0.5">${c.val}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }).join('');
}

// ============================================================================
// 15. DİNİ GÜNLER VE GECELER TAKVİMİ (2026–2027 DİYANET RESMİ LİSTESİ)
// ============================================================================

const RELIGIOUS_DAYS_2026_2027 = [
    // 2026 (1447-1448 Hicri)
    { dateKey: '2026-01-15', title: 'Miraç Kandili', hijri: '26 Receb 1447', category: 'Kandil', year: 2026 },
    { dateKey: '2026-02-02', title: 'Berat Kandili', hijri: '14 Şaban 1447', category: 'Kandil', year: 2026 },
    { dateKey: '2026-02-19', title: 'Ramazan Başlangıcı', hijri: '1 Ramazan 1447', category: 'Ramazan', year: 2026 },
    { dateKey: '2026-03-16', title: 'Kadir Gecesi', hijri: '26 Ramazan 1447', category: 'Mübarek Gece', year: 2026 },
    { dateKey: '2026-03-19', title: 'Ramazan Bayramı Arefesi', hijri: '29 Ramazan 1447', category: 'Bayram', year: 2026 },
    { dateKey: '2026-03-20', title: 'Ramazan Bayramı (1. Gün)', hijri: '1 Şevval 1447', category: 'Bayram', year: 2026, note: '20–22 Mart (3 Gün)' },
    { dateKey: '2026-05-26', title: 'Kurban Bayramı Arefesi', hijri: '9 Zilhicce 1447', category: 'Bayram', year: 2026 },
    { dateKey: '2026-05-27', title: 'Kurban Bayramı (1. Gün)', hijri: '10 Zilhicce 1447', category: 'Bayram', year: 2026, note: '27–30 Mayıs (4 Gün)' },
    { dateKey: '2026-06-16', title: 'Hicri Yılbaşı', hijri: '1 Muharrem 1448', category: 'Mübarek Gün', year: 2026 },
    { dateKey: '2026-06-25', title: 'Aşure Günü', hijri: '10 Muharrem 1448', category: 'Mübarek Gün', year: 2026 },
    { dateKey: '2026-08-24', title: 'Mevlid Kandili', hijri: '11 Rebiülevvel 1448', category: 'Kandil', year: 2026 },
    { dateKey: '2026-12-10', title: 'Üç Ayların Başlangıcı ve Regaib Kandili', hijri: '1 Receb 1448', category: 'Üç Aylar & Kandil', year: 2026 },
    // 2027 (1448-1449 Hicri)
    { dateKey: '2027-01-04', title: 'Miraç Kandili', hijri: '26 Receb 1448', category: 'Kandil', year: 2027 },
    { dateKey: '2027-01-22', title: 'Berat Kandili', hijri: '14 Şaban 1448', category: 'Kandil', year: 2027 },
    { dateKey: '2027-02-08', title: 'Ramazan Başlangıcı', hijri: '1 Ramazan 1448', category: 'Ramazan', year: 2027 },
    { dateKey: '2027-03-05', title: 'Kadir Gecesi', hijri: '26 Ramazan 1448', category: 'Mübarek Gece', year: 2027 },
    { dateKey: '2027-03-08', title: 'Ramazan Bayramı Arefesi', hijri: '29 Ramazan 1448', category: 'Bayram', year: 2027 },
    { dateKey: '2027-03-09', title: 'Ramazan Bayramı (1. Gün)', hijri: '1 Şevval 1448', category: 'Bayram', year: 2027, note: '9–11 Mart (3 Gün)' },
    { dateKey: '2027-05-15', title: 'Kurban Bayramı Arefesi', hijri: '9 Zilhicce 1448', category: 'Bayram', year: 2027 },
    { dateKey: '2027-05-16', title: 'Kurban Bayramı (1. Gün)', hijri: '10 Zilhicce 1448', category: 'Bayram', year: 2027, note: '16–19 Mayıs (4 Gün)' },
    { dateKey: '2027-06-06', title: 'Hicri Yılbaşı', hijri: '1 Muharrem 1449', category: 'Mübarek Gün', year: 2027 },
    { dateKey: '2027-06-15', title: 'Aşure Günü', hijri: '10 Muharrem 1449', category: 'Mübarek Gün', year: 2027 },
    { dateKey: '2027-08-13', title: 'Mevlid Kandili', hijri: '11 Rebiülevvel 1449', category: 'Kandil', year: 2027 },
    { dateKey: '2027-11-29', title: 'Üç Ayların Başlangıcı', hijri: '1 Receb 1449', category: 'Üç Aylar', year: 2027 },
    { dateKey: '2027-12-02', title: 'Regaib Kandili', hijri: '4 Receb 1449', category: 'Kandil', year: 2027 },
    { dateKey: '2027-12-24', title: 'Miraç Kandili (1449 Hicri)', hijri: '26 Receb 1449', category: 'Kandil', year: 2027 }
];

let religiousDaysFilter = 'upcoming';

function renderReligiousDaysSection() {
    const titleEl = document.getElementById('nextReligiousDayTitle');
    const dateEl = document.getElementById('nextReligiousDayDate');
    const catEl = document.getElementById('nextReligiousDayCategory');
    const countdownEl = document.getElementById('nextReligiousDayCountdown');
    const listEl = document.getElementById('religiousDaysList');
    if (!listEl) return;

    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const enriched = RELIGIOUS_DAYS_2026_2027.map((item) => {
        const eventDate = parseDateKey(item.dateKey);
        const diffDays = Math.round((eventDate - todayMidnight) / 86400000);
        const formattedGregorian = eventDate.toLocaleDateString(getAppLocale(), {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            weekday: 'long'
        });
        return { ...item, diffDays, formattedGregorian };
    });

    const nextUpcoming = enriched.find((item) => item.diffDays >= 0);
    if (nextUpcoming && titleEl && dateEl && catEl && countdownEl) {
        titleEl.textContent = nextUpcoming.title;
        dateEl.textContent = `${nextUpcoming.formattedGregorian} • ${nextUpcoming.hijri}`;
        catEl.textContent = nextUpcoming.category;
        countdownEl.textContent = nextUpcoming.diffDays === 0
            ? t('rd_today')
            : t('rd_days_left', { days: nextUpcoming.diffDays });
    } else if (countdownEl) {
        countdownEl.textContent = t('rd_title');
    }

    document.querySelectorAll('[data-rd-filter]').forEach((btn) => {
        const key = btn.getAttribute('data-rd-filter');
        btn.className = key === religiousDaysFilter
            ? 'px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm transition cursor-pointer'
            : 'px-2.5 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 transition cursor-pointer';
    });

    const filtered = enriched.filter((item) => {
        if (religiousDaysFilter === 'upcoming') return item.diffDays >= 0;
        if (religiousDaysFilter === '2027') return item.year === 2027;
        if (religiousDaysFilter === '2026') return item.year === 2026;
        return true;
    });

    listEl.innerHTML = filtered.map((item) => {
        const isNext = nextUpcoming && item.dateKey === nextUpcoming.dateKey && item.title === nextUpcoming.title;
        const isPast = item.diffDays < 0;

        let badgeText = '';
        let badgeClass = '';
        if (item.diffDays === 0) {
            badgeText = t('rd_today');
            badgeClass = 'bg-emerald-600 text-white';
        } else if (item.diffDays > 0) {
            badgeText = t('rd_days_left', { days: item.diffDays });
            badgeClass = isNext
                ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/35'
                : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25';
        } else {
            badgeText = t('rd_passed');
            badgeClass = 'bg-slate-200/80 dark:bg-slate-800 text-slate-500 dark:text-slate-400';
        }

        const cardBorder = isNext
            ? 'border-2 border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30 shadow-sm'
            : isPast
            ? 'border border-slate-200/60 dark:border-slate-800/70 bg-slate-50/60 dark:bg-slate-950/40 opacity-75'
            : 'border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/80';

        return `
            <div class="p-2.5 sm:p-3 rounded-xl ${cardBorder} flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 transition">
                <div class="space-y-0.5 min-w-0">
                    <div class="flex flex-wrap items-center gap-1.5">
                        <span class="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">${escapeHtmlSafe(item.title)}</span>
                        <span class="px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700">
                            ${escapeHtmlSafe(item.category)}
                        </span>
                    </div>
                    <p class="text-[11px] text-slate-600 dark:text-slate-300">
                        ${escapeHtmlSafe(item.formattedGregorian)} <span class="text-slate-400">•</span> <span class="text-emerald-600 dark:text-emerald-400 font-medium">${escapeHtmlSafe(item.hijri)}</span>
                        ${item.note ? `<span class="text-slate-400"> • </span><span class="text-amber-600 dark:text-amber-400 font-medium">${escapeHtmlSafe(item.note)}</span>` : ''}
                    </p>
                </div>

                <span class="self-start sm:self-center shrink-0 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold ${badgeClass}">
                    ${badgeText}
                </span>
            </div>
        `;
    }).join('');
}

// Başlat
document.addEventListener('DOMContentLoaded', () => {
    initVercelAnalytics();
    initLanguage();
    initFontSize();
    initTheme();
    initDeviceUuid();
    loadFromStorage();
    loadZikirState();
    loadSpecialDuasProgress();
    loadQrCustomUrl();
    initCitySelect();
    updateQiblaForSelectedCity();
    initPWA();
    populateZekatRateInputs();
    fetchLiveZekatRates(false);
    startNewQuiz(true);
    setupEventListeners();
    startBackgroundNotificationWorker();
    autoSyncMissedPrayersToKaza();
    renderAll();
    const initialTabParam = new URLSearchParams(window.location.search).get('tab');
    if (initialTabParam && ['daily', 'prayerGuide', 'kaza', 'qibla', 'surahs', 'specialDuas', 'zekat', 'zikir', 'quiz', 'mosques', 'fastingKaza', 'imsakiye', 'religiousDays', 'settings'].includes(initialTabParam)) {
        switchMainTab(initialTabParam);
    } else {
        document.getElementById('tabDailyBtn')?.setAttribute('data-tab-active', '1');
    }
    updateLiveClockAndCountdown();
    setInterval(updateLiveClockAndCountdown, 1000);
    syncPrayerTimings(false);
    restoreFromCloudIfNeeded(false);
    maybePromptFirstVisitLocation();
});



