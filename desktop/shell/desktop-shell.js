/* =========================================================================
   desktop-shell.js — Sidebar Navigasi Desktop Kontekstual (Siswa, Guru, Admin)
   ========================================================================= */
(function (w, doc) {
    'use strict';

    var STUDENT_GROUPS = [
        {
            title: 'Menu Utama',
            items: [
                { href: '/desktop/', icon: 'fa-home', label: 'Beranda Desktop', match: ['/desktop', '/desktop/', '/desktop/index', '/desktop/index.html'] },
                { href: '/desktop/teks', icon: 'fa-layer-group', label: 'Teks Argumen', match: ['/desktop/teks', '/desktop/baca'] },
                { href: '/desktop/materi', icon: 'fa-book-bookmark', label: 'Peta Materi A–J', match: ['/desktop/materi'] },
                { href: '/desktop/artikel', icon: 'fa-newspaper', label: 'Artikel Berita', match: ['/desktop/artikel'] },
                { href: '/desktop/latihan', icon: 'fa-gamepad', label: 'Latihan Analisis', match: ['/desktop/latihan'] },
                { href: '/desktop/arena', icon: 'fa-bolt-lightning', label: 'Arena Argumen', match: ['/desktop/arena'] },
                { href: '/desktop/kreasi/', icon: 'fa-lightbulb', label: 'Ruang Kreasi AI', match: ['/desktop/kreasi'] }
            ]
        },
        {
            title: 'Pustaka & Kelas',
            items: [
                { href: '/desktop/handout', icon: 'fa-file-pdf', label: 'Handout Buku PDF', match: ['/desktop/handout', '/desktop/view-pdf'] },
                { href: '/desktop/koleksi-flipbook', icon: 'fa-book-open', label: 'Flipbook 3D', match: ['/desktop/koleksi-flipbook', '/desktop/flipbook'] },
                { href: '/desktop/class', icon: 'fa-door-open', label: 'Ruang Kelas Siswa', match: ['/desktop/class', '/desktop/ruang_belajar_siswa', '/desktop/misi_siswa'] },
                { href: '/desktop/login', icon: 'fa-user-shield', label: 'Portal Guru', match: ['/desktop/login'] }
            ]
        },
        {
            title: 'Siswa & Sistem',
            items: [
                { href: '/desktop/profil', icon: 'fa-id-card', label: 'Profil & Kartu ID', match: ['/desktop/profil'] },
                { href: '/desktop/rapor', icon: 'fa-book-open-reader', label: 'Buku Rapor Digital', match: ['/desktop/rapor'] },
                { href: '/desktop/hadiah', icon: 'fa-gift', label: 'Hadiah & Bonus XP', match: ['/desktop/hadiah'] },
                { href: '/desktop/notifikasi', icon: 'fa-bell', label: 'Pusat Notifikasi', match: ['/desktop/notifikasi'], hasNotif: true },
                { href: '/desktop/setting', icon: 'fa-sliders', label: 'Pengaturan', match: ['/desktop/setting'] },
                { href: '/desktop/panduan-aplikasi', icon: 'fa-book', label: 'Panduan Aplikasi (PDF)', match: ['/desktop/panduan-aplikasi'] },
                { href: '/desktop/panduan', icon: 'fa-circle-question', label: 'Pusat Bantuan', match: ['/desktop/panduan'] }
            ]
        }
    ];

    var GURU_GROUPS = [
        {
            title: 'Ruang Kerja Guru',
            items: [
                { href: '/desktop/guru/', icon: 'fa-chalkboard-teacher', label: 'Dashboard Guru', match: ['/desktop/guru', '/desktop/guru/', '/desktop/guru/index', '/desktop/guru/ruang-kelas', '/desktop/guru/kelas', '/desktop/guru/preview-latihan', '/desktop/guru/alur-pembelajaran'] },
                { href: '/desktop/guru/buat-kelas', icon: 'fa-plus-circle', label: 'Buat Kelas Baru', match: ['/desktop/guru/buat-kelas'] },
                { href: '/desktop/guru/profil', icon: 'fa-id-badge', label: 'Profil Guru', match: ['/desktop/guru/profil'] }
            ]
        },
        {
            title: 'Bahan Ajar',
            items: [
                { href: '/desktop/teks', icon: 'fa-layer-group', label: 'Teks Argumen', match: ['/desktop/teks', '/desktop/baca'] },
                { href: '/desktop/materi', icon: 'fa-book-bookmark', label: 'Peta Materi A–J', match: ['/desktop/materi'] },
                { href: '/desktop/handout', icon: 'fa-file-pdf', label: 'Handout Buku PDF', match: ['/desktop/handout', '/desktop/view-pdf'] },
                { href: '/desktop/koleksi-flipbook', icon: 'fa-book-open', label: 'Flipbook 3D', match: ['/desktop/koleksi-flipbook', '/desktop/flipbook'] }
            ]
        },
        {
            title: 'Navigasi',
            items: [
                { href: '/desktop/', icon: 'fa-home', label: 'Ke Beranda Siswa', match: [] }
            ]
        }
    ];

    var ADMIN_GROUPS = [
        {
            title: 'Utama',
            items: [
                { href: '/desktop/admin/', icon: 'fa-tachometer-alt', label: 'Dashboard & Analitik', match: ['/desktop/admin', '/desktop/admin/', '/desktop/admin/index'] },
                { href: '/desktop/admin/notifikasi', icon: 'fa-bullhorn', label: 'Siaran Notifikasi', match: ['/desktop/admin/notifikasi'] }
            ]
        },
        {
            title: 'Manajemen Konten',
            items: [
                { href: '/desktop/admin/materi', icon: 'fa-book-open', label: 'Kelola Materi', match: ['/desktop/admin/materi', '/desktop/admin/form_materi'] },
                { href: '/desktop/admin/artikel', icon: 'fa-newspaper', label: 'Kelola Artikel', match: ['/desktop/admin/artikel', '/desktop/admin/form_artikel'] },
                { href: '/desktop/admin/handout', icon: 'fa-file-pdf', label: 'Kelola Handout', match: ['/desktop/admin/handout', '/desktop/admin/form_handout'] },
                { href: '/desktop/admin/kelola-flipbook', icon: 'fa-book-journal-whills', label: 'Kelola Flipbook', match: ['/desktop/admin/kelola-flipbook', '/desktop/admin/upload-flipbook'] },
                { href: '/desktop/admin/budaya', icon: 'fa-masks-theater', label: 'Eksplorasi Budaya', match: ['/desktop/admin/budaya', '/desktop/admin/form_budaya'] }
            ]
        },
        {
            title: 'Pengguna & Sistem',
            items: [
                { href: '/desktop/admin/pengguna', icon: 'fa-users', label: 'Manajemen Pengguna', match: ['/desktop/admin/pengguna'] },
                { href: '/desktop/admin/develop', icon: 'fa-code', label: 'Tim Developer', match: ['/desktop/admin/develop', '/desktop/admin/form_develop'] },
                { href: '/desktop/admin/profil', icon: 'fa-user-gear', label: 'Profil Admin', match: ['/desktop/admin/profil'] },
                { href: '/desktop/admin/dokumentasi-pdf', icon: 'fa-file-pdf', label: 'Dokumentasi Lengkap (PDF)', match: ['/desktop/admin/dokumentasi-pdf'] },
                { href: '/desktop/', icon: 'fa-house', label: 'Ke Beranda Aplikasi', match: [] }
            ]
        }
    ];

    function detectRole(path) {
        if (/^\/desktop\/admin(\/|$)/i.test(path)) return 'admin';
        if (/^\/desktop\/guru(\/|$)/i.test(path)) return 'guru';
        return 'student';
    }

    function isActive(item, path) {
        if (!item.match || !item.match.length) return false;
        var norm = path.replace(/\.html$/i, '').replace(/\/+$/, '') || '/desktop';
        for (var i = 0; i < item.match.length; i++) {
            var m = item.match[i].replace(/\.html$/i, '').replace(/\/+$/, '') || '/desktop';
            if (m === '/desktop' || m === '/desktop/admin' || m === '/desktop/guru') {
                if (norm === m || norm === m + '/index') return true;
            } else if (norm === m || norm.indexOf(m + '/') === 0) {
                return true;
            }
        }
        return false;
    }

    function readSummary(role) {
        var nama = role === 'admin' ? 'Administrator' : (role === 'guru' ? 'Guru Pengampu' : 'Siswa Aktif');
        var xp = 0;
        var unread = 0;
        try {
            if (role === 'admin') {
                var admEl = doc.getElementById('adminNameDisplay');
                var admTxt = admEl ? (admEl.textContent || '').trim() : '';
                if (admTxt) nama = admTxt;
            } else if (role === 'guru') {
                var gEl = doc.getElementById('akunNama') || doc.getElementById('welcomeName');
                var gTxt = gEl ? (gEl.textContent || '').trim() : '';
                if (gTxt && gTxt !== 'Memuat...' && gTxt !== 'Memuat') nama = gTxt;
            } else {
                nama = w.localStorage.getItem('namaSiswaCendekia') || 'Siswa Aktif';
                if (w.ArgXP && typeof w.ArgXP.total === 'function') {
                    xp = w.ArgXP.total();
                } else {
                    ['latihanPointsCendekia', 'kreasiPointsArg', 'kelasPointsArg', 'gamePointsArg', 'bonusPointsArg'].forEach(function (k) {
                        xp += parseInt(w.localStorage.getItem(k) || '0', 10) || 0;
                    });
                }
                var notifs = JSON.parse(w.localStorage.getItem('arg_notifications_v1') || '[]');
                if (Array.isArray(notifs)) unread = notifs.filter(function (n) { return n && !n.read; }).length;
            }
        } catch (e) {}
        return { nama: nama, xp: xp, unread: unread };
    }

    function getStatusText(role) {
        var offline = navigator.onLine === false;
        if (role === 'admin') return offline ? 'Mode Offline Aktif' : 'Terhubung • Siap Kelola';
        if (role === 'guru') return offline ? 'Mode Offline Aktif' : 'Terhubung • Panel Pendidik';
        return offline ? 'Mode Offline Aktif' : 'Terhubung • Siap Belajar';
    }

    function bindAdminLinkNormalizer() {
        if (w.__argDesktopAdminLinkFixed) return;
        w.__argDesktopAdminLinkFixed = true;
        doc.addEventListener('click', function (e) {
            var a = e.target && e.target.closest ? e.target.closest('a') : null;
            if (!a) return;
            var href = a.getAttribute('href');
            if (!href || href.charAt(0) === '/' || href.indexOf('http') === 0 || href.indexOf('#') === 0 || href.indexOf('mailto:') === 0 || href.indexOf('javascript:') === 0) return;
            if (href.indexOf('admin/') === 0) {
                e.preventDefault();
                e.stopImmediatePropagation();
                w.location.href = '/desktop/admin/' + href.replace(/^admin\//, '');
            }
        }, true);
    }

    function observeRoleIdentity(role) {
        if (role === 'student' || typeof MutationObserver === 'undefined') return;
        var targets = role === 'admin' ? ['adminNameDisplay'] : ['akunNama', 'welcomeName'];
        var obs = new MutationObserver(syncSidebarStats);
        targets.forEach(function (id) {
            var el = doc.getElementById(id);
            if (el) obs.observe(el, { childList: true, characterData: true, subtree: true });
        });
        var ticks = 0;
        var iv = w.setInterval(function () {
            syncSidebarStats();
            if (++ticks >= 12) w.clearInterval(iv);
        }, 700);
    }

    function mountSidebar() {
        if (doc.getElementById('argDesktopSidebar')) return;
        var path = (w.location && w.location.pathname) || '/desktop/';
        var role = detectRole(path);
        var info = readSummary(role);
        var groups = role === 'admin' ? ADMIN_GROUPS : (role === 'guru' ? GURU_GROUPS : STUDENT_GROUPS);
        var brandHref = role === 'admin' ? '/desktop/admin/' : (role === 'guru' ? '/desktop/guru/' : '/desktop/');
        var subtitle = role === 'admin' ? 'Pusat Kendali Admin' : (role === 'guru' ? 'Portal Guru Desktop' : 'Versi Komputer &amp; Laptop');
        var footerTitle = role === 'admin' ? '&copy; 2026 Argumentasi Admin' : (role === 'guru' ? '&copy; 2026 Argumentasi Guru' : '&copy; 2026 Platform Argumentasi');

        if (role === 'admin') bindAdminLinkNormalizer();

        var aside = doc.createElement('aside');
        aside.id = 'argDesktopSidebar';

        var rightBadge = role === 'admin'
            ? '<span class="ds-role-pill">Super Admin</span>'
            : (role === 'guru'
                ? '<span class="ds-role-pill">Pendidik</span>'
                : '<b id="dsSidebarXp">' + info.xp.toLocaleString('id-ID') + ' XP</b>');

        var html = [
            '<a href="' + brandHref + '" class="ds-brand">',
            '  <img src="/icon-192.png" alt="Logo">',
            '  <div><h2>Argumentasi App</h2><span>' + subtitle + '</span></div>',
            '</a>',
            '<div class="ds-xp-box">',
            '  <div class="ds-xp-top"><span id="dsSidebarNama">' + String(info.nama).replace(/</g, '&lt;') + '</span>' + rightBadge + '</div>',
            '  <div class="ds-xp-sub" id="dsNetStatus">' + getStatusText(role) + '</div>',
            '</div>',
            '<nav class="ds-nav">'
        ];

        groups.forEach(function (grp) {
            html.push('<div class="ds-sec-lbl">' + grp.title + '</div>');
            grp.items.forEach(function (it) {
                var act = isActive(it, path) ? ' active' : '';
                var badge = (it.hasNotif && info.unread > 0) ? '<span class="ds-badge" id="dsNotifCnt">' + (info.unread > 9 ? '9+' : info.unread) + '</span>' : '';
                html.push('<a href="' + it.href + '" class="ds-link' + act + '"><i class="fas ' + it.icon + '"></i><span>' + it.label + '</span>' + badge + '</a>');
            });
        });

        html.push('</nav>');
        html.push('<div class="ds-footer"><span>' + footerTitle + '</span><span style="font-weight:800;">Desktop</span></div>');
        aside.innerHTML = html.join('');
        doc.body.insertBefore(aside, doc.body.firstChild);

        observeRoleIdentity(role);
    }

    function syncSidebarStats() {
        var path = (w.location && w.location.pathname) || '/desktop/';
        var role = detectRole(path);
        var info = readSummary(role);
        var elNama = doc.getElementById('dsSidebarNama');
        if (elNama && info.nama) elNama.textContent = info.nama;
        var elXp = doc.getElementById('dsSidebarXp');
        if (elXp) elXp.textContent = info.xp.toLocaleString('id-ID') + ' XP';
        var elNet = doc.getElementById('dsNetStatus');
        if (elNet) elNet.textContent = getStatusText(role);
    }

    function cleanupRogueDesktopSw() {
        if (w.__argCleanedDesktopSw || !('serviceWorker' in navigator)) return;
        w.__argCleanedDesktopSw = true;
        try {
            navigator.serviceWorker.getRegistrations().then(function (regs) {
                var jobs = (regs || []).map(function (r) {
                    try {
                        if (new URL(r.scope).pathname.indexOf('/desktop') === 0) return r.unregister();
                    } catch (e) {}
                    return null;
                });
                return Promise.all(jobs);
            }).then(function () {
                return navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' });
            }).catch(function () {});
        } catch (e) {}
    }

    if (doc.readyState === 'loading') {
        doc.addEventListener('DOMContentLoaded', mountSidebar);
    } else {
        mountSidebar();
    }
    cleanupRogueDesktopSw();
    w.addEventListener('online', syncSidebarStats);
    w.addEventListener('offline', syncSidebarStats);
    w.addEventListener('argxp:berubah', syncSidebarStats);
})(window, document);
