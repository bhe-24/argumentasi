/* =========================================================================
   arena-engine.js — Engine bersama untuk 4 cabang permainan Arena Argumen:
   1. fakta    -> arena-fakta.html    (Kilat Fakta & Opini)
   2. struktur -> arena-struktur.html (Susun Kerangka)
   3. logika   -> arena-logika.html   (Detektif Logika)
   4. debat    -> arena-debat.html    (Duel Tanggapan)
   Fitur: Maskot reaktif, Mini-Rapor Permainan, sinkron AI latar belakang
          lintas bidang (Teks Pilihan, Artikel Berita, Handout), & XP Rapor.
   ========================================================================= */
(function (w) {
    'use strict';

    var AI_PACK_KEY = 'arg_arena_ai_pack_v1';
    var AI_POOL_KEY = 'arg_arena_ai_pool_v2';
    var BEST_KEY = 'arg_arena_best_v1';
    var LOG_KEY = 'arg_grafik_nilaiku_log_v1';
    var RONDE = 10, NYAWA = 3;
    var inFlightAiSync = false;

    var FALASI = [
        'Generalisasi tergesa-gesa',
        'Serangan pribadi (ad hominem)',
        'Lereng licin (slippery slope)',
        'Dilema palsu',
        'Ikut-ikutan (bandwagon)',
        'Sebab-akibat keliru',
        'Dari ketidaktahuan',
        'Orang-orangan sawah (straw man)',
        'Otoritas tidak relevan'
    ];

    var MODES = {
        fakta: {
            key: 'fakta',
            file: 'arena-fakta.html',
            nama: 'Kilat Fakta & Opini',
            singkat: 'Fakta & Opini',
            sub: 'Membaca Kritis & Verifikasi Bukti',
            ket: 'Geser kartu ke kanan untuk Fakta atau ke kiri untuk Opini sebelum waktu habis!',
            tip: 'Fakta bisa dibuktikan dengan data, tanggal, atau sumber resmi. Opini berisi penilaian seperti "paling", "seharusnya", atau "menurut saya".',
            ikon: 'fa-scale-unbalanced',
            warna: 'linear-gradient(155deg,#064e3b 0%,#059669 55%,#14b8a6 100%)',
            aksen: '#059669',
            waktu: 10
        },
        struktur: {
            key: 'struktur',
            file: 'arena-struktur.html',
            nama: 'Susun Kerangka',
            singkat: 'Susun Kerangka',
            sub: 'Anatomi Teks Argumentasi',
            ket: 'Kenali cepat peran setiap kalimat: Tesis pembuka, Badan Argumen, atau Kesimpulan!',
            tip: 'Tesis menyatakan sikap/posisi awal, Argumen memaparkan alasan dan bukti, sedangkan Kesimpulan menegaskan kembali tesis.',
            ikon: 'fa-sitemap',
            warna: 'linear-gradient(155deg,#1e3a8a 0%,#2563eb 55%,#38bdf8 100%)',
            aksen: '#2563eb',
            waktu: 12
        },
        logika: {
            key: 'logika',
            file: 'arena-logika.html',
            nama: 'Detektif Logika',
            singkat: 'Detektif Logika',
            sub: 'Menyimak Kritis & Sesat Pikir',
            ket: 'Selidiki kutipan debat berikut dan bongkar kesalahan logika (fallacy) di balik argumennya!',
            tip: 'Perhatikan apakah pembicara menyerang pribadi, menyimpulkan terlalu cepat, atau memaksakan dua pilihan ekstrem.',
            ikon: 'fa-magnifying-glass',
            warna: 'linear-gradient(155deg,#78350f 0%,#d97706 55%,#f59e0b 100%)',
            aksen: '#d97706',
            waktu: 16
        },
        debat: {
            key: 'debat',
            file: 'arena-debat.html',
            nama: 'Duel Tanggapan',
            singkat: 'Duel Tanggapan',
            sub: 'Berbicara Santun & Sanggahan Kuat',
            ket: 'Hadapi klaim lawan dalam forum diskusi! Pilih tanggapan yang paling logis, kuat buktinya, dan santun.',
            tip: 'Sanggahan terbaik menjawab inti argumen lawan dengan data/solusi konkret tanpa emosi atau menyerang pribadi.',
            ikon: 'fa-comments',
            warna: 'linear-gradient(155deg,#881337 0%,#e11d48 55%,#fb7185 100%)',
            aksen: '#e11d48',
            waktu: 18
        }
    };

    /* ---- BANK SOAL LOKAL LENGKAP (SIAP INSTAN 0ms + DIGABUNG DENGAN PAKET AI) ---- */
    var BANK = {
        fakta: [
            ['Indonesia memproklamasikan kemerdekaannya pada 17 Agustus 1945.', 'fakta', 'Tanggal sejarah tercatat resmi dan dapat diverifikasi.', 'Materi Dasar'],
            ['Air murni membeku pada suhu 0 derajat Celsius pada tekanan udara normal.', 'fakta', 'Hasil pengukuran ilmiah yang objektif dan dapat diuji ulang.', 'Handout IPA & Literasi'],
            ['Menurut Sensus Penduduk 2020 BPS, jumlah penduduk Indonesia sekitar 270 juta jiwa.', 'fakta', 'Menyertakan sumber data resmi (BPS) yang dapat diperiksa.', 'Teks Argumentasi Pilihan'],
            ['Teks argumentasi tersusun atas tesis, rangkaian argumen, dan penegasan ulang.', 'fakta', 'Merupakan struktur baku teks argumentasi dalam kaidah kebahasaan.', 'Peta Materi Argumentasi'],
            ['Sumpah Pemuda diikrarkan pada tanggal 28 Oktober 1928 di Jakarta.', 'fakta', 'Peristiwa dan tanggal tercatat dalam arsip sejarah nasional.', 'Artikel Berita'],
            ['Sampah plastik konvensional membutuhkan puluhan hingga ratusan tahun untuk terurai alami.', 'fakta', 'Didukung banyak riset lingkungan yang dapat diverifikasi.', 'Teks Argumentasi Pilihan'],
            ['Seharusnya seluruh sekolah masuk lebih siang agar siswa tidak mengantuk di kelas.', 'opini', 'Kata "seharusnya" menunjukkan saran/harapan subjektif.', 'Teks Argumentasi Pilihan'],
            ['Bahasa Indonesia adalah pelajaran paling menyenangkan dibandingkan mata pelajaran lain.', 'opini', 'Frasa "paling menyenangkan" bersifat penilaian pribadi.', 'Diskusi Kelas'],
            ['Menurut saya, membaca buku cetak selalu jauh lebih nyaman daripada membaca layar ponsel.', 'opini', 'Diawali "menurut saya" yang menandai sudut pandang subjektif.', 'Artikel Literasi'],
            ['Yogyakarta adalah kota paling indah dan paling ramah bagi pelajar di Indonesia.', 'opini', 'Kata "paling indah" tidak memiliki tolok ukur objektif tunggal.', 'Teks Argumentasi Pilihan'],
            ['Makanan tradisional Nusantara pasti lebih lezat daripada makanan cepat saji modern.', 'opini', 'Soal rasa dan kelezatan bergantung pada selera masing-masing orang.', 'Artikel Budaya'],
            ['Sebaiknya pemerintah memperbanyak jalur sepeda aman di setiap kawasan pendidikan.', 'opini', 'Kata "sebaiknya" menyatakan usulan atau rekomendasi penulis.', 'Teks Argumentasi Pilihan']
        ].map(function (r) { return { t: r[0], j: r[1], pen: r[2], src: r[3] }; }),

        struktur: [
            ['Sekolah sebaiknya menerapkan hari bebas kendaraan bermotor pribadi satu kali setiap pekan.', 'tesis', 'Menyatakan gagasan/posisi awal penulis dengan penanda "sebaiknya".', 'Teks Argumentasi Pilihan'],
            ['Satu unit bus sekolah mampu menggantikan puluhan sepeda motor sehingga kemacetan di gerbang berkurang drastis.', 'argumen', 'Memberikan alasan logis dan dampak nyata untuk memperkuat tesis.', 'Teks Argumentasi Pilihan'],
            ['Oleh karena itu, program hari bebas kendaraan pribadi layak diterapkan secara bertahap di sekolah kita.', 'kesimpulan', 'Konjungsi "Oleh karena itu" menegaskan kembali simpulan akhir teks.', 'Teks Argumentasi Pilihan'],
            ['Menurut penulis, kebiasaan membaca lima belas menit setiap pagi perlu dijalankan oleh seluruh siswa.', 'tesis', 'Memperkenalkan isu sekaligus sikap penulis di bagian pembuka.', 'Artikel Literasi'],
            ['Siswa yang rutin membaca memiliki kosakata lebih luas sehingga lebih terampil menyusun paragraf argumen.', 'argumen', 'Menjelaskan hubungan sebab-akibat yang mendukung gagasan utama.', 'Handout Argumentasi'],
            ['Dengan demikian, pembiasaan literasi pagi patut dijaga sebagai budaya positif sekolah.', 'kesimpulan', 'Frasa "Dengan demikian" merangkum pembuktian menjadi penegasan ulang.', 'Artikel Literasi'],
            ['Penggunaan kemasan plastik sekali pakai di kantin sekolah harus mulai dikurangi sekarang juga.', 'tesis', 'Mengemukakan klaim posisi yang tegas sebagai pembuka argumen.', 'Teks Lingkungan'],
            ['Data bank sampah sekolah menunjukkan 65 persen limbah harian berasal dari gelas dan sedotan plastik.', 'argumen', 'Menyajikan bukti angka konkret untuk menguatkan pendapat penulis.', 'Artikel Berita'],
            ['Simpulannya, membawa botol minum sendiri adalah langkah sederhana namun berdampak besar bagi lingkungan.', 'kesimpulan', 'Penanda "Simpulannya" menutup uraian dengan penegasan solusi.', 'Teks Lingkungan'],
            ['Saya berpendapat bahwa ruang terbuka hijau di sekitar permukiman kota wajib diperluas.', 'tesis', 'Frasa "Saya berpendapat" langsung memaparkan posisi awal penulis.', 'Teks Argumentasi Pilihan'],
            ['Pepohonan rindang membantu menurunkan suhu udara siang hari dan menyerap polutan kendaraan bermotor.', 'argumen', 'Memaparkan alasan ilmiah yang memperkuat tesis utama.', 'Handout Materi'],
            ['Jadi, perluasan taman kota bukan sekadar hiasan, melainkan kebutuhan pokok kesehatan warga.', 'kesimpulan', 'Kata "Jadi" menandai kalimat penutup yang menegaskan kembali gagasan.', 'Teks Argumentasi Pilihan']
        ].map(function (r) { return { t: r[0], j: r[1], pen: r[2], src: r[3] }; }),

        logika: [
            ['Dua temanku malas membaca buku, jadi seluruh siswa di sekolah ini pasti tidak suka membaca.', 0, 'Menarik kesimpulan untuk seluruh kelompok dari dua contoh saja disebut generalisasi tergesa-gesa.', 'Forum Diskusi'],
            ['Pendapatmu tentang kebersihan kelas tidak perlu didengar, kamu sendiri kemarin lupa piket.', 1, 'Menyerang pribadi pembicara alih-alih isi argumennya disebut serangan pribadi (ad hominem).', 'Debat Kelas'],
            ['Kalau siswa boleh membawa tablet hari ini, besok semua berhenti mencatat dan nilai satu sekolah langsung hancur.', 2, 'Meramalkan rentetan bencana ekstrem tanpa bukti kausal disebut lereng licin (slippery slope).', 'Artikel Pendidikan'],
            ['Pilih saja: kamu setuju penuh dengan aturan baru ini atau kamu memang ingin sekolah kita kacau.', 3, 'Memaksa hanya dua pilihan ekstrem padahal ada jalan tengah disebut dilema palsu.', 'Debat OSIS'],
            ['Semua orang mengikuti tren tantangan video itu, jadi pasti kegiatan tersebut aman dan benar.', 4, 'Menganggap benar sesuatu hanya karena ramai diikuti disebut ikut-ikutan (bandwagon).', 'Artikel Berita'],
            ['Setiap aku memakai sepatu biru, kelas kami menang lomba. Jadi sepatu biru penyebab kemenangan kami.', 5, 'Dua kejadian kebetulan bersamaan belum tentu berhubungan sebab-akibat.', 'Handout Logika'],
            ['Belum ada ilmuwan yang bisa membuktikan makhluk itu tidak ada, jadi makhluk itu pasti nyata.', 6, 'Menyimpulkan benar hanya karena belum terbukti salah disebut argumen dari ketidaktahuan.', 'Peta Materi Pos H'],
            ['Kamu mengusulkan pengurangan tugas rumah? Berarti kamu ingin siswa tidak belajar sama sekali!', 7, 'Memelintir pendapat lawan menjadi ekstrem agar mudah diserang disebut orang-orangan sawah (straw man).', 'Forum Siswa'],
            ['Aktor terkenal itu mempromosikan suplemen kesehatan ini, jadi secara medis produk ini pasti paling ampuh.', 8, 'Keahlian atau ketenaran di bidang seni tidak otomatis menjadi otoritas medis.', 'Artikel Berita'],
            ['Saran dokter itu agar rutin berolahraga pasti salah karena ia sendiri jarang berlari pagi.', 1, 'Menolak isi saran hanya dengan menyerang kondisi pribadi pembicara (ad hominem).', 'Teks Argumentasi Pilihan']
        ].map(function (r) { return { t: r[0], j: r[1], pen: r[2], src: r[3] }; }),

        debat: [
            {
                konteks: 'Rapat OSIS membahas pembatasan ponsel saat jam istirahat di kantin.',
                klaim: 'Melarang ponsel di jam istirahat tidak berguna karena siswa tetap bisa membuka ponsel sepulang sekolah.',
                opsi: [
                    'Jeda layar 30 menit di jam istirahat tetap bermanfaat melatih komunikasi tatap muka dan memulihkan fokus sebelum pelajaran berikutnya.',
                    'Kamu bicara begitu karena kamu sendiri kecanduan bermain gim di ponsel setiap hari.',
                    'Semua aturan sekolah memang tidak pernah berhasil ditaati siswa mana pun.',
                    'Kalau begitu tidak usah ada jam istirahat sama sekali di sekolah.'
                ],
                j: 0,
                pen: 'Sanggahan ini tetap santun, fokus pada inti klaim, dan menunjukkan manfaat konkret yang terukur.',
                src: 'Diskusi OSIS'
            },
            {
                konteks: 'Diskusi kelas mengenai program literasi wajib baca 15 menit setiap pagi.',
                klaim: 'Waktu 15 menit terlalu singkat sehingga mustahil meningkatkan kemampuan menulis teks argumentasi.',
                opsi: [
                    'Jika dilakukan rutin 5 hari sepekan, 15 menit terkumpul menjadi lebih dari 50 jam membaca per tahun yang nyata memperkaya kosakata dan contoh argumen.',
                    'Siapa pun yang menolak membaca berarti tidak peduli pada masa depan pendidikan.',
                    'Program ini sudah keputusan final sehingga tidak perlu dibahas lagi.',
                    'Kalau malas membaca, sebaiknya tidak usah ikut pelajaran Bahasa Indonesia.'
                ],
                j: 0,
                pen: 'Mematahkan klaim dengan perhitungan akumulasi logis tanpa merendahkan lawan bicara.',
                src: 'Artikel Literasi'
            },
            {
                konteks: 'Forum pelajar membahas pengurangan kemasan plastik sekali pakai di kantin sekolah.',
                klaim: 'Membawa wadah minum sendiri merepotkan siswa sehingga program pengurangan plastik sebaiknya dibatalkan.',
                opsi: [
                    'Ketidaknyamanan di awal bisa diatasi dengan menyediakan stasiun isi ulang air minum gratis di koridor, sekaligus memangkas sampah plastik harian.',
                    'Siswa zaman sekarang memang serba manja dan tidak mau sedikit repot.',
                    'Kalau tidak mau bawa tumbler, nanti seluruh bumi akan tenggelam besok pagi.',
                    'Semua sekolah lain melakukannya, jadi kita wajib ikut tanpa alasan apa pun.'
                ],
                j: 0,
                pen: 'Mengakui kendala lawan lalu menawarkan solusi realistis berbasis manfaat lingkungan.',
                src: 'Teks Argumentasi Pilihan'
            },
            {
                konteks: 'Debat antarkelas membahas penggunaan AI sebagai alat bantu belajar menulis.',
                klaim: 'Penggunaan AI dalam belajar menulis harus dilarang total karena membuat siswa berhenti berpikir sendiri.',
                opsi: [
                    'Alih-alih melarang total, AI dapat dibatasi sebagai pemberi umpan balik struktur dan logika sementara draf gagasan utama tetap ditulis siswa.',
                    'Pendapat itu kuno karena orang yang menolak teknologi pasti tertinggal zaman.',
                    'Jika AI tidak dipakai, berarti siswa tidak boleh memakai kamus atau perpustakaan juga.',
                    'Semua siswa memakai AI setiap hari, maka pasti AI selalu benar.'
                ],
                j: 0,
                pen: 'Menghindari dilema palsu dengan menyajikan solusi tengah yang mendidik dan terukur.',
                src: 'Artikel Pendidikan Digital'
            },
            {
                konteks: 'Musyawarah kelas membahas transportasi pelajar menuju sekolah.',
                klaim: 'Transportasi umum tidak mungkin dipilih pelajar karena jalurnya selalu kalah cepat dibanding motor pribadi.',
                opsi: [
                    'Dengan jadwal berangkat teratur dan titik jemput strategis dekat permukiman, bus sekolah justru menekan biaya harian dan risiko kecelakaan pelajar.',
                    'Kamu berkata begitu hanya karena rumahmu dekat dengan sekolah.',
                    'Naik motor pribadi pasti selalu membuat semua siswa terlambat dan melanggar aturan.',
                    'Tidak ada gunanya berdiskusi jika tidak semua siswa setuju.'
                ],
                j: 0,
                pen: 'Memperluas pertimbangan dengan faktor keselamatan, efisiensi biaya, dan penjadwalan konkret.',
                src: 'Teks Argumentasi Pilihan'
            },
            {
                konteks: 'Diskusi kelompok menanggapi artikel berita tentang jam belajar malam.',
                klaim: 'Belajar hingga larut malam selalu menghasilkan nilai ujian lebih tinggi daripada belajar singkat namun terjadwal.',
                opsi: [
                    'Riset tidur remaja menunjukkan kurang tidur menurunkan daya ingat; belajar terjadwal 60 menit dengan istirahat cukup lebih efektif mempertahankan pemahaman.',
                    'Orang yang belajar sampai malam pasti hanya pura-pura rajin di depan orang tuanya.',
                    'Kalau tidur lebih awal, tidak mungkin ada siswa yang mendapat nilai kurang.',
                    'Temanku tidur jam delapan dan nilainya bagus, jadi tidur cepat otomatis bikin juara.'
                ],
                j: 0,
                pen: 'Berbasis penjelasan ilmiah yang logis tanpa generalisasi tergesa-gesa atau serangan pribadi.',
                src: 'Handout Literasi Kritis'
            }
        ]
    };

    var $ = function (id) { return document.getElementById(id); };
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function acak(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function fmt(n) { return (w.ArgXP && ArgXP.fmt) ? ArgXP.fmt(n) : String(n || 0); }
    function predikat(n) { return n >= 90 ? 'A' : n >= 80 ? 'B' : n >= 70 ? 'C' : 'D'; }
    var NAMA_PRED = { A: 'Sangat Baik', B: 'Baik', C: 'Cukup', D: 'Perlu Latihan' };

    /* ---- ANTRIAN AI SEGAR NON-REPEATING + BANK 10.000 SOAL ANTI-ULANG ---- */
    function sigOf(item) {
        if (w.ArenaBank && w.ArenaBank.normalizeSig) return w.ArenaBank.normalizeSig(item);
        var raw = typeof item === 'string' ? item : (item && (item.t || item.klaim)) || '';
        return String(raw).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 96);
    }

    function bacaPoolAi() {
        var def = { seed: Math.floor(Math.random() * 900000) + 100000, lastSyncTs: 0, sumber: [], usedTitles: [], pool: { fakta: [], struktur: [], logika: [], debat: [] } };
        try {
            var raw = JSON.parse(localStorage.getItem(AI_POOL_KEY) || 'null');
            if (raw && raw.pool) {
                def.seed = raw.seed || def.seed;
                def.lastSyncTs = raw.lastSyncTs || 0;
                def.sumber = Array.isArray(raw.sumber) ? raw.sumber : [];
                def.usedTitles = Array.isArray(raw.usedTitles) ? raw.usedTitles : [];
                ['fakta', 'struktur', 'logika', 'debat'].forEach(function (m) {
                    def.pool[m] = Array.isArray(raw.pool[m]) ? raw.pool[m] : [];
                });
            }
        } catch (e) {}
        return def;
    }

    function simpanPoolAi(p) {
        try { localStorage.setItem(AI_POOL_KEY, JSON.stringify(p)); } catch (e) {}
    }

    function bacaPackAi() {
        var p = bacaPoolAi();
        if (p.sumber.length || ['fakta', 'struktur', 'logika', 'debat'].some(function (m) { return p.pool[m].length > 0; })) {
            return { sumber: p.sumber, pack: p.pool, ts: p.lastSyncTs };
        }
        try {
            var raw = JSON.parse(localStorage.getItem(AI_PACK_KEY) || 'null');
            if (raw && raw.pack) return raw;
        } catch (e) {}
        return null;
    }

    function perluSyncAi(p, focusMode) {
        var modes = focusMode ? [focusMode] : ['fakta', 'struktur', 'logika', 'debat'];
        var stokMenipis = modes.some(function (m) { return (p.pool[m] || []).length < 4; });
        var kadaluarsa = !p.lastSyncTs || (Date.now() - p.lastSyncTs > 12 * 3600 * 1000);
        return stokMenipis || kadaluarsa;
    }

    function segarkanPackAiLatar(cb, opts) {
        opts = opts || {};
        try {
            var p = bacaPoolAi();
            if (!opts.force && !perluSyncAi(p, opts.mode)) {
                if (cb) cb(p);
                return;
            }
            if (typeof navigator !== 'undefined' && navigator.onLine === false) {
                if (cb) cb(p);
                return;
            }
            if (inFlightAiSync) return;
            inFlightAiSync = true;

            var nextSeed = opts.nextSeed ? ((Number(p.seed) || 100000) + 1 + Math.floor(Math.random() * 97)) : (Number(p.seed) || 100000);
            fetch('/api/central', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'arena_pack',
                    force: Boolean(opts.force),
                    batchSeed: nextSeed,
                    excludeTitles: p.usedTitles || []
                })
            }).then(function (r) { return r.ok ? r.json() : null; })
              .then(function (d) {
                  if (!d) return;
                  var cur = bacaPoolAi();
                  cur.seed = nextSeed;
                  if (Array.isArray(d.sumber) && d.sumber.length) {
                      cur.sumber = d.sumber;
                      d.sumber.forEach(function (s) {
                          if (s && s.judul && cur.usedTitles.indexOf(s.judul) === -1) cur.usedTitles.push(s.judul);
                      });
                      if (cur.usedTitles.length > 24) cur.usedTitles = cur.usedTitles.slice(cur.usedTitles.length - 24);
                  }
                  if (d.pack && !d.isFallback) {
                      cur.lastSyncTs = Date.now();
                      ['fakta', 'struktur', 'logika', 'debat'].forEach(function (m) {
                          var incoming = Array.isArray(d.pack[m]) ? d.pack[m] : [];
                          var qMap = {};
                          cur.pool[m].forEach(function (x) { qMap[sigOf(x)] = true; });
                          incoming.forEach(function (item) {
                              var sg = sigOf(item);
                              if (!sg || qMap[sg]) return;
                              if (w.ArenaBank && w.ArenaBank.isAiSeen && w.ArenaBank.isAiSeen(sg)) return;
                              qMap[sg] = true;
                              var copy = Object.assign({}, item, { asal: 'ai', sig: sg, uid: 'ai_' + m + '_' + sg.slice(0, 14) });
                              cur.pool[m].push(copy);
                          });
                          if (cur.pool[m].length > 24) cur.pool[m] = cur.pool[m].slice(cur.pool[m].length - 24);
                      });
                  }
                  simpanPoolAi(cur);
                  if (cb) cb(cur, d);
              }).catch(function () {
                  if (cb) cb(bacaPoolAi(), null);
              }).finally(function () {
                  inFlightAiSync = false;
              });
        } catch (e) {
            inFlightAiSync = false;
        }
    }

    function ambilSoalRonde(modeKey, count) {
        count = count || RONDE;
        var p = bacaPoolAi();
        var aiQueue = p.pool[modeKey] || [];
        var aiPicked = [];
        var maxAiPerRonde = Math.min(3, count);

        while (aiQueue.length && aiPicked.length < maxAiPerRonde) {
            var cand = aiQueue.shift();
            var sg = (cand && cand.sig) || sigOf(cand);
            if (!sg) continue;
            if (w.ArenaBank && w.ArenaBank.isAiSeen && w.ArenaBank.isAiSeen(sg)) continue;
            if (w.ArenaBank && w.ArenaBank.markAiSeen) w.ArenaBank.markAiSeen(sg);
            cand.asal = 'ai';
            aiPicked.push(cand);
        }
        p.pool[modeKey] = aiQueue;
        simpanPoolAi(p);

        var sisaNeed = count - aiPicked.length;
        var bankPicked = [];
        if (w.ArenaBank && w.ArenaBank.takeUnique) {
            bankPicked = w.ArenaBank.takeUnique(modeKey, sisaNeed);
        } else {
            bankPicked = acak(BANK[modeKey] || []).slice(0, sisaNeed).map(function (q, idx) {
                return Object.assign({}, q, { asal: 'bank', nomor: idx + 1 });
            });
        }

        // Hindari bentrok kalimat antara AI & bank dalam ronde yang sama
        var usedSig = {};
        aiPicked.forEach(function (q) { usedSig[sigOf(q)] = true; });
        var finalList = aiPicked.slice();
        bankPicked.forEach(function (q) {
            var sg = sigOf(q);
            if (!usedSig[sg]) {
                usedSig[sg] = true;
                finalList.push(q);
            }
        });
        if (finalList.length < count && w.ArenaBank && w.ArenaBank.takeUnique) {
            var extra = w.ArenaBank.takeUnique(modeKey, count - finalList.length);
            extra.forEach(function (q) { finalList.push(q); });
        }

        // Jika stok AI segar untuk cabang ini mulai menipis (< 4), tarik batch rotasi baru di latar belakang
        if (aiQueue.length < 4) {
            segarkanPackAiLatar(null, { force: false, nextSeed: true, mode: modeKey });
        }

        return acak(finalList).slice(0, count);
    }

    function gabungBank(modeKey) {
        var p = bacaPoolAi();
        var aiList = p.pool[modeKey] || [];
        var sampleBank = [];
        if (w.ArenaBank && w.ArenaBank.getQuestionByIndex) {
            var st = w.ArenaBank.getStats(modeKey);
            for (var i = 0; i < 12; i++) {
                sampleBank.push(w.ArenaBank.getQuestionByIndex(modeKey, (st.cursor + i) % w.ArenaBank.PER_BRANCH));
            }
        } else {
            sampleBank = BANK[modeKey] || [];
        }
        var seen = {};
        var merged = [];
        aiList.concat(sampleBank).forEach(function (item) {
            var sig = sigOf(item);
            if (!sig || seen[sig]) return;
            seen[sig] = true;
            merged.push(item);
        });
        return merged;
    }

    function getBankStats(modeKey) {
        var p = bacaPoolAi();
        var aiCount = modeKey ? (p.pool[modeKey] || []).length : ['fakta', 'struktur', 'logika', 'debat'].reduce(function (a, k) { return a + (p.pool[k] || []).length; }, 0);
        if (w.ArenaBank && w.ArenaBank.getStats) {
            var st = w.ArenaBank.getStats(modeKey);
            st.aiQueueCount = aiCount;
            return st;
        }
        return { cursor: 0, perBranch: 2500, totalBank: 10000, cycle: 1, seenTotalAll: 0, seenAiCount: 0, aiQueueCount: aiCount };
    }

    /* ---- AUDIO & HAPTIK ---- */
    var suara = true;
    try { suara = localStorage.getItem('arg_arena_suara') !== '0'; } catch (e) {}
    function bunyi(f, d, tipe) {
        if (!suara) return;
        try {
            var C = w.AudioContext || w.webkitAudioContext; if (!C) return;
            bunyi.c = bunyi.c || new C(); var c = bunyi.c, o = c.createOscillator(), g = c.createGain();
            o.type = tipe || 'sine'; o.frequency.value = f; g.gain.value = 0.055; o.connect(g); g.connect(c.destination);
            o.start(); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + d); o.stop(c.currentTime + d);
        } catch (e) {}
    }
    function getar(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
    function confettiBurst() {
        var warna = ['#f59e0b', '#10b981', '#ec4899', '#6366f1', '#22d3ee', '#ef4444'];
        for (var i = 0; i < 42; i++) {
            var s = document.createElement('span'); s.className = 'arena-confetti';
            s.style.left = Math.random() * 100 + 'vw'; s.style.background = warna[i % warna.length];
            s.style.animationDelay = (Math.random() * 0.5) + 's'; s.style.animationDuration = (1.8 + Math.random() * 1.2) + 's';
            s.style.borderRadius = i % 3 ? '2px' : '50%';
            document.body.appendChild(s);
            setTimeout(function (el) { el.remove(); }.bind(null, s), 3400);
        }
    }

    function readBest() { try { return JSON.parse(localStorage.getItem(BEST_KEY) || '{}') || {}; } catch (e) { return {}; } }
    function saveBest(modeKey, skor) {
        var b = readBest();
        if (skor > (b[modeKey] || 0)) { b[modeKey] = skor; try { localStorage.setItem(BEST_KEY, JSON.stringify(b)); } catch (e) {} return true; }
        return false;
    }

    /* ---- MASKOT REAKTIF ---- */
    function mascotImg(file, cls) {
        return '<img src="assets/mascot/' + file + '" alt="Maskot Argumentasi" class="' + (cls || 'w-14 h-14 object-contain') + '" draggable="false">';
    }
    function setLiveMascot(file, pesan) {
        var box = $('liveMascot');
        if (!box) return;
        box.innerHTML = '<div class="mascot-float shrink-0">' + mascotImg(file, 'w-11 h-11 object-contain drop-shadow') + '</div>' +
            '<div class="bg-white/90 border border-slate-200 rounded-2xl rounded-bl-sm px-3 py-1.5 text-[10.5px] font-semibold text-slate-700 shadow-xs leading-snug">' + esc(pesan) + '</div>';
    }

    /* ---- INISIALISASI HALAMAN CABANG ---- */
    function initBranch(modeKey) {
        var M = MODES[modeKey];
        if (!M) return;

        var G = null, timerId = null;

        // Render shell halaman cabang
        var app = $('arenaApp');
        if (!app) return;

        var lainnya = Object.keys(MODES).filter(function (k) { return k !== modeKey; }).map(function (k) {
            var o = MODES[k];
            return '<a href="' + o.file + '" class="flex flex-col items-center p-2.5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 active:scale-95 transition text-center">' +
                '<div class="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm mb-1" style="background:' + o.warna + '"><i class="fas ' + o.ikon + '"></i></div>' +
                '<span class="text-[9.5px] font-bold text-slate-700 leading-tight">' + esc(o.singkat) + '</span></a>';
        }).join('');

        app.innerHTML =
            '<header class="fixed w-full max-w-md z-50 px-4 py-3 flex items-center justify-between shadow-md text-white" style="background:' + M.aksen + '">' +
                '<div class="flex items-center gap-2.5 min-w-0">' +
                    '<a href="index.html" class="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center shrink-0 active:scale-95 transition"><i class="fas fa-arrow-left text-sm"></i></a>' +
                    '<div class="min-w-0"><h1 class="font-bold text-sm leading-tight truncate">' + esc(M.nama) + '</h1><p class="text-[9.5px] text-white/80 truncate">' + esc(M.sub) + '</p></div>' +
                '</div>' +
                '<div class="flex items-center gap-1.5 shrink-0">' +
                    '<button id="btnSuara" type="button" class="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center text-xs"><i class="fas ' + (suara ? 'fa-volume-high' : 'fa-volume-xmark') + '"></i></button>' +
                    '<a href="rapor.html" class="text-[10.5px] font-extrabold text-amber-950 bg-amber-300 rounded-full px-2.5 py-1.5 flex items-center gap-1"><i class="fas fa-star"></i><span id="hdXp">0</span></a>' +
                '</div>' +
            '</header>' +
            '<div class="h-[58px] shrink-0" style="background:' + M.aksen + '"></div>' +

            /* LAYAR INTRO */
            '<section id="scrIntro" class="flex-grow flex flex-col">' +
                '<div class="aurora px-4 pt-4 pb-16 text-white relative" style="background:' + M.warna + '">' +
                    '<div class="relative z-10 flex items-center gap-3.5">' +
                        '<div class="mascot-float shrink-0">' + mascotImg('Happy.png', 'w-20 h-20 object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.28)]') + '</div>' +
                        '<div class="min-w-0">' +
                            '<span class="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wider bg-white/20 border border-white/30 px-2 py-0.5 rounded-full"><i class="fas ' + M.ikon + '"></i> Cabang Arena</span>' +
                            '<h2 class="font-extrabold text-xl leading-tight mt-1">' + esc(M.nama) + '</h2>' +
                            '<p class="text-[11px] text-white/90 mt-1 leading-snug">' + esc(M.ket) + '</p>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
                '<div class="-mt-10 px-4 relative z-20 pb-6 space-y-3 flex-grow">' +
                    '<div class="grid grid-cols-3 gap-2 rise">' +
                        '<div class="glass rounded-2xl p-2.5 text-center"><p id="stBest" class="font-black text-lg text-slate-800 leading-none">0</p><p class="text-[8.5px] font-semibold text-slate-500 mt-1">Rekor Terbaik</p></div>' +
                        '<div class="glass rounded-2xl p-2.5 text-center"><p id="stKuota" class="font-black text-lg text-amber-600 leading-none">300</p><p class="text-[8.5px] font-semibold text-slate-500 mt-1">Kuota XP/Hari</p></div>' +
                        '<div class="glass rounded-2xl p-2.5 text-center"><p class="font-black text-lg text-emerald-600 leading-none">' + M.waktu + ' dtk</p><p class="text-[8.5px] font-semibold text-slate-500 mt-1">Waktu/Soal</p></div>' +
                    '</div>' +
                    '<div class="bg-white rounded-2xl border border-slate-200 p-3.5 rise space-y-2.5">' +
                        '<div class="flex items-center justify-between gap-2">' +
                            '<p class="text-[11px] font-extrabold text-slate-800"><i class="fas fa-database text-emerald-600 mr-1"></i>Bank 10.000 Soal Anti-Ulang</p>' +
                            '<span id="aiSyncPill" class="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200"><i class="fas fa-sparkles mr-1"></i><span id="aiQueueBadge">AI Siap</span></span>' +
                        '</div>' +
                        '<div>' +
                            '<div class="flex items-center justify-between text-[10px] text-slate-600 mb-1">' +
                                '<span>Terjawab unik: <strong id="bankProgTxt" class="text-slate-900">0 / 2.500</strong></span>' +
                                '<span id="bankCycTxt" class="font-bold text-emerald-700">Putaran #1</span>' +
                            '</div>' +
                            '<div class="h-1.5 bg-slate-100 rounded-full overflow-hidden"><div id="bankProgBar" class="h-full rounded-full transition-all duration-300" style="width:0%;background:' + M.aksen + '"></div></div>' +
                            '<p class="text-[9.5px] text-slate-400 mt-1">Rasio anti-ulang <strong class="text-slate-600">1:10.000</strong> — soal yang sudah dijawab tidak diulang hingga satu siklus tuntas.</p>' +
                        '</div>' +
                        '<div class="pt-2 border-t border-slate-100 flex items-start justify-between gap-2">' +
                            '<div class="min-w-0">' +
                                '<p class="text-[10.5px] font-bold text-slate-700"><i class="fas fa-lightbulb text-amber-500 mr-1"></i>Strategi Maskot</p>' +
                                '<p class="text-[10.5px] text-slate-500 leading-relaxed mt-0.5">' + esc(M.tip) + '</p>' +
                                '<p id="aiSumberTxt" class="text-[9px] text-slate-400 mt-1 truncate">Sumber AI: Teks Pilihan, Artikel Berita &amp; Handout</p>' +
                            '</div>' +
                            '<button id="btnSyncAi" type="button" title="Tarik batch soal AI segar baru" class="shrink-0 text-[9.5px] font-bold px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-200 transition active:scale-95 flex items-center gap-1"><i class="fas fa-arrows-rotate"></i> Segarkan</button>' +
                        '</div>' +
                    '</div>' +
                    '<button id="btnMulai" type="button" class="shine w-full text-white font-extrabold py-3.5 rounded-2xl text-sm shadow-lg active:scale-95 transition flex items-center justify-center gap-2" style="background:' + M.warna + '"><i class="fas fa-play"></i> Mulai Ronde (10 Soal)</button>' +
                    '<div class="pt-1"><p class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">Cabang Arena Lainnya</p><div class="grid grid-cols-3 gap-2">' + lainnya + '</div></div>' +
                '</div>' +
            '</section>' +

            /* LAYAR BERMAIN */
            '<section id="scrPlay" class="hidden flex-grow flex-col px-4 pt-3 pb-5">' +
                '<div class="flex items-center justify-between mb-2">' +
                    '<div id="hearts" class="flex gap-1 text-rose-500 text-base"></div>' +
                    '<div class="text-[11px] font-extrabold text-slate-600">Soal <span id="qNo">1</span>/<span id="qTot">10</span></div>' +
                    '<div class="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-0.5"><i class="fas fa-star text-amber-500 mr-1"></i><span id="skorNow">0</span></div>' +
                '</div>' +
                '<div class="h-2.5 bg-slate-200 rounded-full overflow-hidden"><div id="timerBar" class="timer-fill h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600" style="width:100%"></div></div>' +
                '<div class="flex items-center justify-between gap-2 mt-2.5 mb-2">' +
                    '<div id="liveMascot" class="flex items-center gap-2 min-w-0 flex-1"></div>' +
                    '<span id="comboBadge" class="hidden shrink-0 text-[10.5px] font-black text-white bg-gradient-to-r from-orange-400 to-rose-500 rounded-full px-2.5 py-1 shadow"></span>' +
                '</div>' +
                '<div id="stage" class="flex-grow flex flex-col justify-center"></div>' +
                '<div id="feedback" class="hidden glass-pop rounded-2xl p-3.5 mt-3 border text-[11.5px] leading-relaxed" style="background:rgba(255,255,255,.94)">' +
                    '<p id="fbJudul" class="font-extrabold text-sm"></p>' +
                    '<p id="fbIsi" class="text-slate-600 mt-0.5"></p>' +
                    '<button id="btnLanjut" type="button" class="mt-2.5 w-full text-white font-bold text-xs py-2.5 rounded-xl active:scale-95" style="background:' + M.aksen + '">Lanjut <i class="fas fa-arrow-right ml-1"></i></button>' +
                '</div>' +
            '</section>' +

            /* LAYAR MINI-RAPOR PERMAINAN + MASKOT */
            '<section id="scrEnd" class="hidden flex-grow flex-col">' +
                '<div class="aurora px-4 pt-3 pb-14 text-white text-center" style="background:' + M.warna + '">' +
                    '<div class="relative z-10">' +
                        '<div id="endMascot"></div>' +
                        '<h2 id="endJudul" class="font-extrabold text-xl mt-1">Ronde Selesai!</h2>' +
                        '<p id="endSub" class="text-[11px] text-white/85 mt-0.5"></p>' +
                    '</div>' +
                '</div>' +
                '<div class="-mt-8 px-4 relative z-20 pb-6 space-y-3">' +
                    '<div class="glass rounded-2xl p-3.5 rise" style="background:rgba(255,255,255,.9)">' +
                        '<div class="flex items-center justify-between border-b border-slate-100 pb-2 mb-2.5">' +
                            '<span class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500"><i class="fas fa-book-open-reader text-emerald-600 mr-1"></i>Rapor Ronde Permainan</span>' +
                            '<span id="endPredPill" class="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">Predikat A</span>' +
                        '</div>' +
                        '<div class="grid grid-cols-4 gap-1.5 text-center">' +
                            '<div class="bg-slate-50 rounded-xl p-2"><p id="endSkor" class="font-black text-base text-slate-800">0</p><p class="text-[8.5px] font-semibold text-slate-500">Skor</p></div>' +
                            '<div class="bg-slate-50 rounded-xl p-2"><p id="endAkurasi" class="font-black text-base text-emerald-600">0%</p><p class="text-[8.5px] font-semibold text-slate-500">Nilai</p></div>' +
                            '<div class="bg-slate-50 rounded-xl p-2"><p id="endCombo" class="font-black text-base text-rose-500">0</p><p class="text-[8.5px] font-semibold text-slate-500">Combo</p></div>' +
                            '<div class="bg-amber-50 rounded-xl p-2"><p id="endXp" class="font-black text-base text-amber-600">+0</p><p class="text-[8.5px] font-semibold text-amber-700">XP</p></div>' +
                        '</div>' +
                        '<p id="endXpInfo" class="text-[10px] text-slate-500 mt-2 text-center"></p>' +
                    '</div>' +
                    '<div id="endRekap" class="bg-white border border-slate-200 rounded-2xl p-3.5 text-[11px] text-slate-600 leading-relaxed"></div>' +
                    '<div class="grid grid-cols-2 gap-2.5">' +
                        '<button id="btnMainLagi" type="button" class="text-white font-bold text-xs py-3 rounded-xl active:scale-95 shadow-sm" style="background:' + M.aksen + '"><i class="fas fa-rotate-right mr-1"></i> Main Lagi</button>' +
                        '<a href="rapor.html" class="bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-xs py-3 rounded-xl active:scale-95 flex items-center justify-center gap-1.5"><i class="fas fa-book-open-reader"></i> Buku Rapor</a>' +
                    '</div>' +
                    '<div class="grid grid-cols-3 gap-2 pt-1">' + lainnya + '</div>' +
                '</div>' +
            '</section>' +

            '<footer class="bg-white border-t border-slate-200 py-4 text-center shrink-0 mt-auto">' +
                '<img src="https://i.imgur.com/a9S8h2Z.png" alt="Logo" class="h-4 object-contain mx-auto mb-2 grayscale opacity-50">' +
                '<p class="text-[9px] text-slate-400 font-medium">&copy; 2026 Platform Argumentasi.</p>' +
            '</footer>';

        function tampil(id) {
            ['scrIntro', 'scrPlay', 'scrEnd'].forEach(function (s) {
                var el = $(s); if (!el) return;
                if (s === id) { el.classList.remove('hidden'); el.classList.add('flex'); }
                else { el.classList.add('hidden'); el.classList.remove('flex'); }
            });
            w.scrollTo(0, 0);
        }

        function segarkanInfoIntro() {
            var b = readBest();
            if ($('hdXp')) $('hdXp').textContent = fmt(w.ArgXP ? ArgXP.total() : 0);
            if ($('stBest')) $('stBest').textContent = b[modeKey] || 0;
            if ($('stKuota')) $('stKuota').textContent = fmt(w.ArgXP ? ArgXP.sisaKuotaGame() : 300);
            var st = getBankStats(modeKey);
            if ($('bankProgTxt')) $('bankProgTxt').textContent = fmt(st.cursor) + ' / ' + fmt(st.perBranch);
            if ($('bankCycTxt')) $('bankCycTxt').textContent = 'Putaran #' + (st.cycle || 1);
            if ($('bankProgBar')) $('bankProgBar').style.width = Math.min(100, Math.max(2, Math.round((st.cursor / Math.max(1, st.perBranch)) * 100))) + '%';
            if ($('aiQueueBadge')) {
                $('aiQueueBadge').textContent = st.aiQueueCount > 0 ? (st.aiQueueCount + ' AI Segar Siap') : 'Bank 10K Aktif';
            }
            var ai = bacaPackAi();
            if (ai && ai.sumber && ai.sumber.length && $('aiSumberTxt')) {
                $('aiSumberTxt').textContent = 'Sumber AI aktif: ' + ai.sumber.slice(0, 3).map(function (x) { return x.judul; }).join(' • ');
            }
        }

        function renderNyawa() {
            var h = '';
            for (var i = 0; i < NYAWA; i++) h += '<i class="fas fa-heart ' + (i < G.nyawa ? '' : 'opacity-20') + '"></i>';
            $('hearts').innerHTML = h;
        }
        function renderCombo() {
            var b = $('comboBadge');
            if (G.combo >= 2) {
                b.textContent = '🔥 x' + G.combo;
                b.classList.remove('hidden'); b.classList.remove('combo-pop'); void b.offsetWidth; b.classList.add('combo-pop');
            } else b.classList.add('hidden');
        }

        function mulaiTimer() {
            clearInterval(timerId);
            var total = M.waktu * 10, tick = total, bar = $('timerBar');
            bar.style.width = '100%';
            bar.className = 'timer-fill h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600';
            timerId = setInterval(function () {
                tick--;
                var p = Math.max(0, tick / total * 100);
                bar.style.width = p + '%';
                if (p < 35) bar.className = 'timer-fill h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500';
                if (tick <= 0) { clearInterval(timerId); jawab(null); }
            }, 100);
        }

        function pasangGeser() {
            if (pasangGeser._off) { pasangGeser._off(); pasangGeser._off = null; }
            var k = $('kartu'); if (!k) return;
            var x0 = null, dx = 0;
            function down(e) { if (G.kunci) return; x0 = (e.touches ? e.touches[0] : e).clientX; dx = 0; k.style.transition = 'none'; }
            function move(e) {
                if (x0 == null) return;
                dx = (e.touches ? e.touches[0] : e).clientX - x0;
                k.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 18) + 'deg)';
                $('tagKanan').style.opacity = dx > 20 ? Math.min(1, dx / 90) : 0;
                $('tagKiri').style.opacity = dx < -20 ? Math.min(1, -dx / 90) : 0;
            }
            function up() {
                if (x0 == null) return; x0 = null; k.style.transition = '';
                if (Math.abs(dx) > 85) jawab(dx > 0 ? 'fakta' : 'opini');
                else { k.style.transform = ''; $('tagKanan').style.opacity = 0; $('tagKiri').style.opacity = 0; }
            }
            k.addEventListener('touchstart', down, { passive: true });
            k.addEventListener('touchmove', move, { passive: true });
            k.addEventListener('touchend', up);
            k.addEventListener('mousedown', down);
            w.addEventListener('mousemove', move);
            w.addEventListener('mouseup', up);
            pasangGeser._off = function () { w.removeEventListener('mousemove', move); w.removeEventListener('mouseup', up); };
        }

        function soalBerikut() {
            if (G.i >= G.soal.length || G.nyawa <= 0) return selesai();
            var q = G.soal[G.i];
            G.kunci = false;
            $('qNo').textContent = G.i + 1;
            $('qTot').textContent = G.soal.length;
            $('skorNow').textContent = G.skor;
            $('feedback').classList.add('hidden');
            renderNyawa(); renderCombo();
            setLiveMascot(G.combo >= 2 ? 'Happy.png' : 'Oke.png', G.combo >= 2 ? 'Keren! Pertahankan kombomu!' : (q.src ? 'Diambil dari: ' + q.src : 'Baca baik-baik sebelum menjawab ya!'));

            var st = $('stage'), html = '';
            var provChip = q.asal === 'ai'
                ? '<span class="inline-flex items-center gap-1 text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full mb-1.5"><i class="fas fa-sparkles"></i>AI Segar</span>'
                : '<span class="inline-flex items-center gap-1 text-[9px] font-bold bg-slate-100 text-slate-500 border border-slate-200 px-2 py-0.5 rounded-full mb-1.5"><i class="fas fa-layer-group"></i>Soal #' + (q.nomor || (G.i + 1)) + ' / 2.500</span>';
            if (modeKey === 'fakta') {
                html = '<p class="text-[10.5px] font-bold text-slate-500 mb-2 text-center">Geser kiri <span class="text-rose-500">Opini</span> / kanan <span class="text-emerald-600">Fakta</span>, atau ketuk tombol</p>' +
                    '<div id="kartu" class="card-q glass rounded-3xl p-5 pt-9 text-center glass-pop mx-1 relative" style="background:rgba(255,255,255,.9);min-height:168px;display:flex;align-items:center;justify-content:center">' +
                        '<span class="absolute top-3 left-1/2 -translate-x-1/2 text-[9px] font-bold px-2 py-0.5 rounded-full ' + (q.asal === 'ai' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500 border border-slate-200') + '">' + (q.asal === 'ai' ? '✨ AI Segar' : 'Bank #' + (q.nomor || (G.i + 1)) + '/2.500') + '</span>' +
                        '<span id="tagKiri" class="absolute top-3 left-3 text-[10px] font-black text-rose-500 border-2 border-rose-400 rounded-lg px-2 py-0.5 opacity-0">OPINI</span>' +
                        '<span id="tagKanan" class="absolute top-3 right-3 text-[10px] font-black text-emerald-600 border-2 border-emerald-500 rounded-lg px-2 py-0.5 opacity-0">FAKTA</span>' +
                        '<p class="text-[14.5px] font-bold text-slate-800 leading-relaxed">' + esc(q.t) + '</p>' +
                    '</div>' +
                    '<div class="grid grid-cols-2 gap-3 mt-4">' +
                        '<button type="button" class="opt bg-white border-2 border-rose-200 rounded-2xl py-3.5 font-extrabold text-rose-600 text-sm" data-k="opini"><i class="fas fa-arrow-left mr-1.5"></i>Opini</button>' +
                        '<button type="button" class="opt bg-white border-2 border-emerald-200 rounded-2xl py-3.5 font-extrabold text-emerald-600 text-sm" data-k="fakta">Fakta<i class="fas fa-arrow-right ml-1.5"></i></button>' +
                    '</div>';
            } else if (modeKey === 'struktur') {
                html = '<div class="glass rounded-3xl p-4 mb-3 glass-pop" style="background:rgba(255,255,255,.88)">' +
                        '<div class="flex items-center justify-between gap-2 mb-1.5">' +
                            '<p class="text-[10px] uppercase tracking-widest font-bold text-sky-600"><i class="fas fa-quote-left mr-1"></i>Penggalan Teks</p>' +
                            provChip +
                        '</div>' +
                        '<p class="text-[14px] font-semibold text-slate-800 leading-relaxed">' + esc(q.t) + '</p>' +
                    '</div>' +
                    '<p class="text-[11px] font-bold text-slate-500 mb-2 text-center">Kalimat ini masuk bagian struktur…</p>' +
                    '<div class="grid grid-cols-3 gap-2">' +
                        [['tesis', 'Tesis', 'fa-flag', 'text-emerald-600'], ['argumen', 'Argumen', 'fa-shield-halved', 'text-sky-600'], ['kesimpulan', 'Kesimpulan', 'fa-circle-check', 'text-purple-600']].map(function (o) {
                            return '<button type="button" class="opt bg-white border-2 border-slate-200 rounded-2xl py-3.5 text-center" data-k="' + o[0] + '"><i class="fas ' + o[2] + ' ' + o[3] + ' text-lg"></i><p class="text-[11px] font-extrabold text-slate-700 mt-1">' + o[1] + '</p></button>';
                        }).join('') +
                    '</div>';
            } else if (modeKey === 'logika') {
                html = '<div class="glass rounded-3xl p-4 mb-3 glass-pop" style="background:rgba(255,255,255,.88)">' +
                        '<div class="flex items-center justify-between gap-2 mb-1.5">' +
                            '<p class="text-[10px] uppercase tracking-widest font-bold text-amber-600"><i class="fas fa-comments mr-1"></i>Kasus Debat</p>' +
                            provChip +
                        '</div>' +
                        '<p class="text-[13.5px] font-semibold text-slate-800 leading-relaxed">“' + esc(q.t) + '”</p>' +
                    '</div>' +
                    '<p class="text-[11px] font-bold text-slate-500 mb-2 text-center">Kesalahan logika apa yang terjadi?</p>' +
                    '<div class="space-y-2">' +
                        q.opsi.map(function (o, idx) {
                            return '<button type="button" class="opt w-full text-left bg-white border-2 border-slate-200 rounded-2xl px-4 py-2.5 text-[12px] font-bold text-slate-700" data-i="' + idx + '">' + esc(o) + '</button>';
                        }).join('') +
                    '</div>';
            } else {
                html = '<div class="glass rounded-3xl p-3.5 mb-2.5 glass-pop" style="background:rgba(255,255,255,.9)">' +
                        '<div class="flex items-center justify-between gap-2 mb-1">' +
                            '<p class="text-[9.5px] uppercase tracking-wider font-extrabold text-rose-600 truncate"><i class="fas fa-bullhorn mr-1"></i>' + esc(q.konteks || 'Situasi Debat') + '</p>' +
                            provChip +
                        '</div>' +
                        '<p class="text-[13px] font-bold text-slate-800 leading-relaxed">“' + esc(q.klaim) + '”</p>' +
                    '</div>' +
                    '<p class="text-[10.5px] font-bold text-slate-500 mb-1.5 text-center">Pilih tanggapan paling logis &amp; santun:</p>' +
                    '<div class="space-y-2">' +
                        q.opsi.map(function (o, idx) {
                            return '<button type="button" class="opt w-full text-left bg-white border-2 border-slate-200 rounded-2xl px-3.5 py-2.5 text-[11.5px] font-semibold text-slate-700 leading-snug" data-i="' + idx + '">' + esc(o) + '</button>';
                        }).join('') +
                    '</div>';
            }

            st.innerHTML = html;
            st.querySelectorAll('.opt').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    var k = btn.getAttribute('data-k');
                    jawab(k != null ? k : parseInt(btn.getAttribute('data-i'), 10));
                });
            });
            if (modeKey === 'fakta') pasangGeser();
            mulaiTimer();
        }

        function jawab(pilih) {
            if (!G || G.kunci) return;
            G.kunci = true;
            clearInterval(timerId);
            var q = G.soal[G.i];
            var benar = pilih !== null && pilih === q.j;
            document.querySelectorAll('#stage .opt').forEach(function (b) {
                var val = b.getAttribute('data-k') != null ? b.getAttribute('data-k') : parseInt(b.getAttribute('data-i'), 10);
                if (val === q.j) b.classList.add('benar');
                else if (val === pilih) b.classList.add('salah');
                b.disabled = true;
            });

            var fb = $('feedback'), jd = $('fbJudul');
            var kunciTeks = (modeKey === 'logika' || modeKey === 'debat') ? q.opsi[q.j] : String(q.j).toUpperCase();
            if (benar) {
                G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo); G.benar++;
                var poin = 10 + Math.min(G.combo - 1, 5) * 2;
                G.skor += poin;
                $('skorNow').textContent = G.skor;
                renderCombo();
                setLiveMascot('Happy.png', G.combo >= 3 ? 'Luar biasa! Combo x' + G.combo + '!' : 'Tepat sekali! Lanjutkan!');
                jd.innerHTML = '<span class="text-emerald-600"><i class="fas fa-circle-check mr-1"></i>Tepat! +' + poin + '</span>';
                fb.style.borderColor = '#6ee7b7';
                bunyi(784, 0.13); setTimeout(function () { bunyi(1046, 0.15); }, 100); getar(20);
            } else {
                G.combo = 0; G.nyawa--;
                renderNyawa(); renderCombo();
                G.salahList.push({ t: q.t || q.klaim, kunci: kunciTeks, pen: q.pen });
                setLiveMascot(pilih === null ? 'Annoyed.png' : (G.nyawa === 1 ? 'Sigh.png' : 'Confused.png'), pilih === null ? 'Waduh, waktunya habis!' : 'Belum tepat, cek alasannya ya!');
                jd.innerHTML = '<span class="text-rose-600"><i class="fas ' + (pilih === null ? 'fa-hourglass-end' : 'fa-circle-xmark') + ' mr-1"></i>' + (pilih === null ? 'Waktu habis!' : 'Kurang tepat') + '</span>';
                fb.style.borderColor = '#fca5a5';
                bunyi(180, 0.28, 'sawtooth'); getar([50, 35, 50]);
            }
            $('fbIsi').textContent = q.pen;
            $('btnLanjut').innerHTML = (G.i + 1 >= G.soal.length || G.nyawa <= 0) ? 'Lihat Rapor Ronde <i class="fas fa-flag-checkered ml-1"></i>' : 'Soal Berikutnya <i class="fas fa-arrow-right ml-1"></i>';
            fb.classList.remove('hidden');
        }

        function mulaiRonde() {
            var pool = ambilSoalRonde(modeKey, RONDE);
            var soal = pool.map(function (q) {
                if (modeKey === 'logika') {
                    var salah = acak(FALASI.map(function (_, idx) { return idx; }).filter(function (idx) { return idx !== q.j; })).slice(0, 3);
                    var idxList = acak([q.j].concat(salah));
                    return { t: q.t, pen: q.pen, src: q.src, uid: q.uid, nomor: q.nomor, asal: q.asal, opsi: idxList.map(function (idx) { return FALASI[idx]; }), j: idxList.indexOf(q.j) };
                }
                if (modeKey === 'debat') {
                    var pasangan = q.opsi.map(function (teks, idx) { return { teks: teks, benar: idx === q.j }; });
                    var acakOpsi = acak(pasangan);
                    return { konteks: q.konteks, klaim: q.klaim, pen: q.pen, src: q.src, uid: q.uid, nomor: q.nomor, asal: q.asal, opsi: acakOpsi.map(function (x) { return x.teks; }), j: acakOpsi.findIndex(function (x) { return x.benar; }) };
                }
                return q;
            });
            G = { soal: soal, i: 0, nyawa: NYAWA, skor: 0, combo: 0, maxCombo: 0, benar: 0, kunci: false, salahList: [] };
            tampil('scrPlay');
            soalBerikut();
        }

        function selesai() {
            clearInterval(timerId);
            if (pasangGeser._off) { pasangGeser._off(); pasangGeser._off = null; }
            var total = G.soal.length, jml = G.benar;
            var akurasi = total ? Math.round((jml / total) * 100) : 0;
            var pred = predikat(akurasi);
            var xpHitung = Math.min(50, jml * 3 + Math.min(G.maxCombo, 6) * 2 + (jml === total ? 12 : 0));
            var xpMasuk = w.ArgXP ? ArgXP.tambahGame(xpHitung, 'Arena ' + M.singkat + ' (' + jml + '/' + total + ')') : xpHitung;

            // Sinkronisasi ke Grafik Nilaiku & Buku Rapor Digital
            try {
                var log = JSON.parse(localStorage.getItem(LOG_KEY) || '{"dailyLog":{},"recordedIds":{}}');
                if (!log.dailyLog) log.dailyLog = {};
                if (!log.recordedIds) log.recordedIds = {};
                var dNow = new Date(), dateStr = dNow.toISOString().split('T')[0], hourNum = dNow.getHours();
                var uId = 'arena_' + modeKey + '_' + Date.now();
                log.recordedIds[uId] = { xp: xpMasuk, nilai: akurasi, date: dateStr, hour: hourNum, timestamp: Date.now() };
                if (!log.dailyLog[dateStr]) log.dailyLog[dateStr] = { xp: 0, totalNilai: 0, countNilai: 0, maxNilai: 0, hours: {} };
                var day = log.dailyLog[dateStr];
                day.xp += xpMasuk;
                if (akurasi > 0) { day.totalNilai += akurasi; day.countNilai += 1; day.maxNilai = Math.max(day.maxNilai, akurasi); }
                var hKey = String(hourNum);
                if (!day.hours[hKey]) day.hours[hKey] = { xp: 0, nilai: 0, count: 0 };
                day.hours[hKey].xp += xpMasuk;
                if (akurasi > 0) { day.hours[hKey].nilai = Math.max(day.hours[hKey].nilai, akurasi); day.hours[hKey].count += 1; }
                localStorage.setItem(LOG_KEY, JSON.stringify(log));
            } catch (e) {}

            var rekor = saveBest(modeKey, G.skor);
            var maskot = w.getMascotData ? w.getMascotData(akurasi, { relPath: '' }) : null;
            $('endMascot').innerHTML = maskot ? maskot.html : '<div class="mascot-float">' + mascotImg('Happy.png', 'w-24 h-24 mx-auto object-contain') + '</div>';
            $('endJudul').textContent = maskot ? maskot.judul : (akurasi >= 75 ? 'Hebat Sekali!' : 'Ronde Selesai!');
            $('endSub').textContent = M.nama + ' • ' + jml + '/' + total + ' tepat' + (rekor ? ' • Rekor baru!' : '');
            $('endPredPill').textContent = 'Predikat ' + pred + ' (' + NAMA_PRED[pred] + ')';
            $('endSkor').textContent = G.skor;
            $('endAkurasi').textContent = akurasi;
            $('endCombo').textContent = G.maxCombo;
            $('endXp').textContent = '+' + xpMasuk;
            $('endXpInfo').textContent = xpMasuk < xpHitung
                ? 'Nilai tetap tercatat di Buku Rapor! Kuota XP Arena harian (' + fmt(ArgXP.GAME_DAILY_CAP) + ' XP) telah tercapai.'
                : 'Nilai & XP ronde ini otomatis tercatat di Buku Rapor Digital dan Grafik Nilaiku.';
            $('endRekap').innerHTML = G.salahList.length
                ? '<p class="font-bold text-slate-700 mb-1.5"><i class="fas fa-book-open text-amber-500 mr-1"></i>Catatan Belajar (' + G.salahList.length + ' soal perlu dicermati):</p>' +
                  G.salahList.slice(0, 4).map(function (s) {
                      return '<div class="border-t border-slate-100 pt-1.5 mt-1.5"><p class="text-slate-800 font-semibold">“' + esc(s.t) + '”</p><p class="text-emerald-700 font-bold text-[10.5px]">Tepat: ' + esc(s.kunci) + '</p><p class="text-[10.5px]">' + esc(s.pen) + '</p></div>';
                  }).join('')
                : '<p class="text-center font-bold text-emerald-700"><i class="fas fa-circle-check mr-1"></i>Sempurna! Semua soal pada ronde ini berhasil dijawab tepat.</p>';

            if (akurasi >= 70 && G.nyawa > 0) {
                confettiBurst();
                try {
                    if (w.NotifikasiApp && typeof w.NotifikasiApp.kirimEvent === 'function') {
                        w.NotifikasiApp.kirimEvent({
                            id: 'arena_win_' + modeKey + '_' + (w.ArgXP ? ArgXP.hariIni() : 'today') + (rekor ? '_rec' : ''),
                            title: rekor ? ('🏆 Rekor Baru di ' + M.nama + '!') : ('🎉 Menang di ' + M.nama + '!'),
                            body: 'Nilai ' + akurasi + ' (Predikat ' + pred + ') dengan skor ' + G.skor + ' (+' + xpMasuk + ' XP). Hasil otomatis tercatat di Buku Rapor Digital.',
                            category: 'prestasi',
                            url: 'rapor.html'
                        });
                    }
                } catch (e) {}
            } else {
                try { if (w.NotifikasiApp && w.NotifikasiApp.sinkronStateKeSw) w.NotifikasiApp.sinkronStateKeSw(); } catch (e) {}
            }
            tampil('scrEnd');
            segarkanInfoIntro();
        }

        // Event bindings
        $('btnMulai').addEventListener('click', mulaiRonde);
        $('btnMainLagi').addEventListener('click', mulaiRonde);
        $('btnLanjut').addEventListener('click', function () { if (!G || !G.kunci) return; G.i++; soalBerikut(); });
        $('btnSuara').addEventListener('click', function () {
            suara = !suara;
            try { localStorage.setItem('arg_arena_suara', suara ? '1' : '0'); } catch (e) {}
            $('btnSuara').innerHTML = '<i class="fas ' + (suara ? 'fa-volume-high' : 'fa-volume-xmark') + '"></i>';
            if (suara) bunyi(660, 0.1);
        });
        if ($('btnSyncAi')) {
            $('btnSyncAi').addEventListener('click', function () {
                var btn = $('btnSyncAi');
                btn.disabled = true;
                btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Memuat...';
                segarkanPackAiLatar(function () {
                    btn.disabled = false;
                    btn.innerHTML = '<i class="fas fa-arrows-rotate"></i> Segarkan';
                    segarkanInfoIntro();
                }, { force: true, nextSeed: true, mode: modeKey });
            });
        }
        document.addEventListener('keydown', function (e) {
            if (!G || $('scrPlay').classList.contains('hidden')) return;
            if (G.kunci) { if (e.key === 'Enter' || e.key === ' ') { G.i++; soalBerikut(); } return; }
            if (modeKey === 'fakta') {
                if (e.key === 'ArrowLeft') jawab('opini');
                if (e.key === 'ArrowRight') jawab('fakta');
            }
        });
        w.addEventListener('beforeunload', function () { clearInterval(timerId); });

        // Expose untuk uji otomatis & debug
        w.ArenaCtrl = { mulai: mulaiRonde, jawab: jawab, lanjut: function () { if (G && G.kunci) { G.i++; soalBerikut(); } }, stats: function () { return getBankStats(modeKey); } };

        segarkanInfoIntro();
        tampil('scrIntro');
        segarkanPackAiLatar(function () { segarkanInfoIntro(); }, { mode: modeKey });
    }

    w.ArenaEngine = { MODES: MODES, initBranch: initBranch, segarkanPackAiLatar: segarkanPackAiLatar, gabungBank: gabungBank, ambilSoalRonde: ambilSoalRonde, getBankStats: getBankStats };
})(window);
