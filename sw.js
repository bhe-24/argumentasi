const CACHE_NAME = 'arg-pwa-otomatis-v18';
const LATIHAN_DB = 'latihan-db';
const LATIHAN_STORE = 'kv';
const BG_CHANNEL_NAME = 'arg_latihan_bg';

const urlsToCache = [
    './',
    './manifest.json',
    './offline.html',
    './offline-core.js',
    './desktop-router.js',
    './desktop/',
    './desktop/shell/desktop-shell.css',
    './desktop/shell/desktop-shell.js',
    './animasi-menarik.gif',
    './icon-192.png',
    './icon-512.png',
    './badge-96.png',
    './notifikasi.js',
    './xp-core.js',
    './glass.css',
    './arena-bank.js',
    './arena-engine.js',
    './tour-guide.js',
    './assets/vendor/fa/css/all.min.css',
    './assets/vendor/fa/webfonts/fa-solid-900.woff2',
    './assets/vendor/fa/webfonts/fa-regular-400.woff2',
    './assets/vendor/fa/webfonts/fa-brands-400.woff2',
    './assets/identitas/card.png',
    './assets/identitas/icon_nama.png',
    './assets/identitas/icon_sekolah.png',
    './assets/identitas/icon_tgl.png',
    './assets/identitas/icon_setting.png',
    './assets/identitas/icon_keluar.png',
    './assets/identitas/icon_hapus.png',
    './assets/mascot/Happy.png',
    './assets/mascot/Oke.png',
    './assets/mascot/Confused.png',
    './assets/mascot/Annoyed.png',
    './assets/mascot/Sad.png',
    './assets/mascot/Sigh.png',
    './assets/panduan/Buku-Panduan-Argumentasi-App.pdf',
    './materi',
    './arena',
    './arena-fakta',
    './arena-struktur',
    './arena-logika',
    './arena-debat',
    './profil',
    './rapor',
    './hadiah',
    './notifikasi',
    './setting',
    './panduan-aplikasi',
    './teks',
    './artikel',
    './baca',
    './latihan',
    './handout',
    './koleksi-flipbook',
    './panduan',
    './class',
    './kreasi'
];

const CDN_HOSTS = [
    'cdn.tailwindcss.com',
    'cdnjs.cloudflare.com',
    'fonts.googleapis.com',
    'fonts.gstatic.com',
    'cdn.jsdelivr.net',
    'i.imgur.com',
    'www.gstatic.com'
];

async function putCacheSafe(cache, req, res) {
    if (!res || res.redirected) return;
    if (res.status === 200 || res.type === 'opaque') {
        try { await cache.put(req, res.clone()); } catch (_) {}
    }
}

function isStaticOrCdn(url) {
    if (CDN_HOSTS.some((h) => url.hostname === h || url.hostname.endsWith('.' + h))) return true;
    return /\.(css|js|png|jpg|jpeg|gif|webp|svg|ico|woff2?|ttf|pdf|json)$/i.test(url.pathname);
}

function fetchWithTimeout(req, ms) {
    return new Promise((resolve, reject) => {
        let settled = false;
        const timer = setTimeout(() => {
            if (!settled) { settled = true; reject(new Error('SW_NET_TIMEOUT')); }
        }, ms);
        fetch(req).then((res) => {
            if (!settled) { settled = true; clearTimeout(timer); resolve(res); }
        }, (err) => {
            if (!settled) { settled = true; clearTimeout(timer); reject(err); }
        });
    });
}

