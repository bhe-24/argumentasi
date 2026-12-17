/* =========================================================================
   desktop-router.js — Pemisahan Otomatis Opsi C: HP (/) vs Desktop (/desktop/)
   - Dijalankan sinkron di <head> agar langsung terarah tanpa kedip & tanpa tombol manual
   - Sistem data, Firebase, API, XP, dan fitur 100% sama; tampilan berdiri sendiri
   ========================================================================= */
(function (w, doc) {
    'use strict';

    try {
        if (w.self !== w.top) return; // Abaikan di dalam iframe (mis. preview kelas)
    } catch (e) { return; }

    var path = (w.location && w.location.pathname) ? w.location.pathname : '/';

    function detectMobile() {
        var ua = (navigator && navigator.userAgent) ? navigator.userAgent : '';
        if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua)) {
            return true;
        }
        var finePointer = false;
        var coarse = false;
        try {
            finePointer = !!(w.matchMedia && (w.matchMedia('(pointer: fine)').matches || w.matchMedia('(any-pointer: fine)').matches));
            coarse = !!(w.matchMedia && w.matchMedia('(pointer: coarse)').matches);
        } catch (e) {}

        // iPadOS mode desktop melaporkan Macintosh tetapi tidak memiliki pointer presisi (mouse/trackpad)
        if (/Macintosh/i.test(ua) && (navigator.maxTouchPoints || 0) > 1 && !finePointer) {
            return true;
        }

        // OS komputer/laptop eksplisit selalu masuk versi Desktop (termasuk jendela split-screen / DPI tinggi)
        if (/Windows NT|Macintosh|CrOS|X11|Linux/i.test(ua)) {
            return false;
        }

        var width = w.innerWidth || (doc.documentElement && doc.documentElement.clientWidth) || (w.screen && w.screen.width) || 1280;
        if (coarse && width < 900) return true;
        if (width < 768) return true;
        return false;
    }

    var isMobile = detectMobile();
    var inDesktop = path === '/desktop' || path.indexOf('/desktop/') === 0;
    var search = w.location.search || '';
    var hash = w.location.hash || '';

    // 1. Desktop di rute root (HP) -> arahkan otomatis ke /desktop/...
    if (!isMobile && !inDesktop) {
        var mappedPath = path === '/' ? '/' : (path.charAt(0) === '/' ? path : '/' + path);
        if (mappedPath === '/admin' || mappedPath === '/guru' || mappedPath === '/kreasi') {
            mappedPath += '/';
        }
        var dest = '/desktop' + mappedPath + search + hash;
        w.location.replace(dest);
        return;
    }

    // 2. HP yang masuk ke rute /desktop/... -> kembalikan otomatis ke rute root HP
    if (isMobile && inDesktop) {
        var back = path.replace(/^\/desktop/, '') || '/';
        w.location.replace(back + search + hash);
        return;
    }

    // 2b. Normalisasi trailing slash akar sub-panel desktop agar tautan relatif konsisten
    if (inDesktop && (path === '/desktop/admin' || path === '/desktop/guru' || path === '/desktop/kreasi')) {
        w.location.replace(path + '/' + search + hash);
        return;
    }

    // 3. Jika sedang di subhalaman /desktop/... (selain Beranda desktop/index.html),
    //    pasang kelas & kerangka Desktop Widescreen Shell secara otomatis
    var isDesktopHome = path === '/desktop' || path === '/desktop/' || path === '/desktop/index' || path === '/desktop/index.html';
    var isAdmin = path === '/desktop/admin' || path.indexOf('/desktop/admin/') === 0;
    var isGuru = path === '/desktop/guru' || path.indexOf('/desktop/guru/') === 0;
    if (inDesktop && !isDesktopHome) {
        doc.documentElement.classList.add('arg-desktop-mode');
        if (isAdmin) doc.documentElement.classList.add('arg-desktop-admin');
        if (isGuru) doc.documentElement.classList.add('arg-desktop-guru');

        var css = doc.createElement('link');
        css.rel = 'stylesheet';
        css.href = '/desktop/shell/desktop-shell.css';
        doc.head.appendChild(css);

        var js = doc.createElement('script');
        js.src = '/desktop/shell/desktop-shell.js';
        js.defer = true;
        doc.head.appendChild(js);
    }

    w.ArgPlatform = {
        mode: inDesktop ? 'desktop' : 'mobile',
        role: isAdmin ? 'admin' : (isGuru ? 'guru' : 'student'),
        isDesktop: inDesktop,
        isMobile: !inDesktop
    };
})(window, document);
