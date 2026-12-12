/* =========================================================================
   xp-core.js — Satu sumber kebenaran untuk XP, Level, Bonus & Hadiah.
   XP dikumpulkan dari: Latihan, Ruang Kreasi, Kelas, Arena Argumen, Bonus.
   Total XP → Level (gelar) → Buku Rapor → Hadiah dari tim Argumentasi.
   ========================================================================= */
(function (w) {
    'use strict';

    var KEYS = {
        latihan: 'latihanPointsCendekia',
        kreasi: 'kreasiPointsArg',
        kelas: 'kelasPointsArg',
        game: 'gamePointsArg',
        bonus: 'bonusPointsArg'
    };
    var SUMBER_LABEL = {
        latihan: 'Latihan Analisis', kreasi: 'Ruang Kreasi', kelas: 'Masuk Kelas',
        game: 'Arena Argumen', bonus: 'Bonus & Streak'
    };
    var LEDGER_KEY = 'arg_xp_ledger_v1';
    var STATE_KEY = 'arg_bonus_state_v1';
    var KLAIM_KEY = 'arg_hadiah_klaim_v1';
    var GAME_DAILY_CAP = 150;   // batas XP dari Arena per hari (anti "farming")

    /* ---- LEVEL / GELAR ---- */
    var LEVELS = [
        { min: 0,    nama: 'Pemula Nalar',        ikon: 'fa-seedling' },
        { min: 100,  nama: 'Penyusun Tesis',      ikon: 'fa-feather-pointed' },
        { min: 300,  nama: 'Pemburu Bukti',       ikon: 'fa-magnifying-glass' },
        { min: 600,  nama: 'Analis Logika',       ikon: 'fa-scale-balanced' },
        { min: 1000, nama: 'Ahli Argumen',        ikon: 'fa-gavel' },
        { min: 1500, nama: 'Master Debat',        ikon: 'fa-crown' },
        { min: 2000, nama: 'Maestro Argumentasi', ikon: 'fa-trophy' }
    ];

    /* ---- HADIAH (UBAH DI SINI BILA TIM MENGGANTI DAFTAR HADIAH) ----
       tipe 'digital' = otomatis tampil sebagai lencana di Buku Rapor.
       tipe 'fisik'   = dikirim tim Argumentasi setelah klaim diverifikasi. */
    var HADIAH = [
        { id: 'h100',  xp: 100,  tipe: 'digital', ikon: 'fa-feather-pointed', warna: '#10b981', nama: 'Lencana Penyusun Tesis',  ket: 'Lencana digital pertamamu, tampil di Buku Rapor.' },
        { id: 'h300',  xp: 300,  tipe: 'digital', ikon: 'fa-magnifying-glass', warna: '#0ea5e9', nama: 'Lencana Pemburu Bukti',   ket: 'Tanda kamu mahir menimbang fakta dan opini.' },
        { id: 'h600',  xp: 600,  tipe: 'fisik',   ikon: 'fa-pen',              warna: '#f59e0b', nama: 'Bolpoin Argumentasi',     ket: 'Bolpoin eksklusif Argumentasi dari tim kami.' },
        { id: 'h1000', xp: 1000, tipe: 'fisik',   ikon: 'fa-book',             warna: '#8b5cf6', nama: 'Notebook Argumentasi',    ket: 'Buku catatan eksklusif untuk menulis tesis dan argumenmu.' },
        { id: 'h1500', xp: 1500, tipe: 'fisik',   ikon: 'fa-gift',             warna: '#ec4899', nama: 'Paket Alat Tulis',        ket: 'Bolpoin, pensil, dan stiker Argumentasi dalam satu paket.' },
        { id: 'h2000', xp: 2000, tipe: 'fisik',   ikon: 'fa-trophy',           warna: '#ef4444', nama: 'Hadiah Utama Kejutan',    ket: 'Hadiah spesial untuk Maestro Argumentasi.' }
    ];

    /* ---- BONUS STREAK ---- */
    var STREAK_MILESTONE = [
        { hari: 3,  xp: 15,  label: 'Streak 3 hari' },
        { hari: 7,  xp: 50,  label: 'Streak 7 hari' },
        { hari: 14, xp: 100, label: 'Streak 14 hari' },
        { hari: 30, xp: 250, label: 'Streak 30 hari' }
    ];

    function int(v) { v = parseInt(v, 10); return isFinite(v) && v > 0 ? v : 0; }
    function lsGet(k) { try { return w.localStorage.getItem(k); } catch (e) { return null; } }
    function lsSet(k, v) { try { w.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
    function jsonGet(k, def) { try { var r = JSON.parse(lsGet(k)); return r == null ? def : r; } catch (e) { return def; } }

    function hariIni(offset) {
        var d = new Date(); if (offset) d.setDate(d.getDate() + offset);
        var m = String(d.getMonth() + 1).padStart(2, '0'), t = String(d.getDate()).padStart(2, '0');
        return d.getFullYear() + '-' + m + '-' + t;
    }

    function rincian() {
        var o = {}; Object.keys(KEYS).forEach(function (s) { o[s] = int(lsGet(KEYS[s])); }); return o;
    }
    function total() {
        var r = rincian(), t = 0; Object.keys(r).forEach(function (s) { t += r[s]; }); return t;
    }
    function level(xp) {
        if (xp == null) xp = total();
        var idx = 0; LEVELS.forEach(function (l, i) { if (xp >= l.min) idx = i; });
        var cur = LEVELS[idx], next = LEVELS[idx + 1] || null;
        var persen = next ? Math.round(((xp - cur.min) / (next.min - cur.min)) * 100) : 100;
        return { indeks: idx, no: idx + 1, nama: cur.nama, ikon: cur.ikon, min: cur.min, berikut: next, persen: Math.max(0, Math.min(100, persen)), sisa: next ? next.min - xp : 0 };
    }

    function ledger() { var l = jsonGet(LEDGER_KEY, []); return Array.isArray(l) ? l : []; }
    function catat(sumber, xp, ket) {
        var l = ledger(); l.push({ t: Date.now(), s: sumber, xp: xp, k: String(ket || '').slice(0, 80) });
        if (l.length > 150) l = l.slice(l.length - 150);
        lsSet(LEDGER_KEY, JSON.stringify(l));
    }

    /* Tambah XP ke sumber tertentu. Mengembalikan XP yang benar-benar masuk. */
    function tambah(sumber, n, ket) {
        n = int(n); if (!KEYS[sumber] || !n) return 0;
        lsSet(KEYS[sumber], String(int(lsGet(KEYS[sumber])) + n));
        catat(sumber, n, ket);
        try { w.dispatchEvent(new CustomEvent('argxp:berubah', { detail: { sumber: sumber, xp: n } })); } catch (e) {}
        return n;
    }

    function state() {
        var s = jsonGet(STATE_KEY, {});
        if (!s || typeof s !== 'object') s = {};
        s.streak = int(s.streak); s.terbaik = int(s.terbaik); s.milestone = s.milestone || {};
        return s;
    }
    function simpanState(s) { lsSet(STATE_KEY, JSON.stringify(s)); }

    /* Streak yang masih "hidup" (terakhir klaim hari ini / kemarin). */
    function streakAktif() {
        var s = state();
        if (s.terakhir === hariIni() || s.terakhir === hariIni(-1)) return s.streak;
        return 0;
    }
    function sudahKlaimHariIni() { return state().terakhir === hariIni(); }
    function bonusHarianXp(streakBaru) { return 5 + Math.min(Math.max(streakBaru - 1, 0), 6) * 2; }

    function klaimHarian() {
        var s = state(), today = hariIni();
        if (s.terakhir === today) return { ok: false, alasan: 'sudah' };
        s.streak = (s.terakhir === hariIni(-1)) ? s.streak + 1 : 1;
        s.terbaik = Math.max(s.terbaik, s.streak);
        s.terakhir = today;
        var xp = bonusHarianXp(s.streak), extra = [];
        STREAK_MILESTONE.forEach(function (m) {
            var key = String(m.hari);
            if (s.streak === m.hari && !s.milestone[key]) { s.milestone[key] = today; extra.push(m); }
        });
        simpanState(s);
        tambah('bonus', xp, 'Bonus harian (streak ' + s.streak + ' hari)');
        var xpExtra = 0;
        extra.forEach(function (m) { xpExtra += tambah('bonus', m.xp, m.label); });
        return { ok: true, xp: xp, xpExtra: xpExtra, streak: s.streak, milestone: extra };
    }

    /* Sisa kuota XP dari Arena Argumen hari ini. */
    function sisaKuotaGame() {
        var s = state(), g = s.game || {};
        return g.tgl === hariIni() ? Math.max(0, GAME_DAILY_CAP - int(g.xp)) : GAME_DAILY_CAP;
    }
    function tambahGame(n, ket) {
        n = int(n); if (!n) return 0;
        var s = state(), today = hariIni();
        if (!s.game || s.game.tgl !== today) s.game = { tgl: today, xp: 0 };
        var boleh = Math.min(n, Math.max(0, GAME_DAILY_CAP - int(s.game.xp)));
        if (boleh <= 0) return 0;
        s.game.xp = int(s.game.xp) + boleh; simpanState(s);
        return tambah('game', boleh, ket || 'Arena Argumen');
    }

    /* ---- Identitas siswa ---- */
    function idSiswa() {
        var id = lsGet('arg_unique_student_id');
        if (!id) { id = 'ARG-' + Math.floor(100 + Math.random() * 900); lsSet('arg_unique_student_id', id); }
        return id;
    }
    function siswa() {
        return {
            nama: lsGet('namaSiswaCendekia') || '',
            sekolah: lsGet('sekolahSiswaCendekia') || '',
            tglLahir: lsGet('tglLahirSiswaCendekia') || '',
            foto: lsGet('fotoSiswaCendekia') || '',
            verified: lsGet('statusKartuSiswa') === 'verified',
            id: idSiswa()
        };
    }

    /* ---- Hadiah & klaim ---- */
    function terbuka() { var x = total(); return HADIAH.filter(function (h) { return x >= h.xp; }); }
    function klaimMap() { var m = jsonGet(KLAIM_KEY, {}); return m && typeof m === 'object' ? m : {}; }
    function hash36(str) { var h = 5381; for (var i = 0; i < str.length; i++) { h = ((h << 5) + h + str.charCodeAt(i)) | 0; } return Math.abs(h).toString(36).toUpperCase(); }
    function klaim(idHadiah) {
        var h = HADIAH.filter(function (x) { return x.id === idHadiah; })[0];
        if (!h) return { ok: false, alasan: 'Hadiah tidak dikenal.' };
        if (total() < h.xp) return { ok: false, alasan: 'XP belum cukup.' };
        var m = klaimMap();
        if (m[idHadiah]) return { ok: true, sudah: true, data: m[idHadiah] };
        var sw = siswa(), tgl = hariIni();
        var kode = sw.id + '-' + h.id.toUpperCase() + '-' + hash36(sw.id + '|' + h.id + '|' + tgl + '|' + sw.nama).slice(0, 5);
        m[idHadiah] = { kode: kode, tgl: tgl, nama: sw.nama, sekolah: sw.sekolah, xp: total() };
        lsSet(KLAIM_KEY, JSON.stringify(m));
        return { ok: true, sudah: false, data: m[idHadiah] };
    }

    w.ArgXP = {
        KEYS: KEYS, SUMBER_LABEL: SUMBER_LABEL, LEVELS: LEVELS, HADIAH: HADIAH, STREAK_MILESTONE: STREAK_MILESTONE,
        GAME_DAILY_CAP: GAME_DAILY_CAP,
        total: total, rincian: rincian, level: level, ledger: ledger, tambah: tambah,
        klaimHarian: klaimHarian, sudahKlaimHariIni: sudahKlaimHariIni, streakAktif: streakAktif, bonusHarianXp: bonusHarianXp,
        state: state, tambahGame: tambahGame, sisaKuotaGame: sisaKuotaGame,
        siswa: siswa, idSiswa: idSiswa, terbuka: terbuka, klaim: klaim, klaimMap: klaimMap, hariIni: hariIni,
        ALL_STORAGE_KEYS: [KEYS.game, KEYS.bonus, LEDGER_KEY, STATE_KEY, KLAIM_KEY]
    };
})(window);
