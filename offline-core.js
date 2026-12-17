/* =========================================================================
   offline-core.js — Manajemen Mode Offline-First & Pop-Up Peringatan In-App
   - Menyediakan status bar offline non-intrusif & fallback ikon FA lokal
   - Memunculkan Pop-Up In-App modern (bukan alert browser) untuk fitur
     yang wajib membutuhkan koneksi internet
   - Menyediakan cache data lokal aman (localStorage) & timeout cepat
   ========================================================================= */
(function (w) {
    'use strict';

    var CACHE_PREFIX = 'arg_off_cache_';
    var MODAL_ID = 'argOfflineModal';
    var PILL_ID = 'argOfflinePill';
    var FA_LOCAL_ID = 'argFaLocalCss';

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function isOnline() {
        return typeof navigator === 'undefined' ? true : navigator.onLine !== false;
    }

    function injectStyles() {
        if (document.getElementById('argOfflineStyle')) return;
        var st = document.createElement('style');
        st.id = 'argOfflineStyle';
        st.textContent = [
            '#' + PILL_ID + '{position:fixed;top:10px;left:50%;transform:translateX(-50%) translateY(-16px);z-index:100080;display:none;align-items:center;gap:8px;padding:7px 14px;border-radius:9999px;background:rgba(15,23,42,.92);color:#fff;font-family:Poppins,Segoe UI,sans-serif;font-size:11px;font-weight:700;box-shadow:0 10px 25px rgba(15,23,42,.28);border:1px solid rgba(251,191,36,.45);backdrop-filter:blur(8px);max-width:92vw;pointer-events:auto;opacity:0;transition:opacity .22s ease,transform .22s ease;}',
            '#' + PILL_ID + '.show{display:inline-flex;opacity:1;transform:translateX(-50%) translateY(0);}',
            '#' + PILL_ID + ' .dot{width:8px;height:8px;border-radius:50%;background:#fbbf24;box-shadow:0 0 0 3px rgba(251,191,36,.28);flex-shrink:0;}',
            '#' + PILL_ID + '.online{background:rgba(5,150,105,.95);border-color:rgba(167,243,208,.6);}',
            '#' + PILL_ID + '.online .dot{background:#a7f3d0;box-shadow:0 0 0 3px rgba(167,243,208,.3);}',
            '#' + MODAL_ID + '{position:fixed;inset:0;z-index:100090;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(15,23,42,.66);backdrop-filter:blur(6px);font-family:Poppins,Segoe UI,sans-serif;}',
            '#' + MODAL_ID + '.open{display:flex;animation:argOffFade .2s ease-out both;}',
            '#' + MODAL_ID + ' .arg-off-card{width:100%;max-width:390px;background:#ffffff;border-radius:24px;overflow:hidden;box-shadow:0 25px 50px -12px rgba(0,0,0,.35);border:1px solid #d1fae5;animation:argOffPop .24s cubic-bezier(.2,.9,.3,1.2) both;}',
            '@keyframes argOffFade{from{opacity:0}to{opacity:1}}',
            '@keyframes argOffPop{from{opacity:0;transform:scale(.93) translateY(10px)}to{opacity:1;transform:none}}'
        ].join('');
        (document.head || document.documentElement).appendChild(st);
    }

    function ensureLocalFontAwesome() {
        if (isOnline()) return;
        if (document.getElementById(FA_LOCAL_ID)) return;
        try {
            var faLoaded = false;
            if (document.fonts && document.fonts.check) {
                faLoaded = document.fonts.check('900 16px "Font Awesome 6 Free"');
            }
            if (!faLoaded) {
                var link = document.createElement('link');
                link.id = FA_LOCAL_ID;
                link.rel = 'stylesheet';
                link.href = '/assets/vendor/fa/css/all.min.css';
                document.head.appendChild(link);
            }
        } catch (e) {}
    }

    function ensureModal() {
        injectStyles();
        var el = document.getElementById(MODAL_ID);
        if (el) return el;
        el = document.createElement('div');
        el.id = MODAL_ID;
        el.setAttribute('role', 'dialog');
        el.setAttribute('aria-modal', 'true');
        el.innerHTML = [
            '<div class="arg-off-card">',
            '  <div style="background:linear-gradient(135deg,#064e3b 0%,#059669 60%,#0f766e 100%);padding:18px 20px;color:#fff;display:flex;align-items:center;gap:12px;">',
            '    <div style="width:44px;height:44px;border-radius:14px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.32);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;">',
            '      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="2" y1="2" x2="22" y2="22"></line><path d="M8.5 16.5a5 5 0 0 1 7 0"></path><path d="M2 8.82a15 15 0 0 1 4.17-2.65"></path><path d="M10.66 5c4.01-.36 8.14.9 11.34 3.76"></path><path d="M16.85 11.25a10 10 0 0 1 2.22 1.68"></path><path d="M5 13a10 10 0 0 1 5.24-2.76"></path><line x1="12" y1="20" x2="12.01" y2="20"></line></svg>',
            '    </div>',
            '    <div style="min-width:0;flex:1;">',
            '      <span style="display:inline-block;font-size:9px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;background:rgba(251,191,36,.25);color:#fde68a;border:1px solid rgba(251,191,36,.5);padding:2px 8px;border-radius:999px;margin-bottom:3px;">Koneksi Internet Diperlukan</span>',
            '      <h3 id="argOffTitle" style="margin:0;font-size:15px;font-weight:800;line-height:1.25;">Membutuhkan Akses Internet</h3>',
            '    </div>',
            '  </div>',
            '  <div style="padding:18px 20px;">',
            '    <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:14px;padding:11px 13px;margin-bottom:12px;">',
            '      <p id="argOffFeature" style="margin:0 0 3px;font-size:12px;font-weight:800;color:#92400e;"></p>',
            '      <p id="argOffDesc" style="margin:0;font-size:11.5px;color:#475569;line-height:1.5;"></p>',
            '    </div>',
            '    <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:14px;padding:11px 13px;margin-bottom:15px;">',
            '      <p style="margin:0 0 4px;font-size:10.5px;font-weight:800;color:#065f46;text-transform:uppercase;letter-spacing:.05em;">Tetap Lancar Tanpa Internet:</p>',
            '      <p style="margin:0;font-size:11px;color:#047857;line-height:1.5;">Peta Materi A–J, Arena Argumen (4 cabang), Profil &amp; Kartu Pelajar, Buku Rapor PDF, Hadiah, Panduan Aplikasi PDF, serta Teks/Artikel tersimpan tetap bisa dibuka.</p>',
            '    </div>',
            '    <div style="display:flex;gap:8px;">',
            '      <button type="button" id="argOffRetry" style="display:none;flex:1;padding:11px 12px;border-radius:12px;border:none;background:#059669;color:#fff;font-size:12px;font-weight:700;cursor:pointer;">Coba Lagi</button>',
            '      <button type="button" id="argOffClose" style="flex:1;padding:11px 12px;border-radius:12px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;font-size:12px;font-weight:700;cursor:pointer;">Mengerti</button>',
            '    </div>',
            '  </div>',
            '</div>'
        ].join('');
        el.addEventListener('click', function (ev) {
            if (ev.target === el) hidePopup();
        });
        document.body.appendChild(el);
        document.getElementById('argOffClose').addEventListener('click', hidePopup);
        return el;
    }

    var retryHandler = null;

    function hidePopup() {
        var el = document.getElementById(MODAL_ID);
        if (el) el.classList.remove('open');
    }

    function showPopup(opts) {
        opts = opts || {};
        if (!document.body) {
            document.addEventListener('DOMContentLoaded', function () { showPopup(opts); }, { once: true });
            return;
        }
        var el = ensureModal();
        document.getElementById('argOffTitle').textContent = opts.title || 'Perlu Koneksi Internet';
        document.getElementById('argOffFeature').textContent = opts.feature || 'Fitur Online Argumentasi App';
        document.getElementById('argOffDesc').textContent = opts.desc || 'Perangkat Anda sedang offline atau sinyal terputus. Silakan hubungkan ke internet lalu coba kembali.';

        var retryBtn = document.getElementById('argOffRetry');
        retryHandler = typeof opts.onRetry === 'function' ? opts.onRetry : null;
        if (retryHandler) {
            retryBtn.style.display = 'block';
            retryBtn.onclick = function () {
                if (!isOnline()) {
                    document.getElementById('argOffDesc').textContent = 'Koneksi internet masih belum terdeteksi. Periksa Wi-Fi atau data seluler Anda, lalu tekan Coba Lagi.';
                    return;
                }
                hidePopup();
                retryHandler();
            };
        } else {
            retryBtn.style.display = 'none';
            retryBtn.onclick = null;
        }
        el.classList.add('open');
    }

    function requireOnline(featureName, desc, onRetry) {
        if (isOnline()) return true;
        showPopup({
            title: 'Sedang Mode Offline',
            feature: featureName || 'Fitur Membutuhkan Internet',
            desc: desc || 'Fitur ini terhubung ke server AI atau database kelas. Sambungkan internet Anda untuk melanjutkan.',
            onRetry: onRetry
        });
        return false;
    }

    function saveCache(key, data) {
        try {
            var payload = JSON.stringify({ ts: Date.now(), data: data });
            w.localStorage.setItem(CACHE_PREFIX + key, payload);
            return true;
        } catch (e) {
            // Jika penuh, bersihkan cache konten lama (tidak pernah menyentuh XP/nilai/profil siswa)
            try {
                var oldKeys = [];
                for (var i = 0; i < w.localStorage.length; i++) {
                    var k = w.localStorage.key(i);
                    if (k && k.indexOf(CACHE_PREFIX + 'baca_') === 0) oldKeys.push(k);
                }
                oldKeys.slice(0, 6).forEach(function (k) { w.localStorage.removeItem(k); });
                w.localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ ts: Date.now(), data: data }));
                return true;
            } catch (_) { return false; }
        }
    }

    function loadCache(key, maxAgeMs) {
        try {
            var raw = w.localStorage.getItem(CACHE_PREFIX + key);
            if (!raw) return null;
            var parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') return null;
            if (maxAgeMs && parsed.ts && (Date.now() - parsed.ts > maxAgeMs)) return null;
            return parsed.data;
        } catch (e) {
            return null;
        }
    }

    function withTimeout(promise, ms) {
        ms = ms || 4500;
        if (!isOnline()) return Promise.reject(new Error('OFFLINE'));
        return new Promise(function (resolve, reject) {
            var done = false;
            var t = setTimeout(function () {
                if (!done) { done = true; reject(new Error('NETWORK_TIMEOUT')); }
            }, ms);
            Promise.resolve(promise).then(function (v) {
                if (!done) { done = true; clearTimeout(t); resolve(v); }
            }, function (err) {
                if (!done) { done = true; clearTimeout(t); reject(err); }
            });
        });
    }

    var pillTimer = null;
    function updateStatusPill(justRecovered) {
        if (!document.body) return;
        injectStyles();
        var pill = document.getElementById(PILL_ID);
        if (!pill) {
            pill = document.createElement('div');
            pill.id = PILL_ID;
            document.body.appendChild(pill);
        }
        clearTimeout(pillTimer);
        if (!isOnline()) {
            pill.className = 'show';
            pill.innerHTML = '<span class="dot"></span><span>Mode Offline • Fitur lokal &amp; materi tersimpan aktif</span>';
            ensureLocalFontAwesome();
        } else if (justRecovered) {
            pill.className = 'show online';
            pill.innerHTML = '<span class="dot"></span><span>Terhubung kembali ke internet</span>';
            pillTimer = setTimeout(function () { pill.classList.remove('show'); }, 2600);
        } else {
            pill.classList.remove('show');
        }
    }

    function labelFromAction(action) {
        var map = {
            buat_latihan: 'Buat Paket Soal Latihan AI',
            buat_latihan_part: 'Proses Ekstrak Soal Latihan AI',
            bedah_struktur: 'Bedah Struktur Teks AI',
            resume: 'Bedah Struktur Teks AI',
            nilai_esai: 'Penilaian Esai Otomatis AI',
            evaluate: 'Penilaian Jawaban AI',
            help: 'Pencarian Bantuan AI',
            search: 'Pencarian Server',
            kreasi: 'Asisten Menulis Ruang Kreasi AI'
        };
        var k = String(action || '').toLowerCase();
        for (var key in map) {
            if (k.indexOf(key) !== -1) return map[key];
        }
        return 'Layanan Server & AI';
    }

    // Interceptor fetch global khusus endpoint /api/* agar fitur online memberi pop-up in-app rapi
    if (typeof w.fetch === 'function' && !w.fetch.__argOfflineWrapped) {
        var origFetch = w.fetch.bind(w);
        var wrappedFetch = function (input, init) {
            var urlStr = typeof input === 'string' ? input : (input && input.url ? input.url : '');
            var isApi = urlStr.indexOf('/api/') !== -1 || urlStr.indexOf('api/central') !== -1;
            var bodyStr = init && typeof init.body === 'string' ? init.body : '';
            var action = '';
            try { action = bodyStr ? (JSON.parse(bodyStr).action || '') : ''; } catch (e) {}
            var silentActions = { arena_pack: 1, suggest: 1, ping: 1 };
            var isSilent = !!silentActions[action] || urlStr.indexOf('/api/notifikasi') !== -1;

            if (isApi && !isSilent && !isOnline()) {
                showPopup({
                    title: 'Sedang Mode Offline',
                    feature: labelFromAction(action),
                    desc: 'Layanan AI dan sinkronisasi server membutuhkan internet aktif. Silakan aktifkan Wi-Fi atau data seluler untuk memproses bagian ini.'
                });
                return Promise.reject(new Error('OFFLINE_REQUIRED'));
            }

            return origFetch(input, init).catch(function (err) {
                if (isApi && !isSilent && !isOnline()) {
                    showPopup({
                        title: 'Koneksi Terputus',
                        feature: labelFromAction(action),
                        desc: 'Koneksi internet terputus saat menghubungi server. Periksa jaringan Anda lalu ulangi kembali.'
                    });
                }
                throw err;
            });
        };
        wrappedFetch.__argOfflineWrapped = true;
        w.fetch = wrappedFetch;
    }

    // Cegat klik link menuju halaman/tautan wajib online saat perangkat offline
    document.addEventListener('click', function (ev) {
        if (isOnline()) return;
        var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
        if (!a) return;
        var href = String(a.getAttribute('href') || '').trim();
        if (!href || href.charAt(0) === '#' || href.indexOf('javascript:') === 0) return;

        var onlineRoutes = [
            { test: /(^|\/)(login(\.html)?|guru\/)/i, nama: 'Portal & Ruang Kelas Guru', desc: 'Masuk akun pendidik dan pengelolaan kelas real-time membutuhkan koneksi internet aktif.' },
            { test: /(^|\/)pindai_kode(\.html)?/i, nama: 'Pindai QR Kelas', desc: 'Verifikasi kode kelas dari hasil pemindaian QR membutuhkan koneksi internet.' },
            { test: /wa\.me|api\.whatsapp\.com/i, nama: 'Berbagi / Support WhatsApp', desc: 'Mengirim tautan atau membuka WhatsApp Support membutuhkan internet.' },
            { test: /youtu\.be|youtube\.com/i, nama: 'Video Referensi YouTube', desc: 'Memutar video YouTube membutuhkan koneksi internet.' }
        ];

        for (var i = 0; i < onlineRoutes.length; i++) {
            if (onlineRoutes[i].test.test(href)) {
                ev.preventDefault();
                ev.stopPropagation();
                showPopup({
                    title: 'Sedang Mode Offline',
                    feature: onlineRoutes[i].nama,
                    desc: onlineRoutes[i].desc
                });
                return;
            }
        }
    }, true);

    w.addEventListener('offline', function () { updateStatusPill(false); ensureLocalFontAwesome(); });
    w.addEventListener('online', function () { updateStatusPill(true); });
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { updateStatusPill(false); });
    } else {
        updateStatusPill(false);
    }

    w.ArgOffline = {
        isOnline: isOnline,
        showPopup: showPopup,
        hidePopup: hidePopup,
        requireOnline: requireOnline,
        saveCache: saveCache,
        loadCache: loadCache,
        withTimeout: withTimeout
    };
})(window);
