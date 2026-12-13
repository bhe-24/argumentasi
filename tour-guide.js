/* =========================================================================
   tour-guide.js — Engine Tur Petunjuk Aplikasi Halus & Nyaman Dipandang
   Digunakan di seluruh halaman penting Siswa & Guru.
   Fitur:
   - Cutout SVG scrim ringan 60fps (tanpa 4-div backdrop-filter lag!)
   - Smooth auto-scroll & animasi spotlight ring elastis
   - Kartu panduan glass modern dengan mini maskot, progress bar, tip cepat
   - Navigasi Kembali / Lewati / Lanjut + dukungan keyboard (←/→/Esc)
   - Tombol melayang mini (? Panduan) untuk mengulang tur halaman kapan saja
   - Auto-jalan sekali pada kunjungan pertama (setelah konten siap)
   ========================================================================= */
(function (w, d) {
    'use strict';

    var STORAGE_PREFIX = 'arg_tour_page_v2_';
    var styleInjected = false;
    var activeSession = null;

    function resolveRelPath() {
        var p = (w.location && w.location.pathname) || '';
        return /\/(guru|latihan|admin|kreasi)\//i.test(p) ? '../' : '';
    }

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function injectStyles() {
        if (styleInjected || d.getElementById('atgStyles')) return;
        styleInjected = true;
        var st = d.createElement('style');
        st.id = 'atgStyles';
        st.textContent = [
            '.atg-root{position:fixed;inset:0;z-index:100100;opacity:0;transition:opacity .26s ease;pointer-events:auto}',
            '.atg-root.atg-on{opacity:1}',
            '.atg-svg{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:auto}',
            '.atg-ring{position:fixed;border-radius:18px;border:2.5px solid #34d399;box-shadow:0 0 0 4px rgba(255,255,255,.92),0 0 0 9px rgba(16,185,129,.28),0 14px 32px rgba(6,78,59,.28);pointer-events:none;transition:left .34s cubic-bezier(.22,1,.36,1),top .34s cubic-bezier(.22,1,.36,1),width .34s cubic-bezier(.22,1,.36,1),height .34s cubic-bezier(.22,1,.36,1);animation:atgHalo 2.2s ease-in-out infinite}',
            '@keyframes atgHalo{0%,100%{box-shadow:0 0 0 3px rgba(255,255,255,.94),0 0 0 8px rgba(16,185,129,.28),0 12px 28px rgba(6,78,59,.25)}50%{box-shadow:0 0 0 3px rgba(255,255,255,.98),0 0 0 13px rgba(16,185,129,.42),0 16px 34px rgba(5,150,105,.32)}}',
            '.atg-card{position:fixed;z-index:100110;background:linear-gradient(160deg,#ffffff 0%,#f5fdf9 100%);border:1px solid rgba(16,185,129,.25);border-radius:24px;box-shadow:0 20px 48px rgba(6,24,20,.32),inset 0 1px 0 #fff;padding:16px 16px 14px;transition:left .32s cubic-bezier(.22,1,.36,1),top .32s cubic-bezier(.22,1,.36,1),opacity .22s ease,transform .24s ease;font-family:Poppins,system-ui,sans-serif}',
            '.atg-card.atg-swap{opacity:.25;transform:translateY(4px) scale(.985)}',
            '.atg-arrow{position:absolute;width:16px;height:16px;background:#ffffff;border-left:1px solid rgba(16,185,129,.25);border-top:1px solid rgba(16,185,129,.25);transform:translateX(-50%) rotate(45deg);pointer-events:none;transition:left .3s ease}',
            '.atg-arrow.atg-bot{border-left:none;border-top:none;border-right:1px solid rgba(16,185,129,.25);border-bottom:1px solid rgba(16,185,129,.25);background:#f5fdf9}',
            '.atg-bar-bg{height:5px;border-radius:99px;background:#e2e8f0;overflow:hidden;margin:10px 0 11px}',
            '.atg-bar-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,#10b981,#f59e0b);transition:width .36s cubic-bezier(.22,1,.36,1)}',
            '.atg-fab{position:fixed;right:14px;bottom:16px;z-index:9000;display:inline-flex;align-items:center;gap:6px;padding:8px 13px;border-radius:999px;background:linear-gradient(135deg,#059669,#0d9488);color:#fff;font:700 11px/1 Poppins,system-ui,sans-serif;border:1.5px solid rgba(255,255,255,.85);box-shadow:0 8px 22px rgba(5,150,105,.32);cursor:pointer;transition:transform .18s ease,box-shadow .18s ease}',
            '.atg-fab:active{transform:scale(.93)}',
            '.atg-mascot{width:40px;height:40px;object-fit:contain;flex-shrink:0;filter:drop-shadow(0 4px 8px rgba(5,150,105,.22));animation:atgBob 2.4s ease-in-out infinite}',
            '@keyframes atgBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}',
            '@media (prefers-reduced-motion:reduce){.atg-ring,.atg-mascot,.atg-card{animation:none!important;transition:none!important}}'
        ].join('\n');
        d.head.appendChild(st);
    }

    function isElementVisible(el) {
        if (!el) return false;
        var st = w.getComputedStyle ? w.getComputedStyle(el) : null;
        if (st && (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0')) return false;
        var r = el.getBoundingClientRect();
        return r.width > 4 && r.height > 4;
    }

    function resolveTarget(step) {
        if (!step) return null;
        if (typeof step.target === 'function') return step.target();
        if (typeof step.selector === 'string') {
            var list = step.selector.split(',');
            for (var i = 0; i < list.length; i++) {
                var el = d.querySelector(list[i].trim());
                if (el && isElementVisible(el)) return el;
            }
            return d.querySelector(list[0].trim());
        }
        return null;
    }

    function stopActive(markDone) {
        if (!activeSession) return;
        var sess = activeSession;
        activeSession = null;
        if (markDone && sess.storageKey) {
            try { w.localStorage.setItem(sess.storageKey, 'true'); } catch (e) {}
        }
        w.removeEventListener('scroll', sess.onTrack, true);
        w.removeEventListener('resize', sess.onTrack);
        d.removeEventListener('keydown', sess.onKey);
        if (sess.root) {
            sess.root.classList.remove('atg-on');
            setTimeout(function () { if (sess.root && sess.root.parentNode) sess.root.parentNode.removeChild(sess.root); }, 250);
        }
        if (typeof sess.onFinish === 'function') {
            try { sess.onFinish(Boolean(markDone)); } catch (e) {}
        }
    }

    function start(config) {
        if (!config || !Array.isArray(config.steps) || !config.steps.length) return;
        injectStyles();
        if (activeSession) stopActive(false);

        var rel = resolveRelPath();
        var pageId = config.pageId || 'page';
        var storageKey = config.storageKey || (STORAGE_PREFIX + pageId);
        var roleLabel = config.roleLabel || 'Panduan Aplikasi';

        var root = d.createElement('div');
        root.id = 'atgOverlay';
        root.className = 'atg-root';
        root.setAttribute('role', 'dialog');
        root.setAttribute('aria-modal', 'true');
        root.innerHTML =
            '<svg class="atg-svg" preserveAspectRatio="none">' +
                '<defs><mask id="atgCutMask"><rect x="0" y="0" width="100%" height="100%" fill="#ffffff"></rect><rect id="atgHole" x="0" y="0" width="0" height="0" rx="16" ry="16" fill="#000000"></rect></mask></defs>' +
                '<rect x="0" y="0" width="100%" height="100%" fill="rgba(6, 24, 20, 0.56)" mask="url(#atgCutMask)"></rect>' +
            '</svg>' +
            '<div id="atgRing" class="atg-ring" style="left:0;top:0;width:0;height:0;opacity:0"></div>' +
            '<div id="atgCard" class="atg-card" style="left:16px;top:80px;width:320px">' +
                '<div id="atgArrow" class="atg-arrow" style="left:50%;top:-9px"></div>' +
                '<div style="display:flex;align-items:flex-start;gap:10px">' +
                    '<img id="atgMascot" class="atg-mascot" src="' + rel + 'assets/mascot/Happy.png" alt="Maskot">' +
                    '<div style="flex:1;min-width:0">' +
                        '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px">' +
                            '<span id="atgBadge" style="font-size:9.5px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:#047857;background:#d1fae5;padding:2px 8px;border-radius:99px"></span>' +
                            '<button id="atgClose" type="button" aria-label="Tutup tur" style="width:24px;height:24px;border-radius:99px;border:none;background:#f1f5f9;color:#64748b;font-size:11px;cursor:pointer;display:flex;align-items:center;justify-content:center"><i class="fas fa-xmark"></i></button>' +
                        '</div>' +
                        '<h4 id="atgTitle" style="margin:5px 0 0;font-size:13.5px;font-weight:800;color:#0f172a;line-height:1.25"></h4>' +
                    '</div>' +
                '</div>' +
                '<p id="atgDesc" style="margin:8px 0 0;font-size:11.5px;color:#475569;line-height:1.55"></p>' +
                '<div id="atgTip" style="display:none;margin-top:8px;padding:7px 10px;border-radius:12px;background:#fffbeb;border:1px solid #fde68a;font-size:10.5px;color:#92400e;line-height:1.45"></div>' +
                '<div class="atg-bar-bg"><div id="atgBar" class="atg-bar-fill" style="width:0%"></div></div>' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
                    '<button id="atgSkip" type="button" style="border:none;background:transparent;color:#64748b;font:700 11px/1 Poppins,sans-serif;padding:7px 6px;cursor:pointer">Lewati</button>' +
                    '<div style="display:flex;align-items:center;gap:6px">' +
                        '<button id="atgPrev" type="button" style="border:1px solid #e2e8f0;background:#fff;color:#334155;font:700 11px/1 Poppins,sans-serif;padding:8px 11px;border-radius:12px;cursor:pointer">Kembali</button>' +
                        '<button id="atgNext" type="button" style="border:none;background:linear-gradient(135deg,#059669,#0d9488);color:#fff;font:800 11px/1 Poppins,sans-serif;padding:9px 14px;border-radius:12px;cursor:pointer;box-shadow:0 6px 14px rgba(5,150,105,.28)">Lanjut <i class="fas fa-arrow-right" style="margin-left:4px;font-size:10px"></i></button>' +
                    '</div>' +
                '</div>' +
            '</div>';
        d.body.appendChild(root);

        var idx = 0;
        var rafPending = false;
        var hole = root.querySelector('#atgHole');
        var ring = root.querySelector('#atgRing');
        var card = root.querySelector('#atgCard');
        var arrow = root.querySelector('#atgArrow');

        function positionCurrent() {
            if (!activeSession) return;
            var step = config.steps[idx];
            var target = resolveTarget(step);
            var vw = w.innerWidth, vh = w.innerHeight;
            var appFrame = d.getElementById('appMainFrame') || d.querySelector('.max-w-md');
            var frameRect = appFrame ? appFrame.getBoundingClientRect() : { left: 0, right: vw };
            var boundL = Math.max(12, frameRect.left + 12);
            var boundR = Math.min(vw - 12, frameRect.right - 12);
            var cardW = Math.min(344, Math.max(256, boundR - boundL));
            card.style.width = cardW + 'px';

            if (!target || !isElementVisible(target)) {
                hole.setAttribute('width', '0'); hole.setAttribute('height', '0');
                ring.style.opacity = '0';
                arrow.style.display = 'none';
                var ch = card.offsetHeight || 200;
                card.style.left = Math.round((vw - cardW) / 2) + 'px';
                card.style.top = Math.round(Math.max(20, (vh - ch) / 2)) + 'px';
                return;
            }

            var rect = target.getBoundingClientRect();
            var pad = step.pad != null ? step.pad : 7;
            var L = Math.max(4, Math.round(rect.left - pad));
            var T = Math.max(4, Math.round(rect.top - pad));
            var R = Math.min(vw - 4, Math.round(rect.right + pad));
            var B = Math.min(vh - 4, Math.round(rect.bottom + pad));
            var W = Math.max(28, R - L);
            var H = Math.max(28, B - T);

            hole.setAttribute('x', String(L));
            hole.setAttribute('y', String(T));
            hole.setAttribute('width', String(W));
            hole.setAttribute('height', String(H));

            ring.style.opacity = '1';
            ring.style.left = L + 'px';
            ring.style.top = T + 'px';
            ring.style.width = W + 'px';
            ring.style.height = H + 'px';

            var cx = L + W / 2;
            var cardL = Math.round(Math.max(boundL, Math.min(boundR - cardW, cx - cardW / 2)));
            var cardH = card.offsetHeight || 210;
            var gap = 16;
            var below = true;
            var cardT = B + gap;

            if (cardT + cardH > vh - 14) {
                if (T - gap - cardH >= 14) {
                    below = false;
                    cardT = Math.round(T - gap - cardH);
                } else {
                    below = false;
                    cardT = Math.max(14, vh - cardH - 14);
                }
            }
            card.style.left = cardL + 'px';
            card.style.top = cardT + 'px';

            arrow.style.display = 'block';
            var arrL = Math.round(Math.max(26, Math.min(cardW - 26, cx - cardL)));
            arrow.style.left = arrL + 'px';
            if (below) {
                arrow.classList.remove('atg-bot');
                arrow.style.top = '-9px';
                arrow.style.bottom = 'auto';
            } else {
                arrow.classList.add('atg-bot');
                arrow.style.top = 'auto';
                arrow.style.bottom = '-9px';
            }
        }

        function onTrack() {
            if (rafPending) return;
            rafPending = true;
            w.requestAnimationFrame(function () {
                rafPending = false;
                positionCurrent();
            });
        }

        function showStep(n) {
            if (n < 0) n = 0;
            if (n >= config.steps.length) { stopActive(true); return; }
            idx = n;
            var step = config.steps[idx];
            var total = config.steps.length;

            if (typeof step.beforeStep === 'function') {
                try { step.beforeStep(); } catch (e) {}
            }

            card.classList.add('atg-swap');
            root.querySelector('#atgBadge').textContent = (step.section || roleLabel) + ' · ' + (idx + 1) + '/' + total;
            root.querySelector('#atgTitle').textContent = step.title || '';
            root.querySelector('#atgDesc').textContent = step.desc || '';
            var tipEl = root.querySelector('#atgTip');
            if (step.tip) {
                tipEl.innerHTML = '<i class="fas fa-lightbulb" style="color:#f59e0b;margin-right:5px"></i>' + esc(step.tip);
                tipEl.style.display = 'block';
            } else {
                tipEl.style.display = 'none';
            }
            var mImg = root.querySelector('#atgMascot');
            if (mImg) mImg.src = rel + 'assets/mascot/' + (step.mascot || (idx === total - 1 ? 'Happy.png' : (idx % 2 === 0 ? 'Happy.png' : 'Oke.png')));

            root.querySelector('#atgBar').style.width = Math.round(((idx + 1) / total) * 100) + '%';
            root.querySelector('#atgPrev').style.display = idx === 0 ? 'none' : 'inline-block';
            root.querySelector('#atgNext').innerHTML = idx === total - 1
                ? 'Selesai <i class="fas fa-circle-check" style="margin-left:4px;font-size:11px"></i>'
                : 'Lanjut <i class="fas fa-arrow-right" style="margin-left:4px;font-size:10px"></i>';

            var target = resolveTarget(step);
            if (target && typeof target.scrollIntoView === 'function') {
                try { target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' }); } catch (e) {}
            }

            setTimeout(function () {
                positionCurrent();
                card.classList.remove('atg-swap');
            }, 170);
            setTimeout(positionCurrent, 420);
        }

        function onKey(e) {
            if (!activeSession) return;
            if (e.key === 'Escape') { stopActive(true); }
            else if (e.key === 'ArrowRight' || e.key === 'Enter') { showStep(idx + 1); }
            else if (e.key === 'ArrowLeft') { if (idx > 0) showStep(idx - 1); }
        }

        root.querySelector('#atgSkip').addEventListener('click', function () { stopActive(true); });
        root.querySelector('#atgClose').addEventListener('click', function () { stopActive(true); });
        root.querySelector('#atgPrev').addEventListener('click', function () { showStep(idx - 1); });
        root.querySelector('#atgNext').addEventListener('click', function () { showStep(idx + 1); });
        root.querySelector('.atg-svg').addEventListener('click', function () { showStep(idx + 1); });

        activeSession = { root: root, storageKey: storageKey, onTrack: onTrack, onKey: onKey, onFinish: config.onFinish };
        w.addEventListener('scroll', onTrack, true);
        w.addEventListener('resize', onTrack);
        d.addEventListener('keydown', onKey);

        w.requestAnimationFrame(function () { root.classList.add('atg-on'); });
        showStep(0);
    }

    function attachFab(config) {
        if (config.showFab === false || d.getElementById('atgFabBtn')) return;
        injectStyles();
        var btn = d.createElement('button');
        btn.id = 'atgFabBtn';
        btn.type = 'button';
        btn.className = 'atg-fab';
        btn.title = 'Buka Tur Petunjuk Halaman Ini';
        btn.innerHTML = '<i class="fas fa-compass"></i><span>Panduan</span>';
        if (config.fabBottom) btn.style.bottom = config.fabBottom;
        btn.addEventListener('click', function () { start(config); });
        d.body.appendChild(btn);
    }

    function init(config) {
        if (!config || !config.pageId) return;
        var storageKey = config.storageKey || (STORAGE_PREFIX + config.pageId);
        config.storageKey = storageKey;

        function boot() {
            attachFab(config);
            var params = new URLSearchParams(w.location.search || '');
            var force = params.get('tour') === '1';
            var done = false;
            try { done = w.localStorage.getItem(storageKey) === 'true'; } catch (e) {}

            if (force || (!done && config.autoStart !== false)) {
                var checkReady = function (tries) {
                    if (typeof config.waitFor === 'function' && !config.waitFor()) {
                        if (tries > 0) setTimeout(function () { checkReady(tries - 1); }, 350);
                        return;
                    }
                    start(config);
                };
                setTimeout(function () { checkReady(18); }, config.delayMs || 650);
            }
        }

        if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot);
        else boot();
    }

    function resetAll() {
        try {
            for (var i = w.localStorage.length - 1; i >= 0; i--) {
                var k = w.localStorage.key(i);
                if (k && (k.indexOf(STORAGE_PREFIX) === 0 || k === 'arg_tour_welcome_done_v1')) {
                    w.localStorage.removeItem(k);
                }
            }
        } catch (e) {}
    }

    w.TourGuide = { init: init, start: start, stop: stopActive, resetAll: resetAll, STORAGE_PREFIX: STORAGE_PREFIX };
})(window, document);
