/* =========================================================================
   desktop-shell.js — Sidebar Navigasi Desktop & Sinkronisasi Prefix /desktop/
   ========================================================================= */
(function (w, doc) {
    'use strict';

    var MENU_GROUPS = [
        {
            title: 'Menu Utama',
            items: [
                { href: '/desktop/', icon: 'fa-home', label: 'Beranda Desktop', match: ['/desktop', '/desktop/', '/desktop/index', '/desktop/index.html'] },
                { href: '/desktop/teks.html', icon: 'fa-layer-group', label: 'Teks Argumen', match: ['/desktop/teks', '/desktop/baca'] },
                { href: '/desktop/materi.html', icon: 'fa-book-bookmark', label: 'Peta Materi A–J', match: ['/desktop/materi'] },
                { href: '/desktop/artikel.html', icon: 'fa-newspaper', label: 'Artikel Berita', match: ['/desktop/artikel'] },
                { href: '/desktop/latihan.html', icon: 'fa-gamepad', label: 'Latihan Analisis', match: ['/desktop/latihan'] },
                { href: '/desktop/arena.html', icon: 'fa-bolt-lightning', label: 'Arena Argumen', match: ['/desktop/arena'] },
                { href: '/desktop/kreasi/index.html', icon: 'fa-lightbulb', label: 'Ruang Kreasi AI', match: ['/desktop/kreasi'] }
            ]
        },
        {
            title: 'Pustaka & Kelas',
            items: [
                { href: '/desktop/handout.html', icon: 'fa-file-pdf', label: 'Handout Buku PDF', match: ['/desktop/handout', '/desktop/view-pdf'] },
                { href: '/desktop/koleksi-flipbook.html', icon: 'fa-book-open', label: 'Flipbook 3D', match: ['/desktop/koleksi-flipbook', '/desktop/flipbook'] },
                { href: '/desktop/class.html', icon: 'fa-door-open', label: 'Ruang Kelas Siswa', match: ['/desktop/class', '/desktop/ruang_belajar_siswa', '/desktop/misi_siswa'] },
                { href: '/desktop/login.html', icon: 'fa-user-shield', label: 'Portal Guru', match: ['/desktop/login', '/desktop/guru'] }
            ]
        },
        {
            title: 'Siswa & Sistem',
            items: [
                { href: '/desktop/profil.html', icon: 'fa-id-card', label: 'Profil & Kartu ID', match: ['/desktop/profil'] },
                { href: '/desktop/rapor.html', icon: 'fa-book-open-reader', label: 'Buku Rapor Digital', match: ['/desktop/rapor'] },
                { href: '/desktop/hadiah.html', icon: 'fa-gift', label: 'Hadiah & Bonus XP', match: ['/desktop/hadiah'] },
                { href: '/desktop/notifikasi.html', icon: 'fa-bell', label: 'Pusat Notifikasi', match: ['/desktop/notifikasi'], hasNotif: true },
                { href: '/desktop/setting.html', icon: 'fa-sliders', label: 'Pengaturan', match: ['/desktop/setting'] },
                { href: '/desktop/panduan-aplikasi.html', icon: 'fa-book', label: 'Panduan Aplikasi (PDF)', match: ['/desktop/panduan-aplikasi'] },
                { href: '/desktop/panduan.html', icon: 'fa-circle-question', label: 'Pusat Bantuan', match: ['/desktop/panduan'] }
            ]
        }
    ];

    function isActive(item, path) {
        var norm = path.replace(/\.html$/i, '').replace(/\/+$/, '') || '/desktop';
        for (var i = 0; i < item.match.length; i++) {
            var m = item.match[i].replace(/\.html$/i, '').replace(/\/+$/, '') || '/desktop';
            if (m === '/desktop') {
                if (norm === '/desktop' || norm === '/desktop/index') return true;
            } else if (norm === m || norm.indexOf(m + '/') === 0) {
                return true;
            }
        }
        return false;
    }

    function readSummary() {
        var nama = 'Siswa Aktif';
        var xp = 0;
        var unread = 0;
        try {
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
        } catch (e) {}
        return { nama: nama, xp: xp, unread: unread };
    }

    function mountSidebar() {
        if (doc.getElementById('argDesktopSidebar')) return;
        var path = (w.location && w.location.pathname) || '/desktop/';
        var info = readSummary();

        var aside = doc.createElement('aside');
        aside.id = 'argDesktopSidebar';

        var html = [
            '<a href="/desktop/" class="ds-brand">',
            '  <img src="/icon-192.png" alt="Logo">',
            '  <div><h2>Argumentasi App</h2><span>Versi Komputer &amp; Laptop</span></div>',
            '</a>',
            '<div class="ds-xp-box">',
            '  <div class="ds-xp-top"><span>' + String(info.nama).replace(/</g, '&lt;') + '</span><b id="dsSidebarXp">' + info.xp.toLocaleString('id-ID') + ' XP</b></div>',
            '  <div class="ds-xp-sub" id="dsNetStatus">' + (navigator.onLine === false ? 'Mode Offline Aktif' : 'Terhubung • Siap Belajar') + '</div>',
            '</div>',
            '<nav class="ds-nav">'
        ];

        MENU_GROUPS.forEach(function (grp) {
            html.push('<div class="ds-sec-lbl">' + grp.title + '</div>');
            grp.items.forEach(function (it) {
                var act = isActive(it, path) ? ' active' : '';
                var badge = (it.hasNotif && info.unread > 0) ? '<span class="ds-badge" id="dsNotifCnt">' + (info.unread > 9 ? '9+' : info.unread) + '</span>' : '';
                html.push('<a href="' + it.href + '" class="ds-link' + act + '"><i class="fas ' + it.icon + '"></i><span>' + it.label + '</span>' + badge + '</a>');
            });
        });

        html.push('</nav>');
        html.push('<div class="ds-footer"><span>&copy; 2026 Platform Argumentasi</span><span style="font-weight:800;">Desktop</span></div>');
        aside.innerHTML = html.join('');
        doc.body.insertBefore(aside, doc.body.firstChild);
    }

    function syncSidebarStats() {
        var info = readSummary();
        var elXp = doc.getElementById('dsSidebarXp');
        if (elXp) elXp.textContent = info.xp.toLocaleString('id-ID') + ' XP';
        var elNet = doc.getElementById('dsNetStatus');
        if (elNet) elNet.textContent = navigator.onLine === false ? 'Mode Offline Aktif' : 'Terhubung • Siap Belajar';
    }

    if (doc.readyState === 'loading') {
        doc.addEventListener('DOMContentLoaded', mountSidebar);
    } else {
        mountSidebar();
    }
    w.addEventListener('online', syncSidebarStats);
    w.addEventListener('offline', syncSidebarStats);
    w.addEventListener('argxp:berubah', syncSidebarStats);
})(window, document);