async function matchCachedPage(req, url) {
    const direct = await caches.match(req);
    if (direct && !direct.redirected) return direct;

    const noSearch = new URL(url.href);
    noSearch.search = '';
    const cachedNoSearch = await caches.match(noSearch.href);
    if (cachedNoSearch && !cachedNoSearch.redirected) return cachedNoSearch;

    if (noSearch.pathname === '/index.html' || noSearch.pathname.endsWith('/index.html')) {
        const isDeskIdx = noSearch.pathname.startsWith('/desktop/');
        const targetRoot = new URL(isDeskIdx ? '/desktop/' : '/', self.location.origin);
        const r = await caches.match(targetRoot.href);
        if (r && !r.redirected) return r;
    }

    if (noSearch.pathname.endsWith('.html')) {
        const cleanUrl = new URL(noSearch.href);
        cleanUrl.pathname = cleanUrl.pathname.slice(0, -5);
        const c = await caches.match(cleanUrl.href);
        if (c && !c.redirected) return c;
    } else {
        const htmlUrl = new URL(noSearch.href);
        htmlUrl.pathname = htmlUrl.pathname.replace(/\/$/, '') + '.html';
        const c = await caches.match(htmlUrl.href);
        if (c && !c.redirected) return c;
    }

    if (noSearch.pathname.startsWith('/desktop/') && noSearch.pathname !== '/desktop/' && noSearch.pathname !== '/desktop/index.html') {
        const stripped = noSearch.pathname.slice('/desktop'.length);
        const candidates = [stripped, stripped.replace(/\.html$/, ''), stripped.endsWith('.html') ? stripped : (stripped + '.html')];
        for (const p of candidates) {
            const u = new URL(p, self.location.origin);
            const c = await caches.match(u.href);
            if (c && !c.redirected) return c;
        }
    }

    const offlinePage = await caches.match(new URL('/offline.html', self.location.origin).href);
    if (offlinePage && !offlinePage.redirected) return offlinePage;

    const fallbackHome = await caches.match(new URL('/', self.location.origin).href);
    if (fallbackHome && !fallbackHome.redirected) return fallbackHome;

    return null;
}

// 1. Proses Install & Precache Seluruh Aset Offline Inti
self.addEventListener('install', (e) => {
    self.skipWaiting();
    e.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return Promise.all(
                urlsToCache.map((u) => {
                    const reqUrl = new URL(u, self.location.href).href;
                    return fetch(reqUrl, { cache: 'no-cache' })
                        .then((res) => putCacheSafe(cache, reqUrl, res))
                        .catch(() => {});
                })
            );
        })
    );
});

// 2. Proses Aktivasi & Bersih-bersih Cache Lama
self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim()).then(() => resumeLatihanQueueIfIdle())
    );
});

// 3. Strategi Offline-First Cerdas:
//    - Aset Statis & CDN: Stale-While-Revalidate (cepat & tetap jalan saat offline)
//    - Navigasi HTML: Network (timeout 3.5 dtk untuk sinyal buruk) -> Cache -> offline.html
self.addEventListener('fetch', (e) => {
    if (e.request.method !== 'GET') return;

    const url = new URL(e.request.url);
    if (
        (url.protocol !== 'http:' && url.protocol !== 'https:') ||
        url.pathname.startsWith('/api/') ||
        url.hostname.includes('firestore.googleapis.com') ||
        url.hostname.includes('identitytoolkit.googleapis.com') ||
        url.hostname.includes('securetoken.googleapis.com') ||
        url.pathname === '/admin' ||
        url.pathname.startsWith('/admin/') ||
        url.pathname === '/desktop/admin' ||
        url.pathname.startsWith('/desktop/admin/')
    ) {
        return;
    }

    if (e.request.mode === 'navigate' && url.origin === self.location.origin) {
        e.waitUntil(resumeLatihanQueueIfIdle());
    }

    if (e.request.mode !== 'navigate' && isStaticOrCdn(url)) {
        e.respondWith((async () => {
            const cache = await caches.open(CACHE_NAME);
            const cached = await cache.match(e.request);
            const netPromise = fetch(e.request)
                .then(async (res) => {
                    await putCacheSafe(cache, e.request, res);
                    return res;
                })
                .catch(() => null);

            if (cached && !cached.redirected) {
                if (e.waitUntil) e.waitUntil(netPromise);
                return cached;
            }
            const netRes = await netPromise;
            return netRes || Response.error();
        })());
        return;
    }

    e.respondWith(
        fetchWithTimeout(e.request, e.request.mode === 'navigate' ? 3500 : 6000)
            .then((response) => {
                if (response && (response.status === 200 || response.type === 'opaque') && !response.redirected) {
                    caches.open(CACHE_NAME).then((cache) => {
                        return putCacheSafe(cache, e.request, response);
                    }).catch(() => {});
                }
                return response;
            })
            .catch(async () => {
                if (e.request.mode === 'navigate' && url.origin === self.location.origin) {
                    const page = await matchCachedPage(e.request, url);
                    if (page) return page;
                }
                const cached = await caches.match(e.request);
                if (cached && !cached.redirected) return cached;
                return Response.error();
            })
    );
});

// 4. Penanganan Notifikasi Ponsel (PWA Push, Background Sync & Click Handler)
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    if (event.action === 'dismiss') return;

    const rawUrl = (event.notification.data && event.notification.data.url)
        ? event.notification.data.url
        : './notifikasi.html';
    const targetUrl = new URL(rawUrl, self.location.href).href;

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
            for (const client of clientList) {
                if (client.url && 'focus' in client) {
                    return client.focus().then(() => {
                        if ('navigate' in client) return client.navigate(targetUrl);
                    }).catch(() => {
                        if (clients.openWindow) return clients.openWindow(targetUrl);
                    });
                }
            }
            if (clients.openWindow) {
                return clients.openWindow(targetUrl);
            }
        })
    );
});

async function simpanKeSwInbox(item) {
    try {
        const list = (await idbRead('sw_bg_inbox')) || [];
        if (!list.some(x => x && x.id === item.id)) {
            list.unshift(item);
            if (list.length > 40) list.length = 40;
            await idbWrite('sw_bg_inbox', list);
        }
    } catch (e) {}
}

async function tampilkanOsNotifSw({ id, title, body, url = './notifikasi.html', category = 'pengumuman', renotify = false }) {
    if (!self.Notification || Notification.permission !== 'granted' || !self.registration || !self.registration.showNotification) {
        return false;
    }
    const delivered = (await idbRead('sw_delivered_ids')) || {};
    if (id && delivered[id] && !renotify) return false;
    if (id) {
        delivered[id] = Date.now();
        // Pangkas entri lama > 90 item agar ringan
        const keys = Object.keys(delivered);
        if (keys.length > 90) {
            keys.sort((a, b) => delivered[a] - delivered[b]).slice(0, keys.length - 80).forEach(k => delete delivered[k]);
        }
        await idbWrite('sw_delivered_ids', delivered);
    }

    await simpanKeSwInbox({
        id: id || ('sw_' + Date.now()),
        title,
        body,
        category,
        url: String(url || 'index.html').replace(/^\.\//, ''),
        read: false,
        createdAt: new Date().toISOString()
    });

    try {
        await self.registration.showNotification(title, {
            body,
            icon: '/icon-192.png',
            badge: '/badge-96.png',
            vibrate: [120, 60, 120],
            tag: id || ('arg_' + Date.now()),
            renotify: !!renotify,
            data: { url: url || './notifikasi.html', id, category },
            actions: [
                { action: 'open', title: 'Buka Sekarang' },
                { action: 'dismiss', title: 'Nanti' }
            ]
        });
        const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        clientsList.forEach(c => { try { c.postMessage({ type: 'NOTIF_RECEIVED', id }); } catch (_) {} });
        return true;
    } catch (e) {
        return false;
    }
}

// 4b. Web Push Standard (bekerja penuh bahkan saat aplikasi ditutup total)
self.addEventListener('push', (event) => {
    event.waitUntil((async () => {
        let data = {};
        try {
            data = event.data ? event.data.json() : {};
        } catch (e) {
            data = { title: 'Argumentasi App', body: event.data ? event.data.text() : 'Ada pembaruan baru untukmu!' };
        }
        await tampilkanOsNotifSw({
            id: data.id || ('push_' + Date.now()),
            title: data.title || 'Argumentasi App',
            body: data.body || 'Buka aplikasi untuk melihat informasi terbaru.',
            url: data.url || './notifikasi.html',
            category: data.category || 'pengumuman',
            renotify: true
        });
    })());
});

// 4c. Pengecekan Latar Belakang (Periodic Background Sync & Background Sync saat aplikasi ditutup)
async function cekNotifikasiLatarBelakang() {
    const now = new Date();
    const todayStr = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');

    // A. Cek siaran server baru (/api/notifikasi)
    try {
        const resp = await fetch('/api/notifikasi?limit=8', { cache: 'no-store' });
        if (resp && resp.ok) {
            const json = await resp.json().catch(() => null);
            if (json && json.success && Array.isArray(json.data)) {
                for (const item of json.data.slice(0, 3)) {
                    if (!item || !item.id || !item.title) continue;
                    await tampilkanOsNotifSw({
                        id: 'srv_' + item.id,
                        title: item.title,
                        body: item.body || '',
                        url: item.url ? ('./' + String(item.url).replace(/^\.\//, '')) : './notifikasi.html',
                        category: item.category || 'pengumuman'
                    });
                }
            }
        }
    } catch (e) {}

    // B. Cek jadwal & pencapaian siswa dari snapshot lokal (latihan siap lagi, kuota arena reset, streak, hadiah)
    try {
        const snap = await idbRead('sw_notif_snapshot');
        if (!snap || snap.enabled === false) return;
        const nama = snap.nama ? (snap.nama + ', ') : '';

        // 1. Latihan Harian 24 jam sudah bisa dikerjakan lagi
        if (snap.lastLatihanDate && snap.lastLatihanDate !== todayStr && snap.latihan !== false) {
            await tampilkanOsNotifSw({
                id: 'bg_latihan_ready_' + todayStr,
                title: '🎯 Latihan Harian Sudah Bisa Dikerjakan!',
                body: `${nama}paket soal penalaran hari ini sudah terbuka. Yuk kumpulkan XP & tingkatkan nilai rapormu!`,
                url: './latihan.html',
                category: 'latihan'
            });
        }

        // 2. Kuota XP Arena Argumen hari baru sudah penuh lagi
        if (snap.arenaCappedDate && snap.arenaCappedDate !== todayStr) {
            await tampilkanOsNotifSw({
                id: 'bg_arena_reset_' + todayStr,
                title: '⚡ Kuota 300 XP Arena Argumen Penuh Lagi!',
                body: `${nama}4 cabang permainan Arena Argumen siap dimainkan kembali hari ini dengan soal AI terbaru.`,
                url: './arena.html',
                category: 'latihan'
            });
        }

        // 3. Pengingat Bonus Harian & Streak agar tidak putus
        if (snap.streak > 0 && snap.lastBonusDate && snap.lastBonusDate !== todayStr) {
            await tampilkanOsNotifSw({
                id: 'bg_streak_keep_' + todayStr,
                title: `🔥 Jaga Streak ${snap.streak} Harimu!`,
                body: `${nama}klaim bonus XP harian hari ini agar streak tidak terputus dan makin dekat ke target hadiah!`,
                url: './hadiah.html',
                category: 'prestasi'
            });
        }

        // 4. Hadiah terbuka siap diklaim
        if (snap.unclaimedGiftId && snap.unclaimedGiftName) {
            await tampilkanOsNotifSw({
                id: 'bg_gift_ready_' + snap.unclaimedGiftId,
                title: `🎁 Selamat! ${snap.unclaimedGiftName} Terbuka!`,
                body: `${nama}XP kamu sudah mencapai target! Segera buka halaman Hadiah untuk klaim sebelum persediaan habis.`,
                url: './hadiah.html',
                category: 'prestasi'
            });
        }
    } catch (e) {}
}

self.addEventListener('periodicsync', (event) => {
    if (event.tag === 'arg-notif-sync') {
        event.waitUntil(cekNotifikasiLatarBelakang());
    }
});

self.addEventListener('sync', (event) => {
    if (event.tag === 'arg-notif-check') {
        event.waitUntil(cekNotifikasiLatarBelakang());
    }
});

/* =========================================================================
   5. ANTREAN LATAR BELAKANG PEMBUATAN SOAL LATIHAN (IndexedDB 'latihan-db')
   Tetap berjalan lancar walaupun siswa berpindah ke halaman lain!
   ========================================================================= */
let activeQueuePromise = null;

function openLatDb() {
    if (typeof indexedDB === 'undefined') return Promise.resolve(null);
    return new Promise((resolve) => {
        try {
            const req = indexedDB.open(LATIHAN_DB, 1);
            req.onupgradeneeded = () => {
                if (!req.result.objectStoreNames.contains(LATIHAN_STORE)) {
                    req.result.createObjectStore(LATIHAN_STORE);
                }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => resolve(null);
        } catch (e) {
            resolve(null);
        }
    });
}

async function idbRead(key) {
    const db = await openLatDb();
    if (!db) return null;
    return await new Promise((resolve) => {
        try {
            const tx = db.transaction(LATIHAN_STORE, 'readonly');
            const q = tx.objectStore(LATIHAN_STORE).get(key);
            q.onsuccess = () => resolve(q.result || null);
            q.onerror = () => resolve(null);
        } catch (e) {
            resolve(null);
        }
    });
}

async function idbWrite(key, val) {
    const db = await openLatDb();
    if (!db) return false;
    return await new Promise((resolve) => {
        try {
            const tx = db.transaction(LATIHAN_STORE, 'readwrite');
            tx.objectStore(LATIHAN_STORE).put(val, key);
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
            tx.onabort = () => resolve(false);
        } catch (e) {
            resolve(false);
        }
    });
}

async function mergePackAtomically(cycleKey, partial, fallbackSpin = null) {
    const db = await openLatDb();
    if (!db) return null;
    return await new Promise((resolve) => {
        try {
            const tx = db.transaction(LATIHAN_STORE, 'readwrite');
            const store = tx.objectStore(LATIHAN_STORE);
            const getReq = store.get('state');
            getReq.onsuccess = () => {
                const state = getReq.result && getReq.result.hari
                    ? getReq.result
                    : { v: 1, id: 'sw_' + Date.now(), u: Date.now(), hari: {} };
                if (!state.hari[cycleKey]) {
                    if (!fallbackSpin) return;
                    state.hari[cycleKey] = { spin: fallbackSpin, sesi: {}, hasil: {}, pack: {} };
                }
                const day = state.hari[cycleKey];
                day.pack = Object.assign({}, day.pack || {}, partial);
                state.u = Date.now();
                store.put(state, 'state');
            };
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
            tx.onabort = () => resolve(false);
        } catch (e) {
            resolve(false);
        }
    });
}

async function tryAcquireSwLock() {
    const db = await openLatDb();
    if (!db) return false;
    return await new Promise((resolve) => {
        let granted = false;
        try {
            const tx = db.transaction(LATIHAN_STORE, 'readwrite');
            const store = tx.objectStore(LATIHAN_STORE);
            const r = store.get('latihan_lock');
            r.onsuccess = () => {
                const cur = r.result;
                const now = Date.now();
                if (!cur || cur.owner === 'sw' || cur.expiresAt < now) {
                    granted = true;
                    store.put({ owner: 'sw', expiresAt: now + 26000 }, 'latihan_lock');
                }
            };
            tx.oncomplete = () => resolve(granted);
            tx.onerror = () => resolve(false);
            tx.onabort = () => resolve(false);
        } catch (e) {
            resolve(false);
        }
    });
}

async function releaseSwLock() {
    const cur = await idbRead('latihan_lock');
    if (cur && cur.owner === 'sw') {
        await idbWrite('latihan_lock', { owner: 'sw', expiresAt: 0 });
    }
}

async function broadcastLatihanEvent(type, payload) {
    const msg = Object.assign({ type }, payload);
    try {
        if (typeof BroadcastChannel !== 'undefined') {
            const ch = new BroadcastChannel(BG_CHANNEL_NAME);
            ch.postMessage(msg);
            ch.close();
        }
    } catch (e) {}
    try {
        if (self.clients && self.clients.matchAll) {
            const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
            list.forEach((c) => c.postMessage(msg));
        }
    } catch (e) {}
}

const STAGE_META = {
    prep:     { pct: 12, label: 'Membaca & menyaring materi PDF…' },
    pilgan_a: { pct: 28, label: 'Pacu jalur 1/5: Soal Pilihan Ganda (bagian 1)…' },
    pilgan_b: { pct: 46, label: 'Pacu jalur 2/5: Soal Pilihan Ganda HOTS…' },
    struktur: { pct: 64, label: 'Pacu jalur 3/5: Merancang Bedah Struktur…' },
    esai:     { pct: 80, label: 'Pacu jalur 4/5: Menyusun Esai Analitis…' },
    kritis:   { pct: 94, label: 'Pacu jalur 5/5: Merakit Uji Berpikir Kritis…' }
};

function delayMs(ms) {
    return new Promise((r) => setTimeout(r, ms));
}

function normalizePgUrut(arr) {
    const rank = { mudah: 0, sedang: 1, sulit: 2, hots: 3 };
    return (arr || []).map((s, i) => [s, i])
        .sort((a, b) => ((rank[a[0].tingkat] ?? 1) - (rank[b[0].tingkat] ?? 1)) || a[1] - b[1])
        .map(x => x[0]);
}

async function callCentralApi(body, timeoutMs = 28000) {
    const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ac ? setTimeout(() => ac.abort(), timeoutMs) : null;
    try {
        const endpoint = new URL('/api/central', self.location.origin).href;
        const reqOpts = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        };
        if (ac) reqOpts.signal = ac.signal;
        const resp = await fetch(endpoint, reqOpts);
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
            const raHdr = parseFloat(resp.headers.get('retry-after') || '0');
            const err = new Error(data.detail_error || data.error || ('HTTP ' + resp.status));
            err.status = resp.status;
            err.retryable = resp.status === 429 || resp.status === 503 || resp.status === 504 || resp.status === 502 || !!data.retryable;
            err.retryAfterMs = Number(data.retryAfterMs) || (Number.isFinite(raHdr) && raHdr > 0 ? raHdr * 1000 : 0);
            throw err;
        }
        return data;
    } finally {
        clearTimeout(timer);
    }
}

async function runStageOnce(job) {
    const allowEmergencyFallback = (job.retryCount || 0) >= 5;
    const fallbackSpin = { hid: job.hid, judul: job.judul || 'Materi', cover: job.cover || '', ts: job.ts || Date.now() };
    const basePrep = job.prep ? {
        handoutId: job.hid,
        judul: job.prep.judul,
        ringkasan: job.prep.ringkasan,
        poinKunci: job.prep.poinKunci,
        segmen: job.prep.segmen
    } : { handoutId: job.hid };

    if (job.stage === 'prep') {
        const res = await callCentralApi({ action: 'latihan_prep', handoutId: job.hid, allowEmergencyFallback });
        job.prep = {
            judul: res.judul || job.judul,
            ringkasan: res.ringkasan || '',
            poinKunci: res.poinKunci || '',
            segmen: Array.isArray(res.segmen) ? res.segmen : []
        };
        await mergePackAtomically(job.cycleKey, { ringkasan: job.prep.ringkasan, judul: job.prep.judul, handoutId: job.hid }, fallbackSpin);
        job.stage = 'pilgan_a';
        return res.suggestedDelayMs || 350;
    }

    if (job.stage === 'pilgan_a') {
        const res = await callCentralApi({
            action: 'latihan_pilgan',
            part: 'a',
            ...basePrep,
            seed: job.seed,
            allowEmergencyFallback
        });
        job.pilganA = Array.isArray(res.soal) ? res.soal : [];
        job.stage = 'pilgan_b';
        return res.suggestedDelayMs || 350;
    }

    if (job.stage === 'pilgan_b') {
        const stems = (job.pilganA || []).map(x => x.p).filter(Boolean);
        const res = await callCentralApi({
            action: 'latihan_pilgan',
            part: 'b',
            ...basePrep,
            excludeStems: stems,
            seed: (job.seed || 0) + 1,
            allowEmergencyFallback
        });
        const merged = normalizePgUrut((job.pilganA || []).concat(res.soal || [])).slice(0, 15);
        const total = merged.reduce((t, s) => t + (s.waktu || 45), 0);
        await mergePackAtomically(job.cycleKey, {
            ringkasan: (job.prep && job.prep.ringkasan) || '',
            pilgan: { soal: merged, total }
        }, fallbackSpin);
        job.pilganA = null;
        job.stage = 'struktur';
        return res.suggestedDelayMs || 350;
    }

    if (job.stage === 'struktur') {
        const res = await callCentralApi({
            action: 'latihan_struktur',
            ...basePrep,
            seed: (job.seed || 0) + 2,
            allowEmergencyFallback
        });
        await mergePackAtomically(job.cycleKey, { struktur: res.struktur }, fallbackSpin);
        job.stage = 'esai';
        return res.suggestedDelayMs || 350;
    }

    if (job.stage === 'esai') {
        const res = await callCentralApi({
            action: 'latihan_esai',
            ...basePrep,
            seed: (job.seed || 0) + 3,
            allowEmergencyFallback
        });
        await mergePackAtomically(job.cycleKey, { esai: res.esai }, fallbackSpin);
        job.stage = 'kritis';
        return res.suggestedDelayMs || 350;
    }

    if (job.stage === 'kritis') {
        const res = await callCentralApi({
            action: 'latihan_kritis',
            ...basePrep,
            seed: (job.seed || 0) + 4,
            allowEmergencyFallback
        });
        await mergePackAtomically(job.cycleKey, {
            kritis: res.kritis,
            dibuat: Date.now(),
            model: res.model || 'hybrid'
        }, fallbackSpin);
        job.stage = 'done';
        job.status = 'done';
        job.pct = 100;
        job.label = 'Semua soal siap dikerjakan!';
        return 0;
    }

    job.stage = 'done';
    job.status = 'done';
    job.pct = 100;
    return 0;
}

async function processLatihanQueue() {
    try {
        const gotLock = await tryAcquireSwLock();
        if (!gotLock) return;

        let job = await idbRead('latihan_job');
        if (!job || job.status === 'done' || job.status === 'error') {
            await releaseSwLock();
            return;
        }

        // Sebar ledakan awal (50 siswa bersamaan -> jitter ringan agar antre tertib)
        if (job.stage === 'prep' && (job.retryCount || 0) === 0 && !job.initialJitterDone) {
            job.initialJitterDone = true;
            await idbWrite('latihan_job', job);
            await delayMs(120 + Math.floor(Math.random() * 850));
        }

        let steps = 0;
        while (job && job.status !== 'done' && job.status !== 'error' && steps < 28) {
            steps++;
            // Periksa apakah pengguna memutar gacha baru yang mengganti cycleKey
            const freshJob = await idbRead('latihan_job');
            if (!freshJob || freshJob.id !== job.id) {
                job = freshJob;
                if (!job || job.status === 'done' || job.status === 'error') break;
            }

            await tryAcquireSwLock();
            const meta = STAGE_META[job.stage] || { pct: 95, label: 'Menyiapkan soal…' };
            job.status = 'running';
            job.pct = meta.pct;
            job.label = meta.label;
            job.errorMsg = '';
            job.updatedAt = Date.now();
            await idbWrite('latihan_job', job);
            await broadcastLatihanEvent('LATIHAN_PROGRESS', { job });

            try {
                const nextWait = await runStageOnce(job);
                job.retryCount = 0;
                job.updatedAt = Date.now();
                await idbWrite('latihan_job', job);

                if (job.status === 'done') {
                    let osNotified = false;
                    if (self.Notification && Notification.permission === 'granted' && self.registration && self.registration.showNotification) {
                        const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
                        const sedangDiLatihan = clientsList.some(c => c.focused && /\/latihan(\.html)?$/i.test(String(c.url || '').split(/[?#]/)[0]));
                        if (!sedangDiLatihan) {
                            try {
                                await self.registration.showNotification('🎯 Soal Latihan Hari Ini Siap!', {
                                    body: `Semua paket soal untuk "${job.judul}" telah selesai disiapkan dan siap dikerjakan.`,
                                    icon: '/icon-192.png',
                                    badge: '/badge-96.png',
                                    tag: 'latihan_ready_' + job.cycleKey,
                                    data: { url: './latihan.html' }
                                });
                                osNotified = true;
                            } catch (e) {}
                        }
                    }
                    await broadcastLatihanEvent('LATIHAN_DONE', { job, osNotified });
                    break;
                } else {
                    await broadcastLatihanEvent('LATIHAN_PROGRESS', { job });
                    if (nextWait > 0) {
                        await delayMs(nextWait + Math.floor(Math.random() * 350));
                    }
                }
            } catch (err) {
                const retryable = err.name === 'AbortError' || err.retryable || err.status === 429 || err.status === 503 || err.status === 504 || err.status === 502 || /network|fetch/i.test(String(err.message || ''));
                if (!retryable && (err.status === 400 || err.status === 404 || err.status === 413)) {
                    job.status = 'error';
                    job.errorMsg = err.message || 'Materi tidak dapat diproses.';
                    job.updatedAt = Date.now();
                    await idbWrite('latihan_job', job);
                    await broadcastLatihanEvent('LATIHAN_ERROR', { job });
                    break;
                }

                job.retryCount = (job.retryCount || 0) + 1;
                if (job.retryCount > 9) {
                    job.status = 'error';
                    job.errorMsg = err.message || 'Antrean terlalu padat. Ketuk Coba Lagi.';
                    job.updatedAt = Date.now();
                    await idbWrite('latihan_job', job);
                    await broadcastLatihanEvent('LATIHAN_ERROR', { job });
                    break;
                }

                const expWait = Math.min(14000, Math.round(1800 * Math.pow(1.45, Math.min(job.retryCount, 5))));
                const waitMs = Math.max(1500, Math.min(18000, err.retryAfterMs || expWait)) + Math.floor(Math.random() * 1200);
                job.status = 'waiting';
                job.label = `Menunggu giliran antrean AI (${Math.ceil(waitMs / 1000)} dtk)…`;
                job.updatedAt = Date.now();
                await idbWrite('latihan_job', job);
                await broadcastLatihanEvent('LATIHAN_PROGRESS', { job });
                await delayMs(waitMs);
            }
        }
    } finally {
        await releaseSwLock();
        activeQueuePromise = null;
    }
}

function resumeLatihanQueueIfIdle() {
    if (activeQueuePromise) return activeQueuePromise;
    activeQueuePromise = (async () => {
        const job = await idbRead('latihan_job');
        if (job && job.status !== 'done' && job.status !== 'error') {
            await processLatihanQueue();
        }
    })().finally(() => {
        activeQueuePromise = null;
    });
    return activeQueuePromise;
}

// 6. Listener Pesan dari Client (notifikasi, sinkron snapshot latar & antrean latihan)
self.addEventListener('message', (event) => {
    const d = event.data;
    if (!d) return;
    if (d.type === 'SHOW_NOTIFICATION') {
        const { title, options } = d;
        const fixedOpts = Object.assign({}, options || {});
        if (!fixedOpts.badge || fixedOpts.badge.indexOf('icon-192') !== -1) {
            fixedOpts.badge = '/badge-96.png';
        }
        self.registration.showNotification(title, fixedOpts);
    } else if (d.type === 'SYNC_NOTIF_STATE' && d.snapshot) {
        const p = idbWrite('sw_notif_snapshot', d.snapshot);
        if (event.waitUntil) event.waitUntil(p);
    } else if (d.type === 'RUN_BG_NOTIF_CHECK') {
        const p = cekNotifikasiLatarBelakang();
        if (event.waitUntil) event.waitUntil(p);
    } else if (d.type === 'LATIHAN_ENQUEUE' || d.type === 'LATIHAN_RESUME') {
        if (event.waitUntil) {
            event.waitUntil(resumeLatihanQueueIfIdle());
        } else {
            resumeLatihanQueueIfIdle();
        }
    }
});
