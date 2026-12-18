/* =========================================================================
   arena-bank.js — Bank 10.000 Soal Anti-Ulang (1:10.000 per Pengguna)
   4 Cabang Arena Argumen x 2.500 Soal Unik = 10.000 Soal Total:
     1. fakta    : 2.500 soal Kilat Fakta & Opini
     2. struktur : 2.500 soal Susun Kerangka (Tesis / Argumen / Kesimpulan)
     3. logika   : 2.500 soal Detektif Logika (9 Jenis Sesat Pikir)
     4. debat    : 2.500 soal Duel Tanggapan (Klaim & Sanggahan Santun)
   Sistem permutasi bijektif coprime mod 2500 memastikan soal #1 tidak akan
   pernah berulang hingga seluruh 2.500 soal pada cabang tersebut tuntas
   (10.000 soal unik lintas 4 cabang). Siap 100% offline.
   ========================================================================= */
(function (w) {
    'use strict';

    var PER_BRANCH = 2500;
    var TOTAL_BANK = 10000;
    var MODES = ['fakta', 'struktur', 'logika', 'debat'];
    var DECK_KEY = 'arg_arena_deck_v2';
    var COPRIMES = [137, 223, 313, 419, 521, 617, 733, 827, 941, 1039, 1153, 1277, 1367, 1481, 1597, 1693, 1789, 1873, 1997, 2111, 2237, 2347, 2411, 2473];

    var FALASI_NAMA = [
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

    function cap(s) {
        s = String(s || '').trim();
        return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
    }
    function low(s) {
        s = String(s || '').trim();
        return s ? s.charAt(0).toLowerCase() + s.slice(1) : '';
    }
    function lowTitle(s) {
        var keep = { AI: 1, UMKM: 1, OSIS: 1, UKS: 1, IPA: 1, SMP: 1, SMA: 1, SMK: 1 };
        return String(s || '').trim().split(/\s+/).map(function (w) {
            return keep[w] ? w : w.toLowerCase();
        }).join(' ');
    }
    function randInt(n) { return Math.floor(Math.random() * n); }
    function pad4(n) { var s = String(n); while (s.length < 4) s = '0' + s; return s; }

    function normalizeSig(item) {
        var raw = typeof item === 'string' ? item : (item && (item.t || item.klaim)) || '';
        return String(raw).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 96);
    }

    function buatSeedBaru() {
        return { a: COPRIMES[randInt(COPRIMES.length)], b: randInt(PER_BRANCH) };
    }

    function validCoprime(a) {
        return typeof a === 'number' && a > 0 && a % 2 !== 0 && a % 5 !== 0;
    }

    function readState() {
        var def = { v: 2, seeds: {}, cursor: {}, cycle: {}, seenAi: [] };
        try {
            var raw = JSON.parse(localStorage.getItem(DECK_KEY) || 'null');
            if (raw && raw.v === 2) {
                def.seeds = raw.seeds || {};
                def.cursor = raw.cursor || {};
                def.cycle = raw.cycle || {};
                def.seenAi = Array.isArray(raw.seenAi) ? raw.seenAi : [];
            }
        } catch (e) {}
        var changed = false;
        MODES.forEach(function (m) {
            if (!def.seeds[m] || !validCoprime(def.seeds[m].a) || typeof def.seeds[m].b !== 'number') {
                def.seeds[m] = buatSeedBaru();
                changed = true;
            }
            if (typeof def.cursor[m] !== 'number' || def.cursor[m] < 0 || def.cursor[m] >= PER_BRANCH) {
                def.cursor[m] = 0;
                changed = true;
            }
            if (typeof def.cycle[m] !== 'number' || def.cycle[m] < 1) {
                def.cycle[m] = 1;
                changed = true;
            }
        });
        if (changed) saveState(def);
        return def;
    }

    function saveState(st) {
        try { localStorage.setItem(DECK_KEY, JSON.stringify(st)); } catch (e) {}
    }

    /* =====================================================================
       1. KURASI INTI BERKUALITAS TINGGI (CORE BANK)
       ===================================================================== */
    var CORE_FAKTA = [
        ['Indonesia memproklamasikan kemerdekaannya pada tanggal 17 Agustus 1945 di Jakarta.', 'fakta', 'Tanggal proklamasi kemerdekaan merupakan peristiwa sejarah yang tercatat resmi.', 'Arsip Sejarah Nasional'],
        ['Air murni membeku pada suhu 0 derajat Celsius pada tekanan udara standar 1 atmosfer.', 'fakta', 'Merupakan ketetapan ilmiah yang dapat diukur dan diuji secara objektif.', 'Handout Sains Dasar'],
        ['Berdasarkan KBBI edisi kelima, teks argumentasi bertujuan membuktikan kebenaran suatu pendapat dengan alasan logis.', 'fakta', 'Definisi rujukan berasal dari kamus resmi berbahasa Indonesia (KBBI).', 'Peta Materi Argumentasi'],
        ['Sumpah Pemuda diikrarkan oleh para pemuda Nusantara pada tanggal 28 Oktober 1928.', 'fakta', 'Tanggal ikrar Sumpah Pemuda tercatat dalam dokumen sejarah nasional.', 'Artikel Kebangsaan'],
        ['Struktur baku teks argumentasi terdiri atas pernyataan pendapat (tesis), badan argumen, dan penegasan ulang.', 'fakta', 'Susunan tiga bagian tersebut adalah kaidah objektif penulisan teks argumentasi.', 'Panduan Struktur Teks'],
        ['Bumi melakukan satu kali rotasi penuh pada porosnya dalam waktu sekitar 24 jam.', 'fakta', 'Durasi rotasi Bumi merupakan fenomena astronomi yang dapat diukur.', 'Ensiklopedia Pelajar'],
        ['Menurut data Badan Pusat Statistik (BPS), sensus penduduk di Indonesia dilaksanakan secara rutin setiap sepuluh tahun sekali.', 'fakta', 'Jadwal sensus penduduk diatur berdasarkan data lembaga resmi BPS.', 'Artikel Demografi'],
        ['Kalimat fakta memuat informasi peristiwa, angka, atau keadaan yang dapat diperiksa kebenarannya di dunia nyata.', 'fakta', 'Kriteria kebahasaan ini dapat diverifikasi melalui buku ajar resmi.', 'Handout Kritis'],
        ['Plastik sekali pakai berbahan polietilena membutuhkan puluhan hingga ratusan tahun untuk terurai alami di tanah.', 'fakta', 'Lama penguraian plastik didukung berbagai penelitian ilmu material.', 'Artikel Lingkungan'],
        ['Konjungsi kausalitas seperti "karena", "sebab", dan "akibatnya" lazim dipakai untuk menyatakan hubungan sebab-akibat.', 'fakta', 'Fungsi konjungsi tersebut tercatat dalam pedoman tata bahasa baku.', 'Teks Argumentasi Pilihan'],
        ['Garis khatulistiwa melintasi beberapa wilayah di Indonesia, termasuk Kota Pontianak di Kalimantan Barat.', 'fakta', 'Letak geografis khatulistiwa dapat diverifikasi lewat peta resmi.', 'Artikel Geografi'],
        ['Karbon dioksida diserap oleh tumbuhan hijau berkloforil dalam proses fotosintesis dengan bantuan cahaya matahari.', 'fakta', 'Proses fotosintesis merupakan fakta biologi yang dapat diuji di laboratorium.', 'Handout IPA'],
        ['Pasal 31 UUD 1945 mengatur hak setiap warga negara Indonesia untuk mendapatkan pendidikan.', 'fakta', 'Isi pasal konstitusi dapat diperiksa langsung dalam naskah UUD 1945.', 'Teks Kewarganegaraan'],
        ['Indonesia terletak di pertemuan tiga lempeng tektonik besar, yaitu Indo-Australia, Eurasia, dan Pasifik.', 'fakta', 'Posisi geologis Indonesia tercatat dalam laporan badan geologi resmi.', 'Artikel Mitigasi Bencana'],
        ['Paragraf deduktif menempatkan kalimat utama atau gagasan pokok pada bagian awal paragraf.', 'fakta', 'Pola letak kalimat utama ini merupakan teori baku kebahasaan.', 'Materi Paragraf'],
        ['Perpustakaan Nasional Republik Indonesia berlokasi di Jalan Medan Merdeka Selatan, Jakarta Pusat.', 'fakta', 'Alamat gedung resmi dapat diperiksa secara faktual.', 'Artikel Literasi'],
        ['Vitamin C larut dalam air dan banyak ditemukan pada buah-buahan sitrus seperti jeruk.', 'fakta', 'Sifat kimia vitamin C dibuktikan melalui uji gizi pangan.', 'Handout Kesehatan'],
        ['Bahasa Indonesia ditetapkan sebagai bahasa negara melalui Undang-Undang Dasar 1945 Pasal 36.', 'fakta', 'Kedudukan hukum Bahasa Indonesia tertulis jelas dalam konstitusi.', 'Teks Argumentasi Pilihan'],
        ['Sistem desimal menggunakan sepuluh angka dasar dari 0 sampai 9 dalam penulisan bilangan.', 'fakta', 'Konsep basis sepuluh merupakan definisi matematis yang objektif.', 'Materi Numerasi'],
        ['Tari Kecak merupakan seni pertunjukan tradisional yang berasal dari Provinsi Bali.', 'fakta', 'Asal daerah kesenian tersebut dapat diverifikasi dalam arsip budaya.', 'Artikel Budaya'],
        ['Dalam debat parlementer, pembicara wajib memberikan sanggahan terhadap mosi yang sedang diperdebatkan.', 'fakta', 'Aturan dasar debat parlementer tercantum dalam panduan lomba debat.', 'Handout Debat Siswa'],
        ['Gunung Semeru merupakan gunung berapi tertinggi di Pulau Jawa yang berada di Provinsi Jawa Timur.', 'fakta', 'Ketinggian dan lokasi geografis gunung dapat diukur secara fisik.', 'Artikel Nusantara'],
        ['Huruf kapital digunakan pada huruf pertama awal kalimat dan nama diri menurut EYD Edisi V.', 'fakta', 'Kaidah penulisan huruf kapital tercantum resmi dalam pedoman EYD.', 'Panduan Ejaan'],
        ['Jantung manusia terdiri atas empat ruang utama, yaitu dua serambi dan dua bilik.', 'fakta', 'Anatomi jantung manusia adalah kenyataan medis yang teruji.', 'Handout Biologi'],
        ['Komputer memproses instruksi dasar dalam bentuk sinyal biner bernilai 0 dan 1.', 'fakta', 'Prinsip kerja logika biner merupakan fakta teknik informatika.', 'Artikel Teknologi'],

        ['Menurut saya, membaca buku cetak selalu jauh lebih mengasyikkan daripada membaca artikel di layar ponsel.', 'opini', 'Frasa "menurut saya" dan "lebih mengasyikkan" menunjukkan selera pribadi yang subjektif.', 'Artikel Literasi'],
        ['Seharusnya jam masuk sekolah di kota besar dimundurkan menjadi pukul 07.30 agar siswa lebih bugar.', 'opini', 'Kata "seharusnya" menyatakan usulan atau harapan penulis, bukan fakta terukur.', 'Teks Argumentasi Pilihan'],
        ['Bahasa Indonesia adalah mata pelajaran yang paling menyenangkan dan paling mudah dipahami siswa.', 'opini', 'Kata sifat bernilai rasa "paling menyenangkan" tidak punya tolok ukur objektif tunggal.', 'Forum Diskusi Kelas'],
        ['Pemandangan matahari terbit di gunung jauh lebih indah dibandingkan suasana senja di tepi pantai.', 'opini', 'Penilaian keindahan bersifat relatif dan bergantung pada preferensi pengamat.', 'Artikel Wisata'],
        ['Sebaiknya setiap kantin sekolah dilarang menjual minuman berpemanis buatan mulai semester depan.', 'opini', 'Kata "sebaiknya" merupakan saran kebijakan yang belum tentu disepakati semua pihak.', 'Teks Kesehatan Sekolah'],
        ['Di masa depan, hampir seluruh pekerjaan administratif tampaknya akan diambil alih sepenuhnya oleh kecerdasan buatan.', 'opini', 'Kata "tampaknya" dan prediksi masa depan bersifat perkiraan, belum menjadi fakta terjadi.', 'Artikel Teknologi'],
        ['Lagu-lagu daerah akan terasa lebih memikat apabila diaransemen ulang dengan sentuhan musik akustik modern.', 'opini', 'Frasa "lebih memikat" bergantung pada selera pendengar masing-masing.', 'Artikel Musik & Budaya'],
        ['Penggunaan seragam olahraga dua kali seminggu menurut banyak siswa sangat merepotkan saat cuaca hujan.', 'opini', 'Kesan "sangat merepotkan" merupakan penilaian subjektif yang berbeda tiap individu.', 'Diskusi OSIS'],
        ['Penulis yakin bahwa melatih siswa berdebat sejak SMP merupakan cara terbaik membangun kepercayaan diri.', 'opini', 'Frasa "penulis yakin" dan "cara terbaik" menandakan pendirian pribadi penulis.', 'Teks Argumentasi Pilihan'],
        ['Kuliner tradisional Nusantara pasti terasa lebih nikmat dibandingkan makanan cepat saji modern.', 'opini', 'Cita rasa "lebih nikmat" merupakan pengalaman indrawi subjektif.', 'Artikel Kuliner'],
        ['Lebih baik dana kegiatan kelas dialokasikan untuk mendirikan sudut baca daripada membeli dekorasi pesta.', 'opini', 'Ungkapan "lebih baik" menyuarakan prioritas penilaian pribadi.', 'Musyawarah Kelas'],
        ['Belajar di perpustakaan saat jam istirahat terasa jauh lebih tenang dan produktif daripada di taman sekolah.', 'opini', 'Kenyamanan tempat belajar dirasakan berbeda oleh setiap orang.', 'Artikel Pendidikan'],
        ['Mungkin banyak remaja malas membaca tajuk rencana karena bahasanya sering dianggap terlalu kaku.', 'opini', 'Kata "mungkin" dan kata nilai "terlalu kaku" bersifat dugaan subjektif.', 'Handout Media Massa'],
        ['Kegiatan berkebun di sekolah sebaiknya diwajibkan bagi seluruh siswa kelas VII hingga kelas IX.', 'opini', 'Kata "sebaiknya" menunjukkan anjuran atau gagasan penulis.', 'Teks Lingkungan'],
        ['Menulis esai argumentasi terasa jauh lebih menantang dibandingkan meringkas cerita pendek.', 'opini', 'Tingkat tantangan suatu tugas bersifat subjektif bagi tiap penulis.', 'Teks Argumentasi Pilihan'],
        ['Rasanya kurang tepat jika penilaian siswa hanya bertumpu pada satu kali ujian akhir tertulis.', 'opini', 'Frasa "rasanya kurang tepat" jelas mencerminkan pertimbangan pribadi.', 'Forum Guru & Siswa'],
        ['Kota pelajar yang nyaman idealnya menyediakan jalur sepeda terpisah yang rindang di setiap jalan utama.', 'opini', 'Kata "idealnya" menggambarkan harapan atau gagasan normatif.', 'Artikel Tata Kota'],
        ['Banyak pengamat memperkirakan minat baca cetak akan terus menurun jika harga buku tidak semakin terjangkau.', 'opini', 'Perkiraan masa depan menggunakan kata "memperkirakan" belum berstatus fakta pasti.', 'Artikel Ekonomi Kreatif'],
        ['Mempelajari logika berpikir kritis semestinya menjadi kebiasaan harian remaja sebelum membagikan berita.', 'opini', 'Kata "semestinya" menandai pendapat atau anjuran penulis.', 'Handout Literasi Digital'],
        ['Diskusi kelompok kecil menurut saya selalu menghasilkan gagasan lebih kreatif daripada kerja individu.', 'opini', 'Kata "menurut saya" dan "selalu" adalah klaim penilaian pribadi.', 'Forum Pembelajaran'],
        ['Tampaknya wisatawan muda lebih menyukai destinasi alam tersembunyi daripada taman hiburan modern.', 'opini', 'Kata "tampaknya" menunjukkan dugaan yang tidak menyajikan data terukur.', 'Artikel Pariwisata'],
        ['Akan jauh lebih bijak bila siswa memverifikasi sumber berita terlebih dahulu sebelum menulis komentar pedas.', 'opini', 'Penilaian "jauh lebih bijak" merupakan imbauan moral yang bersifat opini.', 'Teks Etika Digital'],
        ['Pelajaran seni teater berpotensi menjadi kegiatan paling efektif untuk mengasah keberanian berbicara di depan umum.', 'opini', 'Kata "berpotensi" dan "paling efektif" adalah penilaian spekulatif.', 'Artikel Seni'],
        ['Sudah selayaknya sekolah memberi penghargaan khusus bagi siswa yang aktif menjaga kebersihan kelas.', 'opini', 'Frasa "sudah selayaknya" menandakan harapan normatif penulis.', 'Teks Karakter Siswa'],
        ['Kebiasaan mencatat poin utama dengan tulisan tangan tetap terasa lebih berkesan daripada mengetik cepat di tablet.', 'opini', 'Frasa "terasa lebih berkesan" merupakan kesan subjektif pembaca atau penulis.', 'Artikel Belajar Efektif']
    ].map(function (r) { return { t: r[0], j: r[1], pen: r[2], src: r[3] }; });

    var CORE_STRUKTUR = [
        ['Kebijakan wajib memilah sampah organik dan anorganik di setiap ruang kelas perlu segera diberlakukan.', 'tesis', 'Kalimat ini menyatakan posisi dan usulan awal penulis tentang topik pemilahan sampah.', 'Teks Lingkungan'],
        ['Pemisahan sampah sejak dari kelas memudahkan petugas daur ulang mengolah plastik bersih tanpa terkontaminasi sisa makanan.', 'argumen', 'Menjelaskan mekanisme logis dan manfaat nyata yang memperkuat pendapat pembuka.', 'Teks Lingkungan'],
        ['Oleh karena itu, penerapan tempat sampah terpilah di tiap kelas merupakan investasi kecil dengan dampak besar bagi kebersihan sekolah.', 'kesimpulan', 'Konjungsi "Oleh karena itu" menutup uraian dengan menegaskan kembali gagasan tesis.', 'Teks Lingkungan'],
        ['Pemerintah daerah sebaiknya memperluas jam operasional serta rute bus pengumpan bagi kawasan permukiman padat.', 'tesis', 'Memperkenalkan persoalan transportasi publik sekaligus posisi penulis di awal teks.', 'Artikel Transportasi'],
        ['Berdasarkan survei mobilitas perkotaan, akses halte yang berjarak kurang dari 500 meter mendorong 42 persen komuter beralih dari motor pribadi.', 'argumen', 'Menghadirkan bukti hasil survei kuantitatif untuk meyakinkan pembaca.', 'Artikel Transportasi'],
        ['Dengan demikian, integrasi rute pengumpan menjadi kunci utama memindahkan warga ke transportasi publik.', 'kesimpulan', 'Penanda "Dengan demikian" merangkum argumen menjadi kesimpulan akhir.', 'Artikel Transportasi'],
        ['Menurut penulis, kebiasaan literasi baca-tulis selama lima belas menit sebelum pelajaran pertama layak dipertahankan.', 'tesis', 'Mengemukakan pendirian penulis secara eksplisit lewat frasa "Menurut penulis".', 'Teks Literasi'],
        ['Membaca teks nonfiksi secara rutin memperkaya perbendaharaan kata baku serta melatih kepekaan siswa terhadap alur logika paragraf.', 'argumen', 'Memaparkan alasan kausal mengapa kegiatan membaca mendukung keterampilan berbahasa.', 'Handout Bahasa'],
        ['Simpulannya, waktu lima belas menit setiap pagi adalah modal strategis membentuk generasi penulis argumentatif yang cakap.', 'kesimpulan', 'Kata "Simpulannya" menandai bagian penegasan ulang pada akhir teks.', 'Teks Literasi'],
        ['Penggunaan gawai di ruang belajar tanpa panduan tujuan jelas lebih banyak memecah konsentrasi daripada membantu pemahaman.', 'tesis', 'Menyatakan klaim awal yang menjadi fokus pembuktian di paragraf selanjutnya.', 'Artikel Pendidikan'],
        ['Notifikasi pesan instan yang muncul setiap beberapa menit memaksa otak berpindah fokus berulang kali sehingga daya serap materi menurun.', 'argumen', 'Menyajikan penjelasan ilmiah dan mekanisme sebab-akibat untuk membuktikan tesis.', 'Handout Psikologi Belajar'],
        ['Jadi, pengaturan tata tertib penggunaan gawai di kelas sangat diperlukan agar teknologi benar-benar menunjang belajar.', 'kesimpulan', 'Kata "Jadi" menegaskan kembali sikap akhir atas permasalahan penggunaan gawai.', 'Artikel Pendidikan'],
        ['Kantin sekolah sudah saatnya mengurangi penggunaan wadah plastik sekali pakai secara bertahap.', 'tesis', 'Menyampaikan gagasan perubahan kebijakan kantin sebagai pernyataan posisi.', 'Teks Ekologi Sekolah'],
        ['Data pengelolaan limbah menunjukkan bahwa lebih dari separuh volume sampah harian kantin berasal dari gelas plastik minuman.', 'argumen', 'Memberikan fakta kuantitatif yang menjadi alasan kuat mendukung pengurangan plastik.', 'Artikel Berita'],
        ['Atas dasar pertimbangan tersebut, pemakaian botol minum pribadi dan wadah guna ulang patut dijadikan gerakan bersama.', 'kesimpulan', 'Frasa "Atas dasar pertimbangan tersebut" mengikat bukti menjadi simpulan ajakan.', 'Teks Ekologi Sekolah'],
        ['Saya berpendapat bahwa ruang terbuka hijau ramah anak di tengah kota wajib ditambah jumlahnya.', 'tesis', 'Frasa "Saya berpendapat" menandai bagian tesis dalam struktur teks argumentasi.', 'Teks Tata Kota'],
        ['Tajuk pepohonan di taman kota berfungsi menurunkan suhu mikro permukaan sekaligus menyaring partikel debu kendaraan.', 'argumen', 'Menguraikan bukti fungsi ekologis yang mendukung perlunya taman kota.', 'Handout Geografi'],
        ['Singkatnya, pembangunan taman kota bukan sekadar estetika, melainkan kebutuhan vital bagi kesehatan warga perkotaan.', 'kesimpulan', 'Kata "Singkatnya" merangkum seluruh pembuktian dan menegaskan inti gagasan.', 'Teks Tata Kota'],
        ['Keamanan data pribadi pelajar di platform digital harus menjadi prioritas utama sebelum mengadopsi aplikasi baru.', 'tesis', 'Memperkenalkan tesis yang menempatkan perlindungan privasi sebagai gagasan pokok.', 'Artikel Keamanan Siber'],
        ['Tanpa enkripsi yang memadai dan izin terverifikasi, rekam identitas siswa berisiko disalahgunakan pihak ketiga untuk penipuan daring.', 'argumen', 'Memaparkan risiko logis apabila aspek keamanan data diabaikan.', 'Artikel Keamanan Siber'],
        ['Sebagai penegasan akhir, seleksi ketat terhadap keamanan aplikasi pendidikan tidak boleh ditawar demi melindungi siswa.', 'kesimpulan', 'Frasa "Sebagai penegasan akhir" menandai kalimat penutup argumentasi.', 'Artikel Keamanan Siber'],
        ['Pemberdayaan pelaku UMKM lokal melalui pelatihan pemasaran digital perlu diperluas hingga tingkat kecamatan.', 'tesis', 'Menyatakan pendapat pokok penulis terkait strategi pengembangan UMKM.', 'Artikel Ekonomi'],
        ['Pelaku usaha yang menguasai foto produk dan pencatatan kas digital umumnya mencatat peningkatan jangkauan pembeli di luar wilayahnya.', 'argumen', 'Memberikan alasan empiris mengenai dampak positif pelatihan digital.', 'Artikel Ekonomi'],
        ['Oleh sebab itu, pendampingan pemasaran daring yang berkelanjutan menjadi penopang penting daya saing UMKM.', 'kesimpulan', 'Konjungsi "Oleh sebab itu" menyimpulkan kembali argumen penguatan UMKM.', 'Artikel Ekonomi'],
        ['Pembiasaan sarapan bergizi seimbang sebelum berangkat sekolah berpengaruh penting terhadap kesiapan belajar remaja.', 'tesis', 'Mengemukakan gagasan utama tentang hubungan sarapan bergizi dan kesiapan belajar.', 'Artikel Kesehatan'],
        ['Asupan karbohidrat kompleks dan protein di pagi hari menjaga kadar glukosa darah stabil sehingga siswa tidak cepat lelah saat menyimak.', 'argumen', 'Menjelaskan dasar fisiologis yang mendukung klaim pentingnya sarapan.', 'Handout Gizi'],
        ['Dengan demikian, menyediakan waktu sarapan bergizi di rumah merupakan langkah sederhana yang menentukan mutu konsentrasi siswa.', 'kesimpulan', 'Konjungsi "Dengan demikian" menegaskan kembali manfaat sarapan pada bagian akhir.', 'Artikel Kesehatan'],
        ['Pembelajaran menulis teks argumentasi semestinya bertumpu pada isu nyata di sekitar kehidupan siswa.', 'tesis', 'Membuka teks dengan pernyataan sikap mengenai metode pembelajaran menulis.', 'Peta Materi Argumentasi'],
        ['Ketika membahas persoalan yang akrab dialami sehari-hari, siswa lebih mudah menggali bukti nyata dan merumuskan sanggahan logis.', 'argumen', 'Memaparkan alasan pedagogis mengapa isu kontekstual memperkuat argumen siswa.', 'Handout Guru'],
        ['Pada akhirnya, mengangkat tema aktual menjadikan kegiatan menulis bukan sekadar hafalan teori, melainkan latihan bernalar kritis.', 'kesimpulan', 'Frasa "Pada akhirnya" menandai penutup yang merangkum inti gagasan.', 'Peta Materi Argumentasi'],
        ['Pelestarian bahasa daerah di lingkungan generasi muda perlu dilakukan melalui karya kreatif yang dekat dengan keseharian mereka.', 'tesis', 'Menyatakan tesis tentang strategi kreatif pelestarian bahasa daerah.', 'Artikel Budaya'],
        ['Konten siniar, komik pendek, dan musik modern berbahasa daerah terbukti lebih mudah menarik minat remaja dibandingkan imbauan formal semata.', 'argumen', 'Menyajikan bukti perbandingan efektivitas media kreatif bagi remaja.', 'Artikel Budaya'],
        ['Maka dari itu, ruang berkarya berbahasa daerah patut didukung oleh sekolah dan komunitas budaya setempat.', 'kesimpulan', 'Penanda "Maka dari itu" menyimpulkan perlunya dukungan nyata.', 'Artikel Budaya'],
        ['Pencegahan perundungan di sekolah menuntut keterlibatan aktif seluruh warga sekolah, bukan hanya guru bimbingan konseling.', 'tesis', 'Menyatakan gagasan utama mengenai tanggung jawab kolektif mencegah perundungan.', 'Teks Pendidikan Karakter'],
        ['Sebagian besar insiden perundungan terjadi di luar pengawasan guru kelas, misalnya di lorong atau ruang obrolan daring antarsiswa.', 'argumen', 'Menunjukkan fakta situasi lapangan sebagai bukti perlunya peran seluruh siswa.', 'Artikel Psikologi'],
        ['Jadi, budaya saling peduli dan berani melapor sejak dini adalah kunci menciptakan sekolah yang aman bagi semua.', 'kesimpulan', 'Kata "Jadi" menutup rangkaian argumen dengan penegasan solusi utama.', 'Teks Pendidikan Karakter'],
        ['Peralihan menuju energi surya di gedung fasilitas umum sudah layak direncanakan secara bertahap.', 'tesis', 'Mengajukan pendapat awal penulis tentang pemanfaatan energi terbarukan.', 'Artikel Energi'],
        ['Gedung sekolah dan kantor pemerintahan memiliki atap luas dengan paparan cahaya matahari optimal sepanjang tahun untuk menopang panel surya.', 'argumen', 'Memaparkan kondisi teknis nyata yang mendukung kelayakan energi surya.', 'Artikel Energi'],
        ['Berdasarkan uraian tersebut, pemasangan panel surya bertahap dapat menekan tagihan listrik jangka panjang sekaligus mengurangi emisi.', 'kesimpulan', 'Frasa "Berdasarkan uraian tersebut" menyimpulkan manfaat utama argumen.', 'Artikel Energi'],
        ['Literasi keuangan dasar perlu dikenalkan kepada pelajar sebelum mereka terbiasa menggunakan dompet digital.', 'tesis', 'Menyatakan posisi penulis mengenai pentingnya edukasi keuangan sejak usia sekolah.', 'Artikel Keuangan Pelajar']
    ].map(function (r) { return { t: r[0], j: r[1], pen: r[2], src: r[3] }; });

    var CORE_LOGIKA = [
        ['Dua temanku di kelas IX-A malas membaca buku cetak, jadi seluruh remaja zaman sekarang pasti benci membaca.', 0, 'Menarik kesimpulan umum untuk seluruh populasi hanya dari dua contoh sempit adalah generalisasi tergesa-gesa.', 'Debat Literasi'],
        ['Kemarin aku mencicipi satu mangga muda yang asam, berarti semua mangga di pasar ini pasti tidak enak dimakan.', 0, 'Satu sampel tidak bisa mewakili keseluruhan kelompok secara sah (generalisasi tergesa-gesa).', 'Latihan Logika'],
        ['Tiga pengunjung kafe itu bermain gim sambil minum kopi, maka semua anak muda yang ke kafe pasti tidak pernah belajar.', 0, 'Mengambil simpulan menyeluruh dari pengamatan terbatas termasuk generalisasi tergesa-gesa.', 'Artikel Sosial'],
        ['Dalam seminggu ini dua bus kota datang terlambat, artinya layanan transportasi umum di negara kita pasti selalu gagal total.', 0, 'Dua kejadian belum cukup membuktikan kegagalan sistem secara keseluruhan.', 'Forum Transportasi'],

        ['Usulanmu tentang penghematan listrik sekolah tidak usah dipertimbangkan, kamu sendiri kemarin lupa mematikan kipas angin.', 1, 'Menyerang kekurangan pribadi pembicara untuk menggugurkan argumennya disebut serangan pribadi (ad hominem).', 'Rapat OSIS'],
        ['Kritikmu soal tata letak perpustakaan pasti keliru karena nilai ulangan matematikamu kemarin masih di bawah rata-rata.', 1, 'Mengaitkan kritik fasilitas dengan hal pribadi yang tak relevan merupakan serangan pribadi (ad hominem).', 'Debat Kelas'],
        ['Jangan percaya saran dokter itu tentang bahaya gula berlebih, sebab ia sendiri pernah terlihat minum es teh manis.', 1, 'Kebenaran bukti medis dinilai dari data ilmiahnya, bukan kebiasaan pribadi pembicara (ad hominem).', 'Artikel Kesehatan'],
        ['Pendapatnya soal keadilan peraturan kelas tidak sahih karena ia murid baru yang baru pindah bulan lalu.', 1, 'Menolak argumen hanya karena status pribadi penuturnya termasuk ad hominem.', 'Musyawarah Kelas'],

        ['Kalau sekolah mengizinkan siswa memakai kamus digital hari ini, besok semua murid malas berpikir dan setahun lagi tidak ada yang bisa menulis.', 2, 'Meramalkan rentetan akibat ekstrem bertingkat tanpa bukti kausal disebut lereng licin (slippery slope).', 'Debat Pendidikan'],
        ['Jika batas waktu pengumpulan tugas ditambah satu hari saja, nanti siswa terus meminta perpanjangan hingga ujian nasional pun ditunda.', 2, 'Menghubungkan kelonggaran kecil langsung ke kekacauan ekstrem tanpa bukti ialah lereng licin.', 'Diskusi Kelas'],
        ['Membolehkan kantin menjual gorengan sekali seminggu berarti membuka pintu kehancuran kesehatan seluruh pelajar di kota ini.', 2, 'Meloncat dari kebijakan kecil ke skenario bencana besar tanpa dasar disebut lereng licin.', 'Forum Kantin'],
        ['Begitu siswa diberi kebebasan memilih topik esainya sendiri, besok disiplin sekolah akan runtuh dan aturan lain tak lagi dipatuhi.', 2, 'Mengandaikan efek domino negatif yang tak terelakkan tanpa bukti kuat ialah lereng licin.', 'Debat Guru'],

        ['Pilih salah satu: kamu mendukung penuh jam belajar tambahan sampai sore atau kamu memang ingin prestasi sekolah kita merosot.', 3, 'Menyajikan seolah hanya ada dua kutub ekstrem padahal ada solusi lain disebut dilema palsu.', 'Forum Kurikulum'],
        ['Kalau kamu tidak ikut membeli kaus angkatan ini, berarti kamu memang tidak setia pada kekompakan kelas.', 3, 'Memaksa lawan memilih antara dua opsi hitam-putih sementara alternatif netral diabaikan disebut dilema palsu.', 'Rapat Angkatan'],
        ['Kita hanya punya dua jalan: melarang total ponsel masuk gerbang sekolah atau membiarkan ruang kelas menjadi ajang bermain gim.', 3, 'Mengabaikan pilihan tengah seperti loker ponsel atau aturan jam pakai termasuk dilema palsu.', 'Debat Tata Tertib'],
        ['Antara kamu setuju pembangunan taman diubah jadi parkiran seluruhnya atau kamu anti kemajuan ekonomi warga.', 3, 'Menyederhanakan persoalan kompleks menjadi dua pilihan berlawanan secara paksa ialah dilema palsu.', 'Diskusi Publik'],

        ['Lebih dari sejuta akun mengikuti tantangan minum kopi pedas itu, jadi tantangan itu pasti aman dan menyehatkan.', 4, 'Menganggap benar atau aman sesuatu semata karena banyak yang melakukan disebut ikut-ikutan (bandwagon).', 'Artikel Viral'],
        ['Hampir seluruh teman sekelasku sudah memakai gawai merek itu, berarti produk tersebut pasti paling awet sedunia.', 4, 'Popularitas suatu hal tidak otomatis membuktikan kualitas objektifnya (bandwagon).', 'Diskusi Teknologi'],
        ['Semua warga di grup obrolan menyebarkan info pengobatan itu tanpa cek fakta, maka info itu pasti teruji klinis.', 4, 'Mengandalkan ramainya pengikut sebagai bukti kebenaran adalah sesat pikir ikut-ikutan.', 'Handout Literasi'],
        ['Mayoritas pengikut tren menganggap belajar di kafe selalu lebih efektif, jadi belajar di rumah pasti ketinggalan zaman.', 4, 'Menjadikan tren mayoritas sebagai ukuran kebenaran argumen termasuk bandwagon.', 'Artikel Remaja'],

        ['Setiap kali aku membawa payung lipat di tas, hujan selalu turun deras. Artinya payungku itulah yang memanggil hujan.', 5, 'Dua kejadian berurutan belum tentu memiliki hubungan sebab-akibat langsung (post hoc / sebab-akibat keliru).', 'Handout Logika'],
        ['Penjualan es krim meningkat bersamaan dengan naiknya kasus kulit terbakar matahari; jadi makan es krim menyebabkan kulit terbakar.', 5, 'Korelasi akibat faktor ketiga (cuaca panas) disalahartikan sebagai hubungan sebab-akibat langsung.', 'Materi Statistika'],
        ['Sejak perpustakaan memasang karpet biru, rata-rata nilai Bahasa Indonesia naik; berarti warna biru otomatis mencerdaskan siswa.', 5, 'Mengaitkan hasil dengan perubahan kebetulan tanpa bukti kausal merupakan sebab-akibat keliru.', 'Artikel Sekolah'],
        ['Karena ayam berkokok sesaat sebelum fajar menyingsing, dapat disimpulkan kokok ayamlah yang menerbitkan matahari.', 5, 'Urutan waktu semata tidak membuktikan kejadian pertama menjadi penyebab kejadian kedua.', 'Latihan Nalar'],

        ['Belum ada peneliti yang membuktikan bahwa ramuan daun X tidak bisa menyembuhkan semua penyakit, jadi ramuan itu pasti manjur.', 6, 'Menyimpulkan suatu klaim benar hanya karena belum ada bukti penyangkalan adalah argumen dari ketidaktahuan.', 'Artikel Kesehatan'],
        ['Kamu tidak bisa menunjukkan bukti bahwa rumor jadwal libur panjang itu bohong, artinya kabar itu pasti benar adanya.', 6, 'Beban pembuktian ada pada pengklaim; ketiadaan sanggahan bukan bukti kebenaran (dari ketidaktahuan).', 'Handout Cek Fakta'],
        ['Ilmu pengetahuan belum berhasil menyingkap seluruh isi laut dalam, jadi monster raksasa dongeng itu pasti benar hidup di sana.', 6, 'Mengisi ketidaktahuan ilmiah dengan kesimpulan pasti merupakan sesat pikir dari ketidaktahuan.', 'Forum Sains'],
        ['Karena saksi mata tidak ingat detail warna jaket pelaku secara pasti, berarti kejadian itu tidak pernah terjadi.', 6, 'Menyimpulkan sesuatu salah atau tak ada semata karena kurangnya bukti rinci termasuk argumen dari ketidaktahuan.', 'Debat Hukum'],

        ['Kamu mengusulkan penambahan waktu istirahat 5 menit? Oh, jadi kamu mau siswa bermalas-malasan dan menghapus jam pelajaran!', 7, 'Memelintir usulan lawan menjadi versi berlebihan agar mudah diserang disebut orang-orangan sawah (straw man).', 'Rapat Sekolah'],
        ['Ia meminta anggaran seni teater diaudit agar transparan, berarti ia membenci kesenian dan ingin membubarkan ekstrakurikuler teater.', 7, 'Mengubah maksud asli lawan bicara menjadi serangan terhadap seni merupakan straw man.', 'Forum OSIS'],
        ['Kau menyarankan porsi tugas dikurangi saat pekan ujian? Jadi menurutmu siswa tidak usah belajar dan cukup bersantai saja?', 7, 'Menyimpangkan usul proporsional menjadi sikap ekstrem merupakan taktik orang-orangan sawah.', 'Diskusi Kelas'],
        ['Pengamat menyarankan pengurangan plastik kemasan di kantin, artinya ia ingin semua pedagang kantin bangkrut besok pagi.', 7, 'Menuduhkan niat ekstrem yang tidak pernah diucapkan pengusul termasuk straw man.', 'Artikel Ekonomi'],

        ['Penyanyi pop terkenal itu mengatakan minuman energi X menyembuhkan kelelahan kronis, padahal ia tidak punya latar belakang medis.', 8, 'Mengutip tokoh terkenal di luar bidang keahliannya sebagai bukti ilmiah disebut otoritas tidak relevan.', 'Artikel Iklan'],
        ['Bintang sepak bola internasional mempromosikan aplikasi saham tersebut, sehingga investasi di sana dijamin bebas rugi.', 8, 'Prestasi di bidang olahraga bukan jaminan keahlian di bidang keuangan atau investasi.', 'Literasi Keuangan'],
        ['Menurut seorang pelukis terkenal di televisi, rancangan jembatan layang kota itu secara teknik sipil pasti aman.', 8, 'Pendapat tokoh tanpa keahlian teknik sipil tidak sah dijadikan rujukan keamanan struktur.', 'Forum Kota'],
        ['Aktor film laga itu memuji teori fisika kuantum baru di media sosial, jadi teori tersebut pasti sudah terbukti secara akademis.', 8, 'Ketenaran di dunia hiburan bukanlah otoritas yang sah dalam pembuktian teori fisika.', 'Handout Kritis']
    ].map(function (r) { return { t: r[0], j: r[1], pen: r[2], src: r[3] }; });

    var CORE_DEBAT = [
        {
            konteks: 'Rapat OSIS membahas pembatasan ponsel saat jam istirahat di sekolah.',
            klaim: 'Melarang ponsel di jam istirahat tidak ada gunanya karena siswa tetap bebas memakai ponsel sepulang sekolah.',
            opsi: [
                'Jeda layar 30 menit di jam istirahat memberi ruang interaksi tatap muka antar-teman serta membantu otak segar sebelum jam pelajaran berikutnya.',
                'Kamu menolak aturan ini karena kamu sendiri tidak sanggup jauh dari gim ponsel selama lima menit.',
                'Pokoknya semua aturan di sekolah memang selalu dilanggar oleh siswa zaman sekarang.',
                'Kalau begitu, sebaiknya seluruh pelajaran informatika dan proyek digital juga ditiadakan saja.'
            ],
            j: 0,
            pen: 'Sanggahan menjawab inti klaim secara langsung dengan manfaat konkret di lingkungan sekolah tanpa menyerang pribadi.',
            src: 'Rapat OSIS'
        },
        {
            konteks: 'Diskusi kelas menanggapi program wajib baca 15 menit sebelum bel masuk.',
            klaim: 'Membaca selama 15 menit terlalu singkat sehingga mustahil berpengaruh pada kemampuan menulis argumentasi.',
            opsi: [
                'Bila rutin 5 hari sepekan, 15 menit setara lebih dari 50 jam membaca dalam setahun ajaran yang perlahan memperkaya kosakata dan pola argumen.',
                'Siapa pun yang meragukan program baca berarti tidak peduli pada masa depan literasi bangsa.',
                'Ini sudah keputusan pembina sekolah, jadi siswa tinggal menurut tanpa perlu bertanya lagi.',
                'Kalau tidak suka membaca 15 menit, lebih baik tidak usah mengikuti pelajaran Bahasa Indonesia.'
            ],
            j: 0,
            pen: 'Mematahkan keberatan lawan menggunakan perhitungan akumulatif yang logis dan nada bicara yang menghargai.',
            src: 'Forum Literasi'
        },
        {
            konteks: 'Musyawarah kantin sekolah mengenai pengurangan gelas plastik sekali pakai.',
            klaim: 'Membawa botol minum sendiri merepotkan pelajar karena tas menjadi berat sehingga program kantin hijau sebaiknya dibatalkan.',
            opsi: [
                'Kendala berat tas bisa diatasi dengan menyediakan dispenser isi ulang gratis di tiap lantai agar siswa cukup membawa botol ringan dalam keadaan kosong.',
                'Pelajar masa kini memang terlalu manja dan selalu mencari alasan untuk menolak perubahan baik.',
                'Jika tidak mau membawa tumbler sekarang, seluruh halaman sekolah akan tenggelam oleh lautan plastik.',
                'Karena sekolah favorit sebelah sudah melakukannya, kita wajib ikut tanpa perlu mempertimbangkan kendala siswa.'
            ],
            j: 0,
            pen: 'Mengakui kesulitan yang disampaikan lawan lalu menawarkan jalan keluar praktis berbasis solusi nyata.',
            src: 'Teks Lingkungan'
        },
        {
            konteks: 'Debat antarkelas membahas pemanfaatan kecerdasan buatan (AI) sebagai alat bantu belajar menulis.',
            klaim: 'AI harus dilarang total dalam pembelajaran menulis karena membuat siswa berhenti berpikir secara mandiri.',
            opsi: [
                'Alih-alih dilarang total, AI dapat dimanfaatkan sebagai mitra pemeriksa koherensi paragraf setelah siswa menyusun kerangka dan draf gagasannya sendiri.',
                'Pendapat seperti itu hanya keluar dari orang yang takut menghadapi perkembangan teknologi modern.',
                'Jika AI dilarang, berarti siswa juga tidak boleh memakai kamus atau ensiklopedia daring saat mencari referensi.',
                'Hampir semua pelajar di dunia memakai AI setiap hari, artinya penggunaan AI tanpa batas pasti selalu benar.'
            ],
            j: 0,
            pen: 'Menghindari dilema palsu dengan menyajikan batas peran AI yang etis dan tetap melatih kemandirian berpikir.',
            src: 'Debat Pendidikan Digital'
        },
        {
            konteks: 'Forum pelajar membahas sistem transportasi menuju sekolah di kawasan padat lalu lintas.',
            klaim: 'Bus sekolah tidak akan diminati siswa karena waktu tempuhnya selalu lebih lambat daripada naik motor pribadi.',
            opsi: [
                'Dengan jadwal penjemputan tepat waktu, titik tunggu dekat permukiman, dan penghematan biaya bensin serta risiko kecelakaan, bus sekolah tetap sangat kompetitif.',
                'Kau membela motor pribadi hanya karena rumahmu kebetulan dekat dan punya kendaraan cadangan.',
                'Semua pelajar yang mengendarai motor pasti selalu ugal-ugalan dan terlambat tiba di sekolah.',
                'Tidak ada gunanya berdiskusi jika tidak semua siswa langsung setuju naik bus.'
            ],
            j: 0,
            pen: 'Memperluas sudut pandang debat dengan faktor keselamatan, efisiensi biaya keluarga, dan manajemen jadwal.',
            src: 'Artikel Transportasi'
        },
        {
            konteks: 'Simulasi rapat komite membahas jadwal belajar hingga larut malam menjelang ujian.',
            klaim: 'Belajar sampai lewat tengah malam selalu menjamin nilai ujian lebih baik dibandingkan belajar singkat namun terjadwal.',
            opsi: [
                'Penelitian kesehatan tidur remaja menunjukkan kurang tidur menurunkan konsolidasi memori; sesi fokus 60-90 menit dengan tidur cukup justru menghasilkan ingatan lebih tajam.',
                'Orang yang belajar sampai larut malam pasti sekadar ingin pamer terlihat paling rajin.',
                'Jika siswa tidur lebih awal, tidak mungkin ada peserta ujian yang mendapat nilai kurang memuaskan.',
                'Temanku tidur jam delapan malam lalu juara satu, berarti tidur cepat otomatis membuat siapa pun pintar.'
            ],
            j: 0,
            pen: 'Menggunakan argumen berbasis temuan ilmiah tentang memori dan tidur tanpa menyamaratakan semua kasus.',
            src: 'Handout Kesehatan Remaja'
        },
        {
            konteks: 'Forum ekstrakurikuler membahas kewajiban mempublikasikan karya tulis siswa secara daring.',
            klaim: 'Mempublikasikan opini siswa secara daring hanya membuang waktu karena pembaca di internet tidak peduli tulisan pelajar.',
            opsi: [
                'Publikasi terkurasi di portal sekolah melatih siswa mempertanggungjawabkan bukti, menerima umpan balik pembaca nyata, sekaligus membangun portofolio literasi.',
                'Kamu takut karya tulis dipublikasikan karena tulisanmu sendiri masih penuh kesalahan ketik.',
                'Setiap tulisan yang tidak terbit di internet tidak ada harganya dan layak dihapus dari tugas kelas.',
                'Bintang media sosial saja menulis unggahan pendek setiap hari, berarti tulisan panjang tidak perlu diajarkan lagi.'
            ],
            j: 0,
            pen: 'Menunjukkan nilai tambah nyata dari publikasi terkurasi bagi pembentukan tanggung jawab intelektual.',
            src: 'Teks Media & Literasi'
        },
        {
            konteks: 'Diskusi sekolah menanggapi rencana penghapusan ruang baca fisik dan menggantinya 100% dengan tablet.',
            klaim: 'Perpustakaan cetak sudah usang dan harus segera ditutup karena seluruh buku kini bisa dibuka lewat layar.',
            opsi: [
                'Integrasi keduanya lebih bijak: buku cetak menjaga kenyamanan mata untuk bacaan mendalam tanpa distraksi notifikasi, sedangkan koleksi digital memudahkan pencarian cepat.',
                'Usulmu tidak masuk akal karena kau hanya malas mengetik dan tidak bisa mengikuti zaman digital.',
                'Menutup ruang baca fisik otomatis akan membuat seluruh pelajar kehilangan kecerdasan membaca dalam sebulan.',
                'Karena sekolah di kota besar serba memakai tablet, menutup ruang baca pasti satu-satunya keputusan benar.'
            ],
            j: 0,
            pen: 'Memadukan keunggulan masing-masing media secara rasional tanpa terjebak pada penghapusan ekstrem.',
            src: 'Debat Perpustakaan'
        },
        {
            konteks: 'Rapat kerja siswa mengenai anggaran pelestarian bahasa daerah dalam pentas seni tahunan.',
            klaim: 'Mengangkat tema sastra daerah dalam pentas seni modern pasti membosankan bagi penonton remaja masa kini.',
            opsi: [
                'Minat penonton bergantung pada pengemasan; menggabungkan dialog bahasa daerah dengan tata panggung segar, humor kontekstual, dan musik akustik terbukti mampu memikat generasi muda.',
                'Siapa pun yang menganggap sastra daerah membosankan berarti telah melupakan jati diri bangsanya sendiri.',
                'Semua pentas seni modern tanpa unsur daerah tidak pernah memiliki pesan moral apa pun.',
                'Kalau tahun ini pentas tetap bertema daerah, dipastikan tidak akan ada satu pun siswa yang mau menonton.'
            ],
            j: 0,
            pen: 'Membedakan substansi budaya dengan metode penyajiannya sehingga kritik tetap konstruktif dan optimistis.',
            src: 'Artikel Budaya'
        },
        {
            konteks: 'Dialog keamanan digital sekolah membahas kewajiban verifikasi sumber berita sebelum dibagikan ke grup kelas.',
            klaim: 'Aturan cek fakta sebelum berbagi tautan membuat informasi penting terlambat sampai ke teman-teman.',
            opsi: [
                'Memeriksa judul, tanggal terbit, dan media resmi hanya memakan waktu sekitar satu menit, tetapi mencegah kepanikan massal akibat kabar palsu atau pengumuman kadaluarsa.',
                'Orang yang malas mengecek fakta adalah penyebar hoaks yang tidak layak berada di grup kelas.',
                'Lebih baik grup obrolan kelas ditutup permanen daripada tercemar satu pun berita keliru.',
                'Semua informasi di internet yang diteruskan banyak orang biasanya memang hampir selalu akurat.'
            ],
            j: 0,
            pen: 'Menimbang biaya waktu (1 menit) secara proporsional melawan risiko penyebaran hoaks.',
            src: 'Handout Cek Fakta'
        },
        {
            konteks: 'Musyawarah kelas menanggapi usulan penilaian berbasis proyek kelompok lintas mata pelajaran.',
            klaim: 'Tugas proyek kelompok tidak adil karena siswa yang pasif akan selalu menumpang nilai teman yang rajin.',
            opsi: [
                'Kelemahan menumpang nilai dapat dicegah melalui pembagian peran tertulis, log kontribusi harian, dan evaluasi rekan sejawat dalam kelompok.',
                'Kamu menolak proyek kelompok karena kamu memang tidak bisa bekerja sama dengan siapa pun.',
                'Kalau tugas kelompok dihapus, semua siswa pasti langsung jujur dan berprestasi dalam ujian tulis.',
                'Semua siswa di kelas kita pemalas, jadi kerja kelompok apa pun pasti selalu berakhir gagal.'
            ],
            j: 0,
            pen: 'Menjawab risiko nyata yang dikhawatirkan lawan dengan mekanisme asesmen individu yang terukur.',
            src: 'Forum Pembelajaran'
        },
        {
            konteks: 'Diskusi gizi sekolah membahas larangan jajan gorengan berulang di luar pagar sekolah saat jam pelajaran.',
            klaim: 'Membatasi jajan di luar gerbang melanggar kebebasan memilih makanan siswa yang sudah membayar uang jajan sendiri.',
            opsi: [
                'Pembatasan hanya berlaku selama jam belajar demi keamanan pangan dan ketertiban lalu lintas gerbang, sementara pilihan camilan sehat tetap tersedia di kantin terawasi.',
                'Siswa yang membela jajan sembarangan artinya tidak peduli apakah perutnya sakit atau tidak.',
                'Kalau siswa boleh keluar gerbang sebebasnya, besok tidak akan ada lagi pelajar yang kembali ke ruang kelas.',
                'Karena selebritas media sosial juga menyarankan diet ketat, kita wajib melarang semua makanan berlemak.'
            ],
            j: 0,
            pen: 'Menjelaskan ruang lingkup aturan secara proporsional sekaligus menjaga alternatif sehat di dalam sekolah.',
            src: 'Artikel Kesehatan Sekolah'
        },
        {
            konteks: 'Forum sains remaja membahas program pemanfaatan kompos dari sisa daun halaman sekolah.',
            klaim: 'Mengolah daun gugur menjadi kompos terlalu lambat dan bau sehingga lebih praktis dibakar saja setiap sore.',
            opsi: [
                'Pembakaran sampah daun melepaskan asap partikulat pemicu sesak napas bagi warga kelas; komposter tertutup justru menghilangkan bau menyengat dan menghasilkan pupuk gratis.',
                'Orang yang suka membakar daun pasti tidak pernah belajar pelajaran IPA tentang polusi udara.',
                'Asap bakaran sampah daun pasti membuat seluruh wilayah sekolah tercemar permanen selama seratus tahun.',
                'Semua sekolah adiwiyata mengolah kompos, jadi pokoknya kita harus menurut saja tanpa bertanya.'
            ],
            j: 0,
            pen: 'Membandingkan dampak kesehatan dari pembakaran terbuka dengan solusi teknis komposter tertutup.',
            src: 'Artikel Lingkungan'
        },
        {
            konteks: 'Debat organisasi siswa tentang penyelenggaraan kelas inspirasi karier bagi pelajar SMP/SMA.',
            klaim: 'Mengundang alumni ke kelas inspirasi tidak perlu lagi karena siswa sudah bisa menonton video karier di internet.',
            opsi: [
                'Interaksi tanya-jawab langsung memungkinkan siswa menanyakan tantangan nyata, kegagalan awal, dan strategi lokal yang jarang dibahas jujur dalam video singkat.',
                'Kamu menolak alumni datang hanya karena tidak berani mengajukan pertanyaan di depan aula.',
                'Video internet hanya berisi kebohongan pencitraan sehingga tidak berguna bagi pelajar mana pun.',
                'Jika kelas inspirasi ditiadakan tahun ini, tidak ada alumni yang akan peduli lagi pada sekolah kita.'
            ],
            j: 0,
            pen: 'Menunjukkan nilai pembeda unik dari dialog interaktif tatap muka dibanding konsumsi video satu arah.',
            src: 'Forum Alumni & Siswa'
        },
        {
            konteks: 'Diskusi kelas mengenai kebiasaan mengutip sumber saat menyusun makalah atau teks argumentasi.',
            klaim: 'Mencantumkan sumber rujukan di setiap argumen hanya memperpanjang tulisan dan membuat kalimat terasa kaku.',
            opsi: [
                'Rujukan singkat justru memperkuat kredibilitas gagasan penulis serta memudahkan pembaca memverifikasi keabsahan data yang dijadikan dasar klaim.',
                'Penulis yang enggan menulis sumber berarti memang berniat menyalin karya orang lain diam-diam.',
                'Tanpa daftar pustaka, satu paragraf tulisan saja berarti seluruh makalah tidak bernilai ilmiah.',
                'Di media sosial tidak ada yang menulis sumber rujukan, jadi di sekolah kita juga tidak perlu melakukannya.'
            ],
            j: 0,
            pen: 'Menjelaskan fungsi epistemik sumber rujukan bagi kekuatan dan keterpercayaan sebuah argumen.',
            src: 'Handout Etika Akademik'
        },
        {
            konteks: 'Forum teknologi pelajar membahas aturan mematikan notifikasi gawai saat belajar mandiri di rumah.',
            klaim: 'Menyalakan notifikasi sambil belajar membantu siswa tetap peka terhadap informasi terbaru dan tidak ketinggalan berita.',
            opsi: [
                'Menetapkan jeda khusus tiap 45 menit untuk mengecek pesan tetap menjaga siswa terhubung tanpa memutus konsentrasi kognitif di tengah pemahaman materi sulit.',
                'Orang yang ketagihan mengecek notifikasi setiap menit mustahil pernah mengerti pelajaran sekolah.',
                'Kalau notifikasi menyala sekali saja, seluruh ingatan belajar malam itu langsung hilang seketika.',
                'Semua pelajar berprestasi di dunia selalu mematikan ponsel total selama sepuluh jam berturut-turut.'
            ],
            j: 0,
            pen: 'Memberikan pengaturan waktu terstruktur sebagai jalan tengah antara fokus belajar dan keterbaruan info.',
            src: 'Artikel Fokus Belajar'
        },
        {
            konteks: 'Rapat pengurus perpustakaan siswa membahas pengadaan buku fiksi remaja dibanding buku referensi murni.',
            klaim: 'Perpustakaan sekolah sebaiknya hanya membeli buku pelajaran dan ensiklopedia karena fiksi hanya untuk hiburan semata.',
            opsi: [
                'Membaca fiksi bermutu terbukti melatih empati sosial, imajinasi naratif, serta minat baca awal siswa sebelum beranjak ke bacaan analitis berat.',
                'Pemikiran kaku seperti itu hanya dimiliki orang yang masa kecilnya tidak pernah menikmati cerita seru.',
                'Jika buku fiksi dilarang di rak perpustakaan, minat literasi nasional pasti hancur total.',
                'Pilih saja: kita mencetak ilmuwan sejati atau sekadar pemimpi yang gemar membaca novel.'
            ],
            j: 0,
            pen: 'Membantah anggapan sempit terhadap fiksi dengan memaparkan peran psikologis dan literasi dari cerita bermutu.',
            src: 'Artikel Perpustakaan'
        },
        {
            konteks: 'Simulasi sidang pelajar mengenai kewajiban membawa tas belanja kain bagi warga sekolah.',
            klaim: 'Satu orang membawa tas kain tidak mengubah apa-apa karena pabrik besar tetap memproduksi jutaan plastik setiap hari.',
            opsi: [
                'Perubahan perilaku ratusan warga sekolah mengurangi ratusan kilogram sampah lokal per semester sekaligus memberi sinyal permintaan pasar menuju produk ramah lingkungan.',
                'Sikap pesimis seperti itu menunjukkan kamu memang tidak peduli pada kerusakan alam sekitar.',
                'Kalau individu tidak membawa tas kain, berarti dia ikut merusak seluruh ekosistem laut besok juga.',
                'Setiap negara maju mewajibkan tas kain, maka siapa pun yang menolak pasti tertinggal peradaban.'
            ],
            j: 0,
            pen: 'Menghitung dampak akumulatif komunitas tanpa mengabaikan peran regulasi industri besar.',
            src: 'Teks Argumentasi Pilihan'
        },
        {
            konteks: 'Diskusi kelas mengenai jam olahraga pagi sebelum pelajaran eksakta.',
            klaim: 'Olahraga di jam pertama membuat siswa kelelahan sehingga tidak kuat mengikuti pelajaran hitung-hitungan sesudahnya.',
            opsi: [
                'Aktivitas fisik intensitas sedang selama 30-40 menit disertai pendinginan dan minum cukup justru meningkatkan aliran oksigen otak dan kesiapan fokus.',
                'Hanya siswa yang jarang bergeraklah yang langsung mengeluh capek setelah pemanasan pagi.',
                'Kalau pelajaran olahraga dipindah ke siang bolong, semua murid pasti pingsan kepanasan.',
                'Setiap atlet nasional selalu berlatih pagi, berarti semua jadwal sekolah harus meniru atlet.'
            ],
            j: 0,
            pen: 'Membedakan kelelahan berlebihan dengan olahraga intensitas terukur yang menyegarkan tubuh.',
            src: 'Handout Kebugaran'
        },
        {
            konteks: 'Dialog keamanan jalan pelajar mengenai kewajiban memakai helm berstandar di jalur dekat sekolah.',
            klaim: 'Jarak dari rumah ke sekolah hanya lima menit sehingga mengenakan helm penuh terasa berlebihan dan merepotkan.',
            opsi: [
                'Data lalu lintas menunjukkan mayoritas kecelakaan sepeda motor justru terjadi di jalan lingkungan dekat permukiman dan sekolah, tempat pengendara sering lengah.',
                'Pelajar yang malas pakai helm memang pantas mendapat sanksi tegas tanpa peringatan.',
                'Jika tidak memakai helm hari ini, besok seluruh aturan lalu lintas di kota pasti diabaikan warga.',
                'Semua siswa di kelasku tetap selamat meski tanpa helm, jadi memakai helm dekat rumah tidak perlu.'
            ],
            j: 0,
            pen: 'Menjawab argumen jarak pendek menggunakan fakta risiko kecelakaan di jalan lingkungan lokal.',
            src: 'Artikel Keselamatan Jalan'
        },
        {
            konteks: 'Forum ekonomi siswa mengenai program tabungan harian berjumlah kecil di koperasi kelas.',
            klaim: 'Menabung seribu atau dua ribu rupiah sehari terlalu kecil nilainya dan tidak akan berguna bagi kebutuhan sekolah.',
            opsi: [
                'Menabung rutin Rp2.000 selama 250 hari efektif sekolah menghasilkan Rp500.000 sekaligus menumbuhkan disiplin mengelola anggaran pribadi sejak dini.',
                'Kamu meremehkan uang receh pasti karena uang sakumu selalu berlebih setiap hari.',
                'Kalau koperasi tidak menabung jutaan rupiah sekaligus, program literasi keuangan pasti gagal total.',
                'Anak yang tidak menabung receh di kelas nantinya pasti boros sepanjang hidupnya.'
            ],
            j: 0,
            pen: 'Menunjukkan bukti hitungan akumulasi sekaligus nilai pembentukan kebiasaan finansial.',
            src: 'Artikel Keuangan Pelajar'
        },
        {
            konteks: 'Debat budaya kampus pelajar mengenai penggunaan istilah asing dalam pidato resmi sekolah.',
            klaim: 'Memakai istilah asing secara terus-menerus membuat pembicara tampak lebih modern dan berwawasan luas.',
            opsi: [
                'Mengutamakan padanan Bahasa Indonesia yang tepat menjaga kejelasan pesan bagi seluruh hadirin; istilah asing cukup dipakai apabila belum ada padanan baku yang setara.',
                'Pembicara yang mencampur bahasa asing sebenarnya tidak menguasai bahasa apa pun dengan baik.',
                'Sekali memakai istilah Inggris di panggung, generasi muda langsung lupa total Bahasa Indonesia.',
                'Karena selebritas sering mencampur dua bahasa saat siaran langsung, gaya itu pasti bahasa resmi terbaik.'
            ],
            j: 0,
            pen: 'Menempatkan kejelasan komunikasi dan prinsip Utamakan Bahasa Indonesia secara berimbang.',
            src: 'Peta Materi Bahasa'
        },
        {
            konteks: 'Diskusi kelas mengenai kebiasaan menyampaikan kritik di kolom komentar media sosial.',
            klaim: 'Menulis komentar sarkastik atau kasar di internet wajar saja karena setiap warga negara punya kebebasan berpendapat.',
            opsi: [
                'Kebebasan berpendapat menjamin hak mengkritik gagasan atau kebijakan, namun tidak melindungi serangan pribadi, penghinaan, maupun perundungan yang merusak dialog sehat.',
                'Orang yang suka berkomentar kasar di dunia maya pasti juga bermasalah dalam pergaulan nyatanya.',
                'Jika komentar pedas dibatasi, berarti negara akan melarang seluruh warga berbicara selamanya.',
                'Di kolom komentar mana pun semua orang saling mencela, jadi kita tidak usah aneh bersikap santun.'
            ],
            j: 0,
            pen: 'Memisahkan hak menyampaikan kritik substansial dengan etika anti-perundungan dalam komunikasi publik.',
            src: 'Teks Etika Digital'
        },
        {
            konteks: 'Forum ketahanan pangan sekolah tentang pemanfaatan pekarangan kosong sebagai kebun hidroponik pelajar.',
            klaim: 'Lahan sempit di belakang kelas terlalu kecil untuk bertani sehingga mustahil menghasilkan panen berarti bagi sekolah.',
            opsi: [
                'Sistem hidroponik vertikal mampu menanam ratusan lubang sayuran daun di area beberapa meter persegi sekaligus menjadi laboratorium biologi dan ekonomi nyata bagi siswa.',
                'Kau menolak kebun sekolah karena takut tanganmu kotor terkena air nutrisi tanaman.',
                'Kalau kita gagal menanam sayur di belakang kelas, ketahanan pangan kota ini akan runtuh.',
                'Tidak ada petani profesional yang belajar dari pot kecil, jadi proyek kebun sekolah pasti sia-sia.'
            ],
            j: 0,
            pen: 'Menjawab keterbatasan luas lahan dengan inovasi teknologi tanam vertikal yang terukur.',
            src: 'Artikel Pertanian Modern'
        },
        {
            konteks: 'Rapat evaluasi mading dan buletin siswa mengenai keakuratan berita kegiatan sekolah.',
            klaim: 'Mading sekolah tidak perlu repot melakukan wawancara verifikasi karena pembaca hanya melihat foto dan judul singkat.',
            opsi: [
                'Verifikasi singkat langsung ke narasumber memastikan tanggal, jumlah peserta, dan fakta kegiatan akurat sehingga reputasi buletin dipercaya warga sekolah.',
                'Redaktur yang malas wawancara berarti hanya ingin numpang nama di susunan pengurus.',
                'Sekali mading salah cetak tanggal, tidak akan ada lagi siswa yang percaya pada pengumuman resmi mana pun.',
                'Media hiburan daring juga sering mengejar klik cepat tanpa cek ulang, jadi wajar mading ikut begitu.'
            ],
            j: 0,
            pen: 'Menekankan prinsip dasar jurnalisme sekolah bahwa akurasi membangun kepercayaan pembaca.',
            src: 'Handout Jurnalistik Siswa'
        }
    ];

    /* =====================================================================
       2. MATRIKS SEMANTIK 25 BIDANG -> FAKTA & OPINI (2.450 + 50 = 2.500)
       ===================================================================== */
    // 25 bidang x 7 item fakta = 175 item; x 7 bingkai kalimat = 1.225 Fakta unik
    var FAKTA_MATRIX = [
        ['Pendidikan & Literasi', [
            ['Asesmen Nasional', 'pemetaan mutu pendidikan Indonesia mengukur literasi membaca dan numerasi siswa'],
            ['Perpustakaan Nasional', 'layanan perpustakaan umum menyediakan koleksi cetak maupun buku digital gratis'],
            ['KBBI Daring', 'Kamus Besar Bahasa Indonesia diterbitkan secara resmi oleh Badan Bahasa Kemendikbudristek'],
            ['Program Wajib Belajar', 'kebijakan wajib belajar di Indonesia mengatur masa pendidikan dasar bagi anak usia sekolah'],
            ['Kurikulum Merdeka', 'struktur pembelajaran memberi ruang bagi projek penguatan profil pelajar'],
            ['Indeks Literasi Daerah', 'ketersediaan taman bacaan masyarakat didata oleh dinas perpustakaan kabupaten/kota'],
            ['EYD Edisi V', 'pedoman ejaan Bahasa Indonesia mengatur penggunaan tanda baca titik, koma, dan tanda petik']
        ]],
        ['Teknologi & AI', [
            ['Komputasi Modern', 'model bahasa kecerdasan buatan memproses pola teks dari korpus data yang sangat besar'],
            ['Keamanan Perangkat', 'autentikasi dua faktor menambah lapisan verifikasi selain kata sandi utama'],
            ['Protokol Web HTTPS', 'sertifikat enkripsi mengamankan pertukaran data antara peramban dan peladen'],
            ['Penyimpanan Awan', 'sistem pencadangan berkas memungkinkan pemulihan data ketika perangkat mengalami kerusakan'],
            ['Pemrosesan Gambar Digital', 'resolusi citra diukur berdasarkan kerapatan piksel per dimensi layar'],
            ['Standar USB-C', 'konektor modern mendukung penyaluran daya listrik dan pemindahan data dalam satu kabel'],
            ['Algoritma Pencarian', 'mesin pencari mengindeks halaman web menggunakan perayap otomatis sebelum menampilkannya']
        ]],
        ['Lingkungan & Iklim', [
            ['Siklus Hidrologi', 'air laut menguap akibat panas matahari lalu membentuk awan melalui proses kondensasi'],
            ['Hutan Mangrove', 'akar bakau membantu menahan abrasi pantai dan menjadi habitat biota pesisir'],
            ['Daur Ulang Kertas', 'pemilahan kertas bekas kering menurunkan kebutuhan penebangan pohon bahan baku baru'],
            ['Gas Rumah Kaca', 'karbon dioksida dan metana di atmosfer memerangkap sebagian panas radiasi permukaan Bumi'],
            ['Sampah Organik', 'sisa sayuran dan daun kering dapat terurai oleh mikroorganisme menjadi pupuk kompos'],
            ['Kualitas Udara PM2.5', 'partikel debu halus berukuran kurang dari 2,5 mikrometer diukur dengan alat pemantau udara'],
            ['Daerah Resapan Air', 'permukaan tanah bervegetasi menyerap air hujan lebih baik dibandingkan aspal kedap air']
        ]],
        ['Kesehatan Remaja', [
            ['Fisiologi Tidur', 'remaja membutuhkan durasi tidur malam sekitar delapan hingga sepuluh jam per hari'],
            ['Hidrasi Tubuh', 'sebagian besar komposisi sel tubuh manusia tersusun atas air yang perlu diganti secara berkala'],
            ['Aktivitas Fisik WHO', 'olahraga aerobik rutin membantu melatih kebugaran jantung dan kapasitas paru-paru'],
            ['Gizi Seimbang', 'zat besi berperan penting dalam pembentukan hemoglobin pengangkut oksigen dalam darah'],
            ['Kesehatan Mata', 'istirahat menatap jarak jauh setiap 20 menit membantu mengurangi ketegangan otot mata'],
            ['Vaksinasi Sekolah', 'program imunisasi sekolah mencatat riwayat pemberian vaksin melalui puskesmas setempat'],
            ['Kebersihan Tangan', 'mencuci tangan memakai sabun dan air mengalir membersihkan mikroba di telapak tangan']
        ]],
        ['Transportasi Publik', [
            ['Layanan Bus Kota', 'jalur khusus angkutan massal dirancang memisahkan lajur bus dari kendaraan pribadi'],
            ['Kereta Api Komuter', 'rel kereta api memanfaatkan sistem persinyalan blok untuk mengatur jarak aman antar-rangkaian'],
            ['Jalur Sepeda Perkotaan', 'marka dan pembatas fisik menandai ruang khusus pesepeda di sisi badan jalan'],
            ['Emisi Kendaraan', 'satu bus berpenumpang penuh mengangkut setara puluhan pengguna sepeda motor tunggal'],
            ['Stasiun Terpadu', 'titik perpindahan antar-moda menghubungkan layanan kereta dengan angkutan pengumpan'],
            ['Kelaikan Jalan', 'uji berkala kendaraan niaga dilakukan untuk memeriksa rem, lampu, dan tingkat emisi'],
            ['Trotoar Pejalan Kaki', 'guiding block bertekstur pada trotoar dibangun untuk membantu mobilitas tunanetra']
        ]],
        ['Ekonomi Kreatif & UMKM', [
            ['Nomor Induk Berusaha', 'pelaku usaha mikro dapat mendaftarkan identitas legal usahanya melalui sistem perizinan daring'],
            ['Pembukuan Kas Sederhana', 'pencatatan pemasukan dan pengeluaran harian memisahkan modal usaha dari uang rumah tangga'],
            ['Pembayaran QRIS', 'kode pembayaran standar nasional menyatukan transaksi lintas penyelenggara dompet digital'],
            ['Hak Cipta Karya', 'karya tulis, ilustrasi, dan musik orisinal dilindungi oleh undang-undang hak cipta'],
            ['Sertifikasi PIRT', 'produk pangan olahan industri rumah tangga didata keamanannya oleh dinas kesehatan daerah'],
            ['Koperasi Sekolah', 'koperasi beranggotakan warga sekolah mengelola unit simpan dan penjualan alat tulis'],
            ['Pasar Digital Lokal', 'foto pencahayaan cukup serta deskripsi ukuran akurat membantu calon pembeli daring']
        ]],
        ['Budaya & Bahasa Daerah', [
            ['Kebinekaan Bahasa', 'Indonesia memiliki ratusan bahasa daerah yang tercatat oleh Badan Pengembangan Bahasa'],
            ['Batik Tradisional', 'UNESCO menetapkan batik Indonesia sebagai Warisan Budaya Takbenda sejak tahun 2009'],
            ['Wayang Kulit', 'pertunjukan wayang kulit diiringi seperangkat instrumen gamelan dan narasi dalang'],
            ['Rumah Adat Nusantara', 'arsitektur tradisional di berbagai daerah Indonesia menyesuaikan iklim tropis dan kontur tanah'],
            ['Angklung Jawa Barat', 'alat musik bambu tradisional menghasilkan nada saat digetarkan secara beriringan'],
            ['Aksara Nusantara', 'berbagai daerah di Indonesia mewarisi naskah kuno beraksara daerah seperti Aksara Jawa dan Lontara'],
            ['Gotong Royong', 'tradisi kerja bakti warga masih dijumpai pada berbagai kegiatan sosial kemasyarakatan']
        ]],
        ['Media Sosial & Etika Digital', [
            ['Jejak Digital', 'unggahan teks, foto, dan komentar publik di internet terekam dan dapat ditelusuri kembali'],
            ['Verifikasi Cek Fakta', 'memeriksa tanggal terbit dan sumber media asli membantu mendeteksi berita daur ulang'],
            ['Aturan Hak Cipta Foto', 'mengunggah ulang foto karya fotografer tanpa izin melanggar hak pencipta'],
            ['UU ITE Indonesia', 'pencemaran nama baik dan penyebaran kabar bohong elektronik diatur dalam ketentuan hukum'],
            ['Algoritma Beranda', 'umpan media sosial memprioritaskan konten berdasarkan riwayat interaksi pengguna'],
            ['Privasi Lokasi', 'menonaktifkan metadata lokasi pada unggahan foto publik mencegah pelacakan alamat rumah'],
            ['Pelaporan Konten', 'platform digital menyediakan tombol lapor untuk menangani akun perundungan atau penipuan']
        ]],
        ['Energi Terbarukan', [
            ['Panel Surya Fotovoltaik', 'sel surya mengubah energi foton cahaya matahari langsung menjadi arus listrik searah'],
            ['Turbin Angin', 'energi kinetik tiupan angin memutar baling-baling untuk menggerakkan generator listrik'],
            ['Pembangkit Mikrohidro', 'aliran sungai berkontur miring dimanfaatkan untuk memutar turbin listrik skala desa'],
            ['Energi Panas Bumi', 'wilayah vulkanik Indonesia menyimpan potensi uap panas bumi untuk pembangkit listrik'],
            ['Lampu LED Efisien', 'teknologi dioda pemancar cahaya menggunakan daya watt lebih kecil daripada lampu pijar'],
            ['Biogas Limbah Ternak', 'fermentasi kotoran ternak di reaktor anaerob menghasilkan gas metana sebagai bahan bakar'],
            ['Manajemen Beban Puncak', 'penggunaan pendingin ruangan bersuhu sedang menekan lonjakan konsumsi listrik siang hari']
        ]],
        ['Ketahanan Pangan', [
            ['Diversifikasi Pangan', 'sumber karbohidrat lokal di Indonesia mencakup beras, jagung, sagu, ubi kayu, dan talas'],
            ['Sistem Hidroponik', 'teknik budidaya tanaman tanpa tanah menyalurkan unsur hara melalui larutan air'],
            ['Rantai Dingin Pangan', 'penyimpanan bersuhu rendah memperlambat perkembangbiakan bakteri pada ikan dan daging segar'],
            ['Penyerbukan Serangga', 'lebah dan kupu-kupu membantu proses penyerbukan alami berbagai tanaman buah dan sayur'],
            ['Susut Pangan Harian', 'perencanaan porsi belanja yang tepat mengurangi volume sisa makanan rumah tangga terbuang'],
            ['Label Tanggal Kedaluwarsa', 'kemasan pangan olahan wajib mencantumkan tanggal batas kelayakan konsumsi produk'],
            ['Irigasi Tetes', 'penyaluran air langsung ke zona akar tanaman menghemat penguapan air pertanian']
        ]],
        ['Olahraga & Kebugaran', [
            ['Pemanasan Otot', 'peregangan dinamis sebelum berolahraga meningkatkan suhu otot dan kesiapan sendi'],
            ['Detak Jantung Istirahat', 'pengukuran denyut nadi per menit mencerminkan tingkat kebugaran sistem kardiovaskular'],
            ['Permainan Bulu Tangkis', 'olahraga bulu tangkis dipertandingkan resmi di Olimpiade sejak edisi Barcelona 1992'],
            ['Pencak Silat', 'seni bela diri tradisional Nusantara diakui UNESCO sebagai warisan budaya takbenda'],
            ['Pendinginan Pasca-Lari', 'berjalan santai setelah berlari membantu menormalkan kembali ritme napas dan peredaran darah'],
            ['Aturan Futsal Sekolah', 'pertandingan futsal resmi dimainkan oleh dua tim beranggotakan masing-masing lima pemain'],
            ['Sepatu Lari Berbantalan', 'sol empuk membantu meredam tumbukan telapak kaki saat mendarat di lintasan keras']
        ]],
        ['Tata Kota & Ruang Hijau', [
            ['Fungsi RTH Publik', 'ruang terbuka hijau kota berperan sebagai daerah resapan air hujan dan ruang interaksi warga'],
            ['Biopori Halaman', 'lubang resapan silindris di tanah membantu mengalirkan genangan air sekaligus mengolah sampah daun'],
            ['Sumur Resapan', 'bak resapan di bawah halaman bangunan menampung air talang atap agar kembali meresap ke tanah'],
            ['Efek Pulau Panas', 'permukaan beton dan aspal menyerap panas matahari lebih kuat daripada lahan bervegetasi'],
            ['Jalur Evakuasi Bencana', 'papan penunjuk jalur evakuasi dipasang di gedung bertingkat dan kawasan rawan bencana'],
            ['Drainase Perkotaan', 'pembersihan sedimen lumpur di saluran air mencegah penyumbatan aliran saat hujan lebat'],
            ['Pencahayaan Jalan Umum', 'penerangan jalan umum meningkatkan jarak pandang pengendara pada malam hari']
        ]],
        ['Keuangan Pelajar', [
            ['Otoritas Jasa Keuangan', 'lembaga OJK mengawasi kegiatan sektor perbankan, asuransi, dan layanan keuangan resmi'],
            ['Anggaran Pribadi', 'perbedaan antara kebutuhan pokok dan keinginan menjadi prinsip dasar pengelolaan uang saku'],
            ['Bunga Majemuk Tabungan', 'imbal hasil bunga yang tidak ditarik akan ikut dihitung dalam pokok tabungan periode berikutnya'],
            ['Penipuan Phishing', 'tautan palsu bertujuan mencuri kode OTP atau kata sandi akun perbankan korban'],
            ['Dana Darurat', 'sisihan dana tunai khusus disiapkan untuk menghadapi pengeluaran mendesak tak terduga'],
            ['Inflasi Harga Barang', 'kenaikan harga umum barang dan jasa secara berkelanjutan menurunkan daya beli uang'],
            ['Transaksi Nontunai', 'catatan mutasi rekening digital menyimpan tanggal serta nominal riwayat transaksi pengguna']
        ]],
        ['Sains & Antariksa', [
            ['Sistem Tata Surya', 'planet-planet tata surya mengorbit Matahari pada lintasan elips akibat gaya gravitasi'],
            ['Satelit Alami Bulan', 'gaya tarik gravitasi Bulan menjadi salah satu penyebab utama pasang surut air laut Bumi'],
            ['Observatorium Bosscha', 'fasilitas peneropongan bintang bersejarah di Indonesia berdiri di kawasan Lembang, Jawa Barat'],
            ['Kecepatan Cahaya', 'cahaya merambat dalam ruang hampa dengan kecepatan sekitar 300.000 kilometer per detik'],
            ['Lapisan Ozon Stratosfer', 'lapisan ozon atmosfer menyerap sebagian besar radiasi ultraviolet berbahaya dari Matahari'],
            ['Prinsip Kerja Kompas', 'jarum magnet kompas selalu mengarah mengikuti garis medan magnetik Bumi'],
            ['Gerhana Bulan Total', 'gerhana bulan terjadi ketika Bumi berada tepat di antara Matahari dan Bulan saat purnama']
        ]],
        ['Kelautan & Perikanan', [
            ['Wilayah Pesisir Indonesia', 'sebagai negara kepulauan, Indonesia memiliki lebih dari tujuh belas ribu pulau terdaftar'],
            ['Ekosistem Terumbu Karang', 'terumbu karang menjadi tempat berlindung dan berkembang biak berbagai spesies ikan laut'],
            ['Rumput Laut Pesisir', 'budidaya rumput laut di perairan dangkal menghasilkan bahan dasar agar-agar dan karagenan'],
            ['BMKG Maritim', 'badan meteorologi menerbitkan prakiraan tinggi gelombang laut untuk keselamatan pelayaran'],
            ['Pelabuhan Perikanan', 'tempat pelelangan ikan di pelabuhan menjadi titik pencatatan hasil tangkapan nelayan'],
            ['Ikan Tangkap Berkelanjutan', 'pengaturan ukuran mata jaring menjaga agar anak ikan tidak ikut tertangkap sebelum dewasa'],
            ['Garam Laut Tradisional', 'kristal garam meja dihasilkan dari penguapan air laut di petak tambak pesisir']
        ]],
        ['Pariwisata Berkelanjutan', [
            ['Desa Wisata Nusantara', 'pengelolaan desa wisata melibatkan warga lokal dalam pelestarian budaya dan kerajinan'],
            ['Taman Nasional Komodo', 'kawasan konservasi di Nusa Tenggara Timur menjadi habitat asli satwa komodo'],
            ['Candi Borobudur', 'monumen candi Buddha terbesar di dunia ini terletak di Kabupaten Magelang, Jawa Tengah'],
            ['Geopark Kaldera Toba', 'Danau Toba di Sumatera Utara merupakan danau vulkanik kaldera terbesar di Indonesia'],
            ['Papan Kode Etik Wisata', 'kawasan taman nasional memasang aturan larangan memberi makan satwa liar'],
            ['Jalur Pendakian Resmi', 'pos registrasi taman gunung mencatat identitas pendaki untuk pemantauan keselamatan'],
            ['Kerajinan Lokal Daerah', 'cenderamata tenun dan anyaman tangan diproduksi oleh perajin daerah setempat']
        ]],
        ['Demokrasi & OSIS', [
            ['Musyawarah Mufakat', 'prinsip pengambilan keputusan bersama tercantum dalam sila keempat Pancasila'],
            ['Pemilihan Ketua OSIS', 'pemilihan langsung di sekolah melatih tata cara pemungutan suara dan penghitungan terbuka'],
            ['Laporan Pertanggungjawaban', 'pengurus organisasi memaparkan realisasi program kerja dan penggunaan kas kepada anggota'],
            ['Notulensi Rapat Resmi', 'catatan rapat merekam daftar hadir, pokok bahasan, dan kesepakatan yang diputuskan'],
            ['Kebebasan Berserikat', 'konstitusi menjamin hak warga negara untuk berkumpul dan menyampaikan pendapat secara tertib'],
            ['Kuorum Pengambilan Keputusan', 'batas minimal jumlah peserta rapat hadir memastikan keabsahan keputusan organisasi'],
            ['Debat Terbuka Calon', 'forum penyampaian visi dan misi calon pengurus memberi kesempatan pemilih menilai program']
        ]],
        ['Kebencanaan & Mitigasi', [
            ['Tas Siaga Bencana', 'perlengkapan darurat keluarga umumnya berisi air minum, obat dasar, senter, dan salinan dokumen'],
            ['Simulasi Gempa Sekolah', 'prosedur dasar saat gempa di ruang kelas menganjurkan berlindung di bawah meja kokoh dan melindungi kepala'],
            ['Peringatan Dini Tsunami', 'sirine peringatan dipasang di zona pantai rawan untuk mempercepat evakuasi warga ke tempat tinggi'],
            ['Sistem Peta Rawan Longsor', 'lereng curam gundul dengan curah hujan tinggi memiliki tingkat kerawanan tanah longsor lebih tinggi'],
            ['Alat Pemadam Api Ringan', 'tabung APAR di koridor sekolah diperiksa masa berlaku tekanannya secara berkala'],
            ['Titik Kumpul Evakuasi', 'area lapangan terbuka ditandai sebagai lokasi aman setelah seluruh penghuni keluar gedung'],
            ['Sistem EWS Gunung Api', 'pos pengamatan gunung api memantau aktivitas kegempaan vulkanik secara berkesinambungan']
        ]],
        ['Pertanian Modern', [
            ['Rotasi Tanaman Lahan', 'pergantian jenis tanaman antar-musim membantu memutus siklus hama dan menjaga unsur hara tanah'],
            ['Pupuk Hayati Alami', 'mikroorganisme pengikat nitrogen di akar kacang-kacangan membantu menyuburkan tanah pertanian'],
            ['Sistem Terasering', 'pembuatan teras bertingkat di lahan berlereng membantu mengurangi erosi lapisan tanah subur'],
            ['Rumah Kaca Greenhouse', 'bangunan transparan melindungi tanaman budidaya dari terpaan hujan deras dan serangan hama tertentu'],
            ['Pengolahan Kopi Pasca-Panen', 'proses pengeringan biji kopi mengontrol kadar air sebelum tahap penyangraian'],
            ['Lumbung Pangan Desa', 'fasilitas penyimpanan gabah bersama membantu menjaga ketersediaan stok bahan pokok setempat'],
            ['Drone Pemetaan Kebun', 'pemotretan udara membantu petani mendeteksi petak tanaman yang kekurangan pengairan']
        ]],
        ['Arsitektur & Heritage', [
            ['Kawasan Kota Tua', 'bangunan cagar budaya dilindungi aturan pemugaran agar keaslian fasad sejarahnya terjaga'],
            ['Ventilasi Silang Alami', 'penempatan jendela berseberangan memperlancar aliran udara segar di dalam ruangan tropis'],
            ['Material Kayu Jati', 'kayu jati tua dikenal memiliki serat padat dan minyak alami yang tahan terhadap rayap'],
            ['Museum Sejarah Daerah', 'koleksi artefak museum diberi label keterangan tahun, lokasi temuan, dan asal budaya'],
            ['Atap Limas Tropis', 'kemiringan atap bangunan tropis membantu mengalirkan curah hujan deras dengan cepat'],
            ['Sumur Tua & Makam Kuno', 'penetapan status benda cagar budaya melibatkan kajian tim ahli pelestarian'],
            ['Bambu Konstruksi', 'material bambu memiliki kuat tarik tinggi dan masa pertumbuhan ulang lebih singkat dibanding kayu keras']
        ]],
        ['Musik & Seni Pertunjukan', [
            ['Notasi Angka Musik', 'sistem notasi angka memakai simbol 1 sampai 7 untuk menuliskan tinggi nada dalam partitur'],
            ['Gamelan Pentatonis', 'perangkat gamelan Jawa umumnya memakai dua laras nada utama yakni slendro dan pelog'],
            ['Pementasan Teater Kelas', 'naskah drama panggung memuat dialog tokoh sekaligus petunjuk latar dan gerak laku'],
            ['Latihan Pernapasan Vokal', 'teknik pernapasan diafragma membantu penyanyi mengendalikan napas pada nada panjang'],
            ['Festival Film Pendek', 'durasi penayangan film pendek dalam perlombaan pelajar umumnya dibatasi beberapa menit'],
            ['Pameran Karya Rupa', 'katalog pameran mencantumkan judul karya, ukuran media, tahun pembuatan, dan nama perupa'],
            ['Hak Royalti Musisi', 'pemutaran rekaman lagu komersial di ruang usaha publik diatur melalui lisensi lembaga pengelola royalti']
        ]],
        ['Kesehatan Mental', [
            ['Jurnal Ekspresif Harian', 'menuliskan pikiran harian di buku catatan membantu seseorang memetakan pemicu stresnya'],
            ['Manajemen Beban Tugas', 'memecah tugas besar menjadi daftar langkah kecil membantu mengurangi penundaan kerja'],
            ['Layanan Konseling Sekolah', 'guru bimbingan konseling menyediakan ruang konsultasi rahasia bagi siswa di sekolah'],
            ['Dampak Kurang Istirahat', 'penelitian medis mengaitkan kurang tidur berkepanjangan dengan penurunan fokus perhatian'],
            ['Hubungan Sosial Sehat', 'dukungan teman sebaya yang positif berperan menjaga kestabilan emosi masa remaja'],
            ['Teknik Napas Dalam', 'pola tarikan dan embusan napas lambat membantu menurunkan ketegangan respons stres tubuh'],
            ['Pembatasan Paparan Berita', 'jeda berkala dari arus kabar negatif membantu meredakan kelelahan mental pembaca']
        ]],
        ['Bonus Demografi', [
            ['Struktur Penduduk Produktif', 'kelompok penduduk usia produktif dalam statistik demografi berada pada rentang usia 15 hingga 64 tahun'],
            ['Pendidikan Vokasi SMK', 'kurikulum sekolah menengah kejuruan memadukan teori kelas dengan praktik kerja di industri'],
            ['Pelatihan Kerja Daerah', 'balai latihan kerja menyediakan sertifikasi keterampilan teknis bagi lulusan usia muda'],
            ['Partisipasi Angkatan Kerja', 'BPS merilis laporan tahunan mengenai persentase penduduk bekerja di sektor formal dan informal'],
            ['Kewirausahaan Muda', 'inkubator bisnis kampus mendampingi mahasiswa mengembangkan rintisan usaha berbasis riset'],
            ['Keterampilan Abad ke-21', 'empat kecakapan utama pendidikan modern meliputi berpikir kritis, kreatif, komunikasi, dan kolaborasi'],
            ['Mobilitas Pendidikan Tinggi', 'program beasiswa pemerintah maupun swasta membuka akses kuliah lintas wilayah bagi pelajar berprestasi']
        ]],
        ['Keamanan Siber', [
            ['Kombinasi Sandi Kuat', 'kata sandi panjang yang menggabungkan huruf, angka, dan simbol lebih sulit ditebak program otomatis'],
            ['Pembaruan Sistem Operasi', 'tambalan keamanan perangkat lunak dirilis untuk menutup celah kerentanan yang baru ditemukan'],
            ['Enkripsi Ujung-ke-Ujung', 'pesan terenkripsi hanya dapat dibaca oleh perangkat pengirim dan perangkat penerima tujuan'],
            ['Wi-Fi Publik Terbuka', 'jaringan nirkabel umum tanpa kata sandi rentan disadap apabila mengakses layanan tanpa enkripsi'],
            ['Hak Akses Aplikasi', 'izin kamera dan mikrofon pada ponsel dapat dikelola melalui menu pengaturan privasi pengguna'],
            ['Rekayasa Sosial Daring', 'pelaku penipuan siber sering menyamar sebagai pihak resmi untuk meminta kode verifikasi pribadi'],
            ['Backup Offline Berkala', 'menyimpan salinan berkas penting pada media eksternal melindungi data dari serangan ransomware']
        ]],
        ['Hukum & Lalu Lintas', [
            ['Helm Berstandar SNI', 'kewajiban mengenakan helm berstandar nasional bagi pengendara motor tercantum dalam UU Lalu Lintas'],
            ['Marka Zebra Cross', 'garis putih melintang di persimpangan jalan merupakan lintasan resmi penyeberangan pejalan kaki'],
            ['Batas Kecepatan Lingkungan', 'rambu pembatasan kecepatan dipasang di zona sekolah untuk menjaga keselamatan pelajar menyeberang'],
            ['Surat Izin Mengemudi', 'syarat usia minimal pemohon SIM di Indonesia diatur jelas oleh peraturan kepolisian'],
            ['Sabuk Pengaman Mobil', 'penggunaan sabuk keselamatan di kursi depan kendaraan roda empat diwajibkan oleh peraturan lalu lintas'],
            ['Jalur Darurat Bahu Jalan', 'lajur tepi jalan tol diperuntukkan khusus bagi kendaraan mogok atau kendaraan darurat'],
            ['Lampu Penunjuk Arah', 'menyalakan lampu sein sebelum berbelok memberi sinyal visual bagi pengendara di belakang']
        ]]
    ];

    var FAKTA_BINGKAI = [
        function (d, p) { return 'Dalam kajian ' + d + ', tercatat secara objektif bahwa ' + p + '.'; },
        function (d, p) { return 'Menurut arsip dan rujukan bidang ' + d + ', ' + p + '.'; },
        function (d, p) { return 'Berdasarkan fakta yang dapat diverifikasi pada sektor ' + d + ', ' + p + '.'; },
        function (d, p) { return 'Secara faktual dalam pengamatan ' + d + ', diketahui bahwa ' + p + '.'; },
        function (d, p) { return 'Catatan resmi terkait topik ' + d + ' menunjukkan bahwa ' + p + '.'; },
        function (d, p) { return 'Dalam literatur terverifikasi mengenai ' + d + ', tercantum bahwa ' + p + '.'; },
        function (d, p) { return 'Data lapangan di ranah ' + d + ' membuktikan kenyataan bahwa ' + p + '.'; }
    ];

    // 25 bidang x 7 isu opini = 175 item; x 7 penanda opini = 1.225 Opini unik
    var OPINI_MATRIX = [
        ['Pendidikan & Literasi', [
            ['pengadaan pojok baca santai di setiap selasar sekolah', 'membuat siswa lebih akrab dengan buku'],
            ['pemberian tugas menulis esai singkat bertema kehidupan remaja setiap pekan', 'lebih melatih nalar kritis'],
            ['pengurangan beban hafalan definisi demi memperbanyak diskusi terbuka di kelas', 'terasa lebih bermakna'],
            ['penghapusan hukuman fisik maupun tugas menyalin halaman buku', 'kurang relevan di era modern'],
            ['penambahan porsi praktik berbicara di depan forum sejak kelas VII', 'membangun mental percaya diri'],
            ['penilaian portofolio karya kreatif di samping ujian tertulis akhir semester', 'lebih adil menilai kemampuan'],
            ['penyelenggaraan festival literasi antar-kelas setiap akhir tahun ajaran', 'memicu semangat berkarya']
        ]],
        ['Teknologi & AI', [
            ['pelatihan etika penggunaan AI sejak bangku sekolah menengah pertama', 'mencegah ketergantungan instan'],
            ['pembuatan aturan jelas agar gawai hanya dibuka pada sesi riset terpandu', 'menjaga fokus siswa'],
            ['pemanfaatan papan tulis interaktif di ruang belajar reguler', 'menghadirkan suasana kelas lebih hidup'],
            ['pembelajaran pemrograman dasar berbasis proyek permainan edukatif', 'terasa lebih seru bagi pemula'],
            ['pengawasan ketat orang tua terhadap durasi layar remaja pada malam hari', 'sangat mendesak diterapkan'],
            ['penggunaan buku teks digital ringan ketimbang tas sekolah penuh buku tebal', 'jauh lebih nyaman dibawa'],
            ['pelibatan siswa membuat konten edukasi pendek yang positif di portal sekolah', 'menyalurkan kreativitas teknologi']
        ]],
        ['Lingkungan & Iklim', [
            ['penerapan larangan plastik sekali pakai di seluruh kantin pelajar', 'langkah berani menyelamatkan bumi'],
            ['kewajiban membawa wadah makan sendiri bagi seluruh peserta acara sekolah', 'patut dicontoh setiap lembaga'],
            ['penanaman pohon rindang minimal dua batang per siswa baru setiap tahun', 'memberi warisan sejuk jangka panjang'],
            ['pengolahan sampah organik kantin menjadi pupuk kompos kebun kelas', 'mengajarkan kepedulian nyata'],
            ['pemberian penghargaan kelas terbersih yang diumumkan setiap upacara Senin', 'memupuk kebiasaan menjaga lingkungan'],
            ['penghentian pembakaran sampah daun kering di sudut halaman sekolah', 'demi kesehatan napas warga'],
            ['penyediaan stasiun isi ulang air minum gratis di tiap koridor sekolah', 'efektif memangkas botol plastik']
        ]],
        ['Kesehatan Remaja', [
            ['penjadwalan jam masuk sekolah sedikit lebih siang di kota padat lalu lintas', 'membantu remaja cukup istirahat'],
            ['penyediaan menu sarapan bergizi terjangkau di koperasi sebelum bel pertama', 'mencegah siswa lemas di kelas'],
            ['pengurangan porsi minuman sangat manis dan pewarna mencolok di kantin', 'melindungi kesehatan jangka panjang'],
            ['penambahan variasi olahraga permainan tradisional saat pelajaran jasmani', 'terlihat lebih akrab dan menyenangkan'],
            ['edukasi bahaya kurang tidur akibat bermain gim sampai dini hari', 'perlu dikemas lebih menarik'],
            ['pemeriksaan postur duduk dan jarak baca secara berkala bagi pelajar', 'mencegah keluhan mata sejak dini'],
            ['pembiasaan peregangan ringan selama dua menit di pergantian jam pelajaran', 'menyegarkan konsentrasi siswa']
        ]],
        ['Transportasi Publik', [
            ['perluasan layanan bus sekolah gratis menjangkau permukiman pinggiran kota', 'mengurangi kemacetan pagi hari'],
            ['pembangunan jalur sepeda aman yang terpisah dari kendaraan bermotor cepat', 'membuat pelajar berani bersepeda'],
            ['pemberian tarif khusus pelajar yang sangat murah pada kereta dan bus kota', 'meringankan ongkos keluarga'],
            ['penataan zona bebas parkir motor tepat di depan gerbang masuk sekolah', 'menghindari kesemrawutan jam pulang'],
            ['penambahan rambu peringatan dan pengaman penyeberangan di jalan depan sekolah', 'sangat mendesak demi keselamatan'],
            ['penyatuan kartu pembayaran angkutan umum ke dalam kartu pelajar digital', 'jauh lebih praktis digunakan'],
            ['kampanye berjalan kaki bersama untuk siswa yang rumahnya berjarak dekat', 'lebih menyehatkan tubuh dan akrab']
        ]],
        ['Ekonomi Kreatif & UMKM', [
            ['pembukaan bazar produk karya siswa saat hari pembagian rapor sekolah', 'melatih jiwa wirausaha muda'],
            ['pendampingan pengemasan produk pangan lokal agar tampil lebih modern', 'meningkatkan daya tarik pembeli'],
            ['pelatihan fotografi produk memakai kamera ponsel bagi pelaku usaha pemula', 'lebih hemat biaya dan efektif'],
            ['penggunaan bahan baku lokal Nusantara dalam produk suvenir wisata daerah', 'memperkuat kebanggaan produk sendiri'],
            ['penyediaan etalase khusus kerajinan daerah di ruang tunggu terminal dan stasiun', 'memperluas promosi UMKM'],
            ['edukasi pembukuan keuangan digital sederhana untuk pedagang pasar tradisional', 'membuat usaha lebih tertib'],
            ['penyelenggaraan lomba desain kemasan kreatif tingkat pelajar se-kabupaten', 'melahirkan banyak ide segar']
        ]],
        ['Budaya & Bahasa Daerah', [
            ['penggunaan kalimat pembuka berbahasa daerah pada acara kesenian sekolah', 'terdengar lebih hangat dan berakar'],
            ['penggarapan ulang cerita rakyat daerah menjadi komik digital interaktif', 'lebih disukai generasi muda'],
            ['pengenalan alat musik tradisional melalui ekstrakurikuler musik lintas genre', 'membuat musik tradisi tetap relevan'],
            ['penyelenggaraan lomba cipta konten video pendek berbahasa ibu antarsekolah', 'cara cerdas merawat bahasa daerah'],
            ['penamaan ruang kelas menggunakan nama tokoh sastra dan pahlawan nasional', 'menginspirasi semangat belajar'],
            ['penambahan koleksi buku terjemahan sastra daerah di rak perpustakaan utama', 'memperkaya wawasan budaya'],
            ['penayangan pertunjukan seni teater tradisi di ruang publik akhir pekan', 'menghidupkan kembali apresiasi warga']
        ]],
        ['Media Sosial & Etika Digital', [
            ['pembiasaan jeda berpikir selama satu menit sebelum menulis komentar kritik', 'mencegah pertengkaran sia-sia'],
            ['penghapusan akun anonim penyebar ujaran kebencian oleh pengelola platform', 'menciptakan ruang internet yang sehat'],
            ['pengajaran teknik memeriksa keaslian foto berita di mata pelajaran literasi', 'membentengi siswa dari kabar palsu'],
            ['pengurangan pamer kehidupan pribadi berlebihan oleh remaja di media sosial', 'lebih menjaga keamanan diri'],
            ['pembuatan kontrak etika penggunaan grup obrolan kelas sejak awal tahun ajaran', 'menjaga ketertiban komunikasi'],
            ['pengutamaan bahasa Indonesia baku yang santun ketika menyampaikan aspirasi publik', 'membuat pesan lebih dihargai'],
            ['pembatasan waktu mengakses video singkat hiburan saat hari aktif sekolah', 'mengurangi kebiasaan menunda tugas']
        ]],
        ['Energi Terbarukan', [
            ['pemasangan atap panel surya secara bertahap di gedung sekolah negeri dan swasta', 'investasi masa depan yang cermat'],
            ['pembangunan contoh miniatur turbin angin sebagai alat peraga praktikum IPA', 'membuat konsep energi mudah dipahami'],
            ['pengegasan aturan mematikan pendingin ruangan serta lampu kelas saat kosong', 'kebiasaan hemat energi paling sederhana'],
            ['pemberian insentif lebih besar bagi penggunaan kendaraan listrik angkutan umum', 'mempercepat udara kota lebih bersih'],
            ['pelibatan siswa dalam lomba inovasi alat hemat energi berbahan sederhana', 'menumbuhkan peneliti muda'],
            ['penggunaan rancangan bangunan sekolah dengan ventilasi udara alami maksimal', 'membuat kelas sejuk tanpa boros listrik'],
            ['kampanye penghematan pemakaian air bersih dan listrik melalui poster buatan siswa', 'lebih menyentuh kesadaran bersama']
        ]],
        ['Ketahanan Pangan', [
            ['pemanfaatan pekarangan kosong belakang sekolah menjadi kebun hidroponik pelajar', 'menjadi sarana belajar hidup nyata'],
            ['kampanye menghabiskan makanan tanpa menyisakan nasi di piring makan siang', 'menumbuhkan rasa syukur dan peduli'],
            ['pengenalan olahan pangan lokal berbahan sagu dan ubi dalam menu bazar kelas', 'memperkaya selera kuliner sehat'],
            ['pelatihan budidaya tanaman cabai dan tomat dalam pot di rumah masing-masing', 'kegiatan produktif yang menyenangkan'],
            ['pengawasan higienitas penjual jajanan tradisional oleh tim UKS sekolah setiap bulan', 'memberi rasa aman bagi orang tua'],
            ['pengurangan pemakaian minyak goreng berulang pada jajanan di sekitar kawasan pelajar', 'sangat mendesak demi kesehatan'],
            ['penyelenggaraan hari pangan sehat dengan bekal masakan rumah bersama wali kelas', 'mempererat kehangatan kelas']
        ]],
        ['Olahraga & Kebugaran', [
            ['pelaksanaan senam irama ceria bersama seluruh warga sekolah tiap Jumat pagi', 'membangun semangat kebersamaan'],
            ['pembukaan akses lapangan olahraga sekolah bagi warga sekitar di sore hari teratur', 'memaksimalkan manfaat fasilitas umum'],
            ['penyelenggaraan turnamen persahabatan antarkelas tanpa mengutamakan gengsi menang', 'mengajarkan sportivitas sejati'],
            ['pemberian waktu pendinginan memadai sebelum siswa berganti ke pelajaran kelas', 'mencegah siswa belajar sambil kepanasan'],
            ['pengadaan tempat parkir sepeda yang teduh serta aman di halaman depan sekolah', 'mendorong kebiasaan bersepeda ke sekolah'],
            ['penyediaan air minum bersih gratis di sisi lapangan olahraga saat jam praktik', 'melindungi pelajar dari dehidrasi'],
            ['penambahan jalur lari santai berpelindung pohon di taman lingkungan warga', 'membuat warga lebih rajin bergerak']
        ]],
        ['Tata Kota & Ruang Hijau', [
            ['perluasan taman baca terbuka yang teduh dan ramah anak di setiap kelurahan', 'membuat kota terasa lebih manusiawi'],
            ['pembatasan pemasangan baliho raksasa yang menutupi pandangan pepohonan kota', 'memperindah wajah ruang publik'],
            ['pembuatan lubang biopori di setiap sudut halaman sekolah dan kantor publik', 'solusi cerdas mencegah genangan air'],
            ['penataan kabel udara ke saluran bawah tanah secara bertahap di ruas utama kota', 'menjadikan pemandangan jauh lebih rapi'],
            ['penambahan kursi taman dan tempat sampah terpilah di sepanjang jalur pejalan kaki', 'meningkatkan kenyamanan berjalan kaki'],
            ['penghijauan atap bangunan perkotaan sebagai taman mini peredam suhu panas', 'ide arsitektur kota yang menarik'],
            ['penjagaan akses jalur keluar darurat trotoar bebas dari parkir liar kendaraan', 'menghormati hak pejalan kaki']
        ]],
        ['Keuangan Pelajar', [
            ['pengajaran kebiasaan mencatat pengeluaran jajan harian sejak jenjang SMP', 'melatih kesadaran finansial sejak dini'],
            ['penerapan batas belanja mingguan pada dompet digital pelajar agar tidak boros', 'mencegah kebiasaan impulsif'],
            ['pembukaan program menabung receh kolektif untuk kas kegiatan sosial kelas', 'menumbuhkan rasa ringan tangan'],
            ['pengenalan perbedaan kebutuhan dan keinginan lewat simulasi anggaran keluarga', 'lebih mudah dipahami pelajar'],
            ['pelarangan tegas promosi pinjaman daring di aplikasi hiburan remaja', 'melindungi generasi muda dari jeratan utang'],
            ['penghargaan bagi siswa yang konsisten menabung di koperasi selama satu semester', 'meningkatkan motivasi hidup hemat'],
            ['edukasi mengenali tautan penipuan hadiah palsu di grup pesan siswa', 'mencegah kerugian keluarga akibat phishing']
        ]],
        ['Sains & Antariksa', [
            ['penyelenggaraan malam pengamatan bulan dan bintang menggunakan teleskop portabel sekolah', 'pengalaman sains paling mengesankan'],
            ['pengadaan pameran eksperimen fisika dan kimia sederhana di aula terbuka sekolah', 'menghilangkan kesan sains itu menakutkan'],
            ['pembuatan pojok informasi fakta antariksa bergambar menarik di lorong laboratorium', 'memancing rasa ingin tahu siswa'],
            ['pelibatan pelajar dalam klub astronomi amatir tingkat daerah saat gerhana berlangsung', 'melahirkan ketertarikan riset ilmiah'],
            ['penayangan film dokumenter eksplorasi ruang angkasa dilanjutkan diskusi tanya-jawab', 'membuat jam pelajaran terasa cepat'],
            ['penggunaan simulasi interaktif tata surya dibandingkan sekadar menghafal urutan planet', 'jauh lebih mudah membayangkan konsep'],
            ['kunjungan belajar rutin pelajar ke planetarium atau observatorium daerah terdekat', 'memberi inspirasi karier peneliti']
        ]],
        ['Kelautan & Perikanan', [
            ['kegiatan bersih pantai dan pemilahan sampah plastik pesisir oleh pelajar relawan', 'aksi nyata mencintai laut Indonesia'],
            ['pengenalan kuliner ikan laut bergizi tinggi dalam menu makan sehat anak sekolah', 'memperbaiki asupan protein remaja'],
            ['pengetatan sanksi terhadap pembuangan limbah cair langsung ke sungai menuju laut', 'wajib ditegakkan tanpa kompromi'],
            ['pengajaran pengetahuan ekosistem terumbu karang dalam muatan lokal daerah pesisir', 'menumbuhkan rasa memiliki wilayah laut'],
            ['pembuatan kampanye visual menjaga kelestarian penyu dan biota laut langka', 'menggugah simpati masyarakat luas'],
            ['dukungan pemasaran langsung hasil olahan nelayan melalui lokapasar digital bersih', 'membantu kesejahteraan pesisir'],
            ['penanaman bibit mangrove bersama komunitas pesisir pada peringatan hari lingkungan', 'benteng alami terbaik bagi pantai']
        ]],
        ['Pariwisata Berkelanjutan', [
            ['pembatasan kuota jumlah pengunjung harian di situs bersejarah agar tidak padat', 'menjaga kenyamanan serta kelestarian situs'],
            ['pemberlakuan denda tegas bagi wisatawan yang mencoret batu candi atau tebing alam', 'memberi efek jera yang diperlukan'],
            ['pelatihan bahasa Inggris percakapan ramah bagi pemandu muda di desa wisata', 'meningkatkan mutu layanan pengunjung'],
            ['promosi wisata edukasi sejarah dan kuliner lokal ketimbang sekadar tempat swafoto', 'memberi pengalaman berkunjung lebih bermakna'],
            ['penyediaan pemandu informasi bersertifikat di museum kota dengan narasi bercerita hidup', 'membuat kunjungan museum jauh lebih seru'],
            ['pemasangan papan petunjuk rute wisata yang seragam dan mudah terbaca di simpang jalan', 'memudahkan pelancong mandiri'],
            ['pelibatan pelajar menjadi duta kebersihan tempat wisata saat musim liburan tiba', 'melatih tanggung jawab sosial pemuda']
        ]],
        ['Demokrasi & OSIS', [
            ['penyelenggaraan debat terbuka calon ketua OSIS yang fokus pada program kerja nyata', 'mendidik pemilih menjadi lebih kritis'],
            ['pelibatan perwakilan kelas dalam penyusunan tata tertib sekolah setiap awal tahun', 'menumbuhkan rasa memiliki aturan bersama'],
            ['penyediaan kotak maupun formulir aspirasi siswa yang ditanggapi rutin tiap bulan', 'menyalurkan keluhan dengan cara santun'],
            ['pemberian kesempatan setara bagi siswa pendiam untuk menyampaikan usul lewat tulisan', 'membuat musyawarah lebih adil'],
            ['transparansi laporan dana kegiatan pentas dan lomba di papan pengumuman sekolah', 'membangun kepercayaan antarwarga sekolah'],
            ['pembiasaan menghargai pendapat berbeda tanpa menyoraki pembicara di forum sekolah', 'cermin kematangan berdemokrasi'],
            ['evaluasi terbuka terhadap program kerja OSIS menjelang akhir masa kepengurusan', 'warisan tradisi kepemimpinan yang sehat']
        ]],
        ['Kebencanaan & Mitigasi', [
            ['pelaksanaan latihan simulasi evakuasi gempa di sekolah minimal dua kali setiap semester', 'membentuk reflek keselamatan yang sigap'],
            ['pemeriksaan ulang kondisi plafon ruang kelas dan lemari tinggi sebelum musim hujan', 'langkah pencegahan paling bijak'],
            ['penyiapan tas siaga berisi perlengkapan dasar di rumah masing-masing keluarga', 'sikap waspada yang patut ditiru'],
            ['pemasangan denah jalur keluar evakuasi berwarna cerah yang mudah dipahami siswa', 'sangat membantu saat kondisi darurat'],
            ['pelatihan pertolongan pertama dasar bagi seluruh pengurus organisasi dan PMR siswa', 'bekal keterampilan hidup yang amat berharga'],
            ['penjagaan kebersihan selokan kampung bersama warga sebelum puncak musim penghujan', 'mencegah luapan banjir lingkungan'],
            ['edukasi mengenali kabar palsu mengenai ramalan waktu gempa di aplikasi pesan instan', 'menghindari kepanikan tidak perlu']
        ]],
        ['Pertanian Modern', [
            ['pengenalan teknologi sensor kelembapan tanah sederhana di kegiatan ekstrakurikuler IPA', 'menunjukkan wajah pertanian modern yang keren'],
            ['dukungan lebih besar bagi anak muda desa yang merintis usaha pangan terpadu', 'mengamankan masa depan pangan bangsa'],
            ['pengurangan penggunaan pestisida kimia berlebihan menuju pengendalian hama terpadu', 'lebih aman bagi konsumen dan tanah'],
            ['penyelenggaraan pasar tani langsung di ruang terbuka kota setiap hari Minggu pagi', 'menguntungkan petani maupun pembeli'],
            ['pemanfaatan kotoran ternak menjadi pupuk padat bernilai ekonomi oleh kelompok pelajar', 'contoh ekonomi sirkular yang cerdas'],
            ['pengembangan varietas tanaman pangan lokal tahan kekeringan menghadapi perubahan iklim', 'langkah strategis yang harus diprioritaskan'],
            ['kunjungan belajar siswa kota ke kebun pertanian terpadu di desa terdekat', 'menumbuhkan penghargaan terhadap kerja petani']
        ]],
        ['Arsitektur & Heritage', [
            ['pemugaran bangunan stasiun dan gedung bersejarah tanpa mengubah ciri arsitektur aslinya', 'menjaga memori kolektif kota'],
            ['pemanfaatan gedung tua terawat sebagai ruang pamer seni dan pusat baca anak muda', 'menghidupkan kembali kawasan lama'],
            ['penerapan desain ruang kelas ramah difabel dengan jalur landai nyaman di seluruh sekolah', 'wujud keadilan fasilitas belajar'],
            ['penggunaan bahan bangunan lokal hemat energi dalam pembangunan gedung publik baru', 'selaras dengan iklim tropis Indonesia'],
            ['pendokumentasian kisah bangunan bersejarah setempat dalam proyek pelajaran Sejarah siswa', 'menghubungkan masa lalu dan masa kini'],
            ['penataan papan nama toko di kawasan kota lama dengan tipografi klasik serasi', 'membuat kawasan lebih estetik dan tertib'],
            ['pengadaan tur jalan kaki mengenal arsitektur sejarah kota bagi pelajar akhir pekan', 'cara menyenangkan mencintai kota']
        ]],
        ['Musik & Seni Pertunjukan', [
            ['penyediaan ruang latihan kedap suara sederhana bagi kelompok musik siswa di sekolah', 'menyalurkan bakat positif tanpa bising'],
            ['pementasan drama pendek bertema teks argumentasi pada bulan bahasa tahunan', 'menyatukan nalar dan ekspresi seni'],
            ['pengenalan apresiasi musik klasik maupun daerah sebelum belajar seni berkarya', 'memperluas cakrawala rasa pelajar'],
            ['penyelenggaraan panggung akustik santai di halaman saat waktu istirahat hari Jumat', 'mencairkan kejenuhan belajar mingguan'],
            ['penghargaan setara bagi juara lomba seni pertunjukan dan juara olimpiade sains', 'menghargai keragaman kecerdasan siswa'],
            ['kolaborasi antara tim teater, paduan suara, dan tim tata cahaya siswa dalam satu pentas', 'melatih kerja tim lintas bakat'],
            ['penyiaran rekaman pementasan karya seni siswa di kanal resmi dokumentasi sekolah', 'mengarsipkan prestasi kreatif pelajar']
        ]],
        ['Kesehatan Mental', [
            ['penyediaan sudut tenang di lingkungan sekolah untuk membantu siswa meredakan cemas', 'bentuk kepedulian nyata terhadap jiwa'],
            ['pengurangan budaya membanding-bandingkan nilai akademik antarsiswa di depan umum', 'membangun iklim kelas lebih sehat'],
            ['pelatihan keterampilan menjadi pendengar yang baik tanpa langsung menghakimi teman', 'kunci mencegah kesepian di sekolah'],
            ['penjadwalan tenggat pengumpulan tugas besar agar tidak menumpuk di hari yang sama', 'sangat membantu keseimbangan belajar'],
            ['pembiasaan jeda istirahat penuh tanpa menatap layar gawai setelah pulang sekolah', 'menjaga kesegaran pikiran remaja'],
            ['penghapusan stigma negatif terhadap siswa yang datang berkonsultasi ke guru BK', 'sangat penting demi keberanian bercerita'],
            ['pengadaan sesi refleksi santai di akhir semester untuk mengapresiasi usaha diri sendiri', 'menumbuhkan rasa berharga yang sehat']
        ]],
        ['Bonus Demografi', [
            ['penyelarasan kurikulum kejuruan secara lebih erat dengan kebutuhan industri hijau masa depan', 'menyiapkan lulusan siap kerja'],
            ['pemberian ruang magang terstruktur bagi pelajar sebelum lulus dari jenjang menengah', 'memberi gambaran nyata dunia kerja'],
            ['penguatan kemampuan berbahasa Indonesia tepat dan bahasa asing aktif bagi generasi muda', 'bekal bersaing di tingkat global'],
            ['dorongan bagi remaja menguasai keterampilan berpikir analitis di samping hafalan teknis', 'modal penting menghadapi perubahan profesi'],
            ['pemerataan akses pelatihan teknologi kreatif hingga ke sekolah daerah terpencil', 'mencegah kesenjangan keterampilan antardaerah'],
            ['penanaman etos kerja disiplin, jujur, dan tangguh melalui proyek kelompok nyata', 'nilai karakter paling menentukan'],
            ['penciptaan lebih banyak program beasiswa riset dan inovasi sejak tingkat pelajar', 'merawat talenta muda berpotensi']
        ]],
        ['Keamanan Siber', [
            ['penggunaan pengelola kata sandi tepercaya dibanding memakai sandi sama untuk semua akun', 'jauh lebih aman dari pembobolan'],
            ['penyelenggaraan simulasi mengenali pesan penipuan daring di pelajaran informatika', 'melatih kewaspadaan digital siswa'],
            ['penonaktifan fitur unduh otomatis berkas mencurigakan di aplikasi pesan sekolah', 'mengurangi risiko serangan perangkat lunak'],
            ['edukasi rutin kepada orang tua murid tentang modus penipuan berkedok tagihan sekolah', 'sangat dibutuhkan masyarakat saat ini'],
            ['pemeriksaan ulang izin akses kamera pada aplikasi hiburan yang baru diunduh remaja', 'kebiasaan bijak menjaga privasi'],
            ['pembentukan tim kecil duta keamanan digital di setiap sekolah menengah', 'menularkan kesadaran aman siber antarteman'],
            ['penggunaan alamat surel khusus untuk mendaftar forum umum berbeda dari akun utama', 'memudahkan menyaring pesan penipuan']
        ]],
        ['Hukum & Lalu Lintas', [
            ['penegakan aturan wajib turun dan menuntun sepeda motor tanpa pelindung bagi pelajar di bawah umur', 'demi keselamatan nyawa di jalan'],
            ['pemberian edukasi rambu lalu lintas praktis bersama polisi sahabat anak sejak SD/SMP', 'membentuk kesadaran tertib sejak muda'],
            ['pemasangan kamera pengawas ketertiban di persimpangan rawan dekat kawasan pelajar', 'mendorong kepatuhan tanpa petugas jaga'],
            ['pengaturan jam antar-jemput kendaraan orang tua agar tidak memakan separuh badan jalan', 'membuat lalu lintas depan sekolah lancar'],
            ['pemberian penghargaan sekolah paling tertib berlalu lintas tingkat kabupaten setiap tahun', 'memotivasi disiplin warga sekolah'],
            ['penegasan larangan memakai knalpot bising di seluruh lingkungan pendidikan dan permukiman', 'menjaga ketenangan warga belajar'],
            ['penyediaan jembatan penyeberangan atau petugas penyeberang di jalan arteri depan sekolah', 'melindungi pelajar saat jam ramai']
        ]]
    ];

    var OPINI_BINGKAI = [
        function (d, isu, alas) { return 'Seharusnya dalam bidang ' + lowTitle(d) + ', ' + isu + ' segera dijalankan karena dinilai ' + alas + '.'; },
        function (d, isu, alas) { return 'Menurut banyak pihak, ' + isu + ' merupakan cara paling efektif untuk membenahi ' + lowTitle(d) + ' sebab ' + alas + '.'; },
        function (d, isu, alas) { return 'Sebaiknya ' + isu + ' diprioritaskan mulai tahun ini karena dianggap ' + alas + '.'; },
        function (d, isu, alas) { return 'Idealnya, ' + isu + ' wajib diperluas di ranah ' + lowTitle(d) + ' karena diyakini ' + alas + '.'; },
        function (d, isu, alas) { return 'Secara pribadi, penulis menilai bahwa ' + isu + ' jauh lebih menarik dan ' + alas + '.'; },
        function (d, isu, alas) { return 'Rasanya sangat bijak apabila ' + isu + ' segera diterapkan supaya lebih baik dan ' + alas + '.'; },
        function (d, isu, alas) { return 'Banyak pengamat ' + lowTitle(d) + ' memperkirakan ' + isu + ' akan terasa paling tepat sebab ' + alas + '.'; }
    ];

    /* =====================================================================
       3. MATRIKS SEMANTIK STRUKTUR TEKS ARGUMENTASI (2.460 + 40 = 2.500)
       ===================================================================== */
    // 25 bidang x 6 topik = 150 topik; x 6 bingkai = 900 per peran -> dipotong rapi 820 per peran = 2.460
    var STRUKTUR_TOPICS = [
        // 1. Pendidikan & Literasi
        ['pembiasaan literasi 15 menit di kelas', 'sekolah perlu menjaga kebiasaan membaca terstruktur setiap pagi', 'siswa yang membaca rutin memiliki kosakata lebih kaya untuk merangkai alasan', 'keterampilan menulis teks argumentasi meningkat nyata', 'kebiasaan membaca harian layak dipertahankan sebagai budaya utama sekolah'],
        ['penambahan pojok baca interaktif di koridor', 'setiap koridor ruang kelas sebaiknya dilengkapi rak buku mini yang mudah dijangkau', 'akses buku di waktu jeda mendorong siswa memilih bacaan bermutu ketimbang gawai', 'suasana sekolah menjadi lebih akrab dengan literasi', 'penyediaan buku di ruang gerak harian siswa terbukti efektif menumbuhkan minat baca'],
        ['pembelajaran menulis berbasis masalah nyata', 'tugas mengarang di kelas sebaiknya selalu berangkat dari persoalan nyata lingkungan sekitar', 'mengangkat isu sehari-hari memudahkan siswa mengamati bukti empiris secara langsung', 'tulisan siswa menjadi tajam dan tidak sekadar menyalin definisi', 'pendekatan kontekstual merupakan kunci menjadikan pelajaran menulis lebih bermakna'],
        ['evaluasi rutin tata bahasa pada tugas digital', 'kemampuan menyunting ejaan harus tetap dinilai pada karya tulis digital siswa', 'ketelitian ejaan dan konjungsi menjaga kejernihan maksud pendapat agar tidak disalahpahami', 'kualitas komunikasi akademik pelajar terjaga konsisten', 'ketepatan kaidah kebahasaan tetap menjadi fondasi utama tulisan argumentatif'],
        ['kegiatan bedah tajuk rencana media massa', 'guru perlu mengajak siswa rutin membedah opini surat kabar sebagai bahan diskusi', 'membaca artikel tajuk rencana melatih siswa membedakan klaim tesis dan data pendukung', 'kepekaan kritis remaja terhadap berita harian semakin terasah', 'pembelajaran melalui tajuk berita aktual layak diintegrasikan dalam kelas bahasa'],
        ['penambahan koleksi buku nonfiksi populer', 'perpustakaan sekolah harus menyeimbangkan koleksi hiburan dengan buku sains serta sejarah populer', 'gaya bahasa buku nonfiksi populer menjembatani pelajar menuju bacaan ilmiah analitis', 'siswa tidak merasa terintimidasi saat memulai bacaan berbobot', 'pengadaan nonfiksi ramah remaja memperluas cakrawala bernalar pelajar'],

        // 2. Teknologi & AI
        ['pemanfaatan kecerdasan buatan sebagai mitra umpan balik', 'AI sebaiknya diposisikan sebagai penilai struktur logika, bukan pengganti penulis utama', 'ketika siswa menulis draf sendiri lalu meminta catatan perbaikan alur, otak tetap aktif bernalar', 'kemandirian berpikir dan mutu suntingan berkembang bersamaan', 'pendekatan kolaborasi etis dengan teknologi adalah jalan tengah paling mendidik'],
        ['pengaturan waktu penggunaan tablet di ruang kelas', 'pemakaian tablet dalam pembelajaran wajib mengikuti sesi fokus yang ditetapkan guru', 'pembatasan notifikasi dan aplikasi hiburan selama jam pelajaran mencegah pembelahan perhatian', 'daya serap penjelasan materi meningkat signifikan', 'kedisiplinan teknis menjadi syarat mutlak agar teknologi kelas tidak menjadi distraksi'],
        ['verifikasi kata sandi dan keamanan akun belajar', 'setiap akun pembelajaran siswa perlu diaktifkan pengamanan verifikasi dua langkah sejak awal', 'perlindungan berlapis mencegah pencurian identitas akademik oleh pihak tidak bertanggung jawab', 'arsip nilai dan karya siswa tersimpan lebih aman', 'standar keamanan siber wajib menjadi bagian dari tata kelola sekolah digital'],
        ['keseimbangan media buku cetak dan layar digital', 'bahan ajar cetak untuk bacaan panjang tetap perlu berdampingan dengan sumber digital interaktif', 'membaca teks panjang di kertas mengurangi kelelahan mata sekaligus mempermudah pemetaan argumen', 'pemahaman bacaan mendalam tercapai lebih optimal', 'kombinasi media cetak dan digital memberikan keunggulan ganda bagi pelajar'],
        ['pelatihan mengenali gambar dan suara rekayasa AI', 'literasi media modern harus mencakup keterampilan mendeteksi konten rekayasa digital sintetis', 'tanpa bekal mengenali kejanggalan metadata dan konteks visual, remaja mudah tertipu berita manipulatif', 'kepercayaan membabi buta terhadap hoaks visual dapat ditekan', 'edukasi verifikasi konten rekayasa menjadi benteng kritis generasi digital'],
        ['pengarsipan materi sekolah yang ramah akses luring', 'platform belajar siswa sebaiknya menyediakan salinan ringkas yang tetap bisa dibuka saat jaringan lemah', 'kondisi koneksi internet antarwilayah tidak selalu stabil di jam belajar rumah', 'pemerataan akses materi tetap terjaga tanpa terhambat sinyal', 'dukungan akses luring adalah langkah inklusif yang patut diterapkan di aplikasi edukasi'],

        // 3. Lingkungan & Iklim
        ['pengurangan kemasan plastik sekali pakai di kantin', 'kantin sekolah perlu beralih dari kemasan plastik sekali pakai menuju wadah guna ulang bersih', 'lebih dari separuh limbah harian kantin disumbang oleh gelas dan pembungkus plastik tipis', 'volume sampah harian yang dikirim ke tempat pembuangan berkurang drastis', 'gerakan kantin bebas plastik sekali pakai harus menjadi komitmen nyata seluruh warga sekolah'],
        ['pembuatan kompos dari sampah organik taman sekolah', 'dedaunan gugur dan sisa makanan organik sebaiknya diolah langsung menjadi kompos di sudut kebun', 'penguraian terkontrol menghasilkan pupuk penyubur tanaman sekaligus mencegah pembakaran sampah berasap', 'udara lingkungan kelas tetap sehat bebas asap partikulat', 'pengolahan kompos mandiri merupakan solusi ramah lingkungan sekaligus hemat biaya perawatan taman'],
        ['penanaman pohon peneduh di area parkir dan lapangan', 'setiap lahan kosong di tepi halaman sekolah patut dimanfaatkan untuk menanam pohon rindang lokal', 'kanopi pepohonan menyerap radiasi panas permukaan dan menyaring debu jalan raya sekitar', 'suhu siang hari di koridor kelas terasa lebih sejuk alami', 'penghijauan berkesinambungan adalah investasi kenyamanan dan kesehatan warga sekolah'],
        ['pemilahan sampah sejak dari ruang kelas', 'penyediaan tempat sampah terpilah di tiap kelas tidak boleh sekadar pajangan, melainkan wajib dipraktikkan', 'kebiasaan memisahkan sampah kering bernilai jual dan sampah basah mempermudah daur ulang sejak hulu', 'ekosistem bank sampah sekolah dapat berjalan teratur dan produktif', 'disiplin memilah sampah di sumbernya menjadi kunci keberhasilan kebersihan kolektif'],
        ['penghematan air bersih dan pengawasan keran', 'sekolah perlu memasang katup penghemat air serta memeriksa kebocoran pipa secara berkala', 'tetesan kebocoran kecil yang dibiarkan berbulan-bulan membuang ribuan liter air bersih sia-sia', 'pasokan air bersih tetap terjaga aman hingga musim kemarau tiba', 'pengelolaan air yang cermat mencerminkan tanggung jawab ekologis lembaga pendidikan'],
        ['pembangunan lubang resapan biopori di halaman', 'halaman sekolah yang sering tergenang saat hujan perlu dilengkapi rangkaian lubang biopori aktif', 'saluran resapan vertikal mempercepat penyerapan air permukaan ke lapisan tanah', 'peluang munculnya genangan nyamuk dan lantai licin dapat ditekan', 'pembuatan biopori merupakan langkah teknis sederhana yang efektif menjaga tata air'],

        // 4. Kesehatan Remaja
        ['pembiasaan sarapan bergizi sebelum jam pertama', 'pelajar perlu membiasakan sarapan bergizi seimbang sebelum mengikuti pelajaran pagi', 'asupan energi dan protein pagi hari menjaga kadar glukosa otak tetap stabil selama menyimak', 'konsentrasi siswa tidak mudah merosot menjelang siang', 'perhatian terhadap sarapan pagi adalah modal dasar kesiapan belajar sehari-hari'],
        ['pemenuhan jam tidur malam yang cukup bagi siswa', 'manajemen waktu belajar sore hari sangat penting agar remaja tidak begadang hingga larut malam', 'kurang tidur menghambat proses penguatan ingatan jangka panjang di otak setelah belajar', 'daya pikir kritis dan suasana hati siswa di kelas tetap terjaga', 'tidur delapan jam bukan kemalasan, melainkan kebutuhan biologis agar belajar lebih efektif'],
        ['pembatasan minuman berpemanis tinggi di sekitar sekolah', 'penyediaan pilihan minuman rendah gula di kantin harus diutamakan demi kesehatan jangka panjang siswa', 'konsumsi gula cair berlebih setiap hari meningkatkan risiko gangguan metabolisme dan karies gigi remaja', 'kebiasaan memilih air putih segar menjadi lebih membudaya', 'kantin sehat merupakan mitra penting menjaga kebugaran generasi muda'],
        ['peregangan aktif di sela pembelajaran panjang', 'guru dapat menyisipkan peregangan ringan selama dua menit pada pergantian blok jam belajar', 'duduk terlalu lama menurunkan kelancaran sirkulasi darah serta memicu kekakuan leher dan punggung', 'kesegaran fisik dan kesiapan fokus kembali pulih dengan cepat', 'jeda gerak singkat di kelas memberi dampak besar bagi kenyamanan belajar'],
        ['pemeriksaan kebersihan jajanan luar gerbang', 'edukasi memilih jajanan bersih berbungkus aman perlu digiatkan secara rutin kepada siswa', 'jajanan terbuka di tepi jalan raya rentan terpapar debu knalpot serta lalat pembawa kuman', 'angka absensi siswa akibat gangguan pencernaan dapat ditekan', 'kewaspadaan memilih pangan aman melindungi kesehatan harian pelajar'],
        ['kesadaran menjaga kesehatan mata saat menatap layar', 'penerapan aturan istirahat pandangan setiap dua puluh menit saat belajar digital harus dibiasakan', 'menatap layar dekat tanpa jeda membuat otot mata tegang, kering, dan cepat buram', 'kenyamanan penglihatan jangka panjang siswa tetap terpelihara', 'kebiasaan mengistirahatkan mata merupakan syarat penting pembelajaran era digital'],

        // 5. Transportasi Publik
        ['penggunaan layanan bus sekolah terpadu bagi pelajar', 'pemerintah daerah dan sekolah perlu mengoptimalkan layanan bus pelajar pada jam berangkat dan pulang', 'satu armada bus aman menggantikan puluhan motor pelajar di jalan raya yang padat', 'risiko kecelakaan lalu lintas remaja dan kemacetan gerbang berkurang nyata', 'penguatan angkutan pelajar merupakan pilihan rasional untuk keselamatan dan efisiensi'],
        ['penyediaan jalur aman bagi pesepeda ke sekolah', 'jalan utama menuju kawasan pendidikan sepatutnya dilengkapi lajur khusus pesepeda yang jelas', 'pemisahan fisik dari laju kendaraan bermotor besar menumbuhkan rasa aman bagi siswa dan orang tua', 'minat bersepeda sebagai transportasi harian sehat meningkat pesat', 'infrastruktur ramah sepeda adalah kunci membangun budaya mobilitas rendah emisi'],
        ['penertiban zona antar-jemput di depan gerbang', 'area depan gerbang sekolah wajib ditata dengan jalur menurunkan penumpang satu arah yang tertib', 'kendaraan berhenti sembarangan sering menyumbat arus utama dan membahayakan penyeberang jalan', 'waktu tempuh warga dan keselamatan pejalan kaki lebih terlindungi', 'tata tertib zona gerbang memberi keuntungan keselamatan bagi semua pengguna jalan'],
        ['perbaikan kondisi trotoar ramah difabel', 'pemerintah kota harus memprioritaskan perbaikan trotoar kontinu lengkap dengan ubin pemandu tunanetra', 'jalur pejalan kaki yang aman dan mulus mengajak warga memilih berjalan kaki untuk jarak dekat', 'ketergantungan kendaraan bermotor jarak pendek dapat ditekan', 'trotoar bermutu adalah tolok ukur kepedulian kota terhadap kesetaraan warganya'],
        ['integrasi pembayaran tarif khusus pelajar', 'sistem pembayaran nontunai angkutan umum selayaknya terhubung mudah dengan kartu identitas pelajar', 'kemudahan transaksi cepat di pintu naik memangkas antrean serta memberi keringanan biaya keluarga', 'pelajar semakin terdorong mandiri menggunakan transportasi publik', 'tarif pelajar yang terintegrasi memperkuat keberlanjutan angkutan umum kota'],
        ['kampanye penghentian kebiasaan ugal-ugalan pelajar', 'ketertiban pelajar menaati helm, spion, dan batas usia SIM harus menjadi perhatian sekolah dan orang tua', 'data keselamatan jalan menunjukkan pengendara pemula sering kurang memperhitungkan jarak pengereman', 'kejadian cedera serius di jalan raya lingkungan sekolah dapat dicegah', 'disiplin berlalu lintas merupakan wujud tanggung jawab pelajar menjaga nyawa sendiri dan sesama'],

        // 6. Ekonomi Kreatif & UMKM
        ['pembekalan literasi pembukuan bagi usaha mikro', 'pelaku UMKM pemula perlu didampingi menerapkan pencatatan kas sederhana sejak awal merintis', 'memisahkan uang belanja rumah tangga dengan modal usaha menghindarkan kebocoran arus kas', 'ketahanan usaha menghadapi gejolak harga bahan baku semakin kuat', 'tertib pembukuan menjadi pondasi krusial agar usaha kecil mampu berkembang naik kelas'],
        ['pemanfaatan pembayaran digital terstandar di kantin dan koperasi', 'koperasi dan kantin sekolah sebaiknya menyediakan opsi pembayaran QRIS di samping uang tunai', 'pencatatan otomatis mempercepat layanan istirahat yang singkat sekaligus meminimalkan salah kembalian', 'transparansi pendapatan harian pengelola dapat diaudit lebih rapi', 'digitalisasi transaksi kecil memberi kemudahan nyata bagi siswa dan penjual'],
        ['penguatan identitas produk lokal berbasis cerita budaya', 'produk kerajinan dan kuliner daerah perlu menonjolkan kisah asal dan keunikan bahan lokal pada kemasannya', 'konsumen modern lebih menghargai produk orisinal yang memiliki nilai budaya dan kejelasan perajinnya', 'nilai jual produk UMKM daerah terangkat melampaui perang harga semata', 'narasi autentik merupakan keunggulan daya saing ekonomi kreatif Nusantara'],
        ['pelatihan fotografi produk bagi perajin daerah', 'program pemberdayaan UMKM perlu mencakup teknik memotret produk rapi hanya menggunakan gawai', 'tampilan foto katalog yang terang dan jujur meningkatkan kepercayaan pembeli di lokapasar daring', 'jangkauan pemasaran produk lokal menembus batas wilayah antarprovinsi', 'keterampilan visual digital sederhana membuka peluang pasar baru bagi perajin kecil'],
        ['perlindungan hak kekayaan intelektual karya muda', 'pelajar dan kreator pemula harus mulai mengenali cara mencatatkan orisinalitas karya kreatif mereka', 'tanpa bukti kepemilikan dan kesadaran hak cipta, karya ilustrasi maupun tulisan mudah diklaim pihak lain', 'ekosistem berkarya yang adil dan menghargai jerih payah pencipta terbentuk', 'edukasi hak cipta melindungi masa depan kreativitas anak muda Indonesia'],
        ['bazar kewirausahaan sebagai laboratorium praktik ekonomi', 'kegiatan bazar siswa sebaiknya dirancang mencakup perencanaan modal, promosi, dan laporan laba rugi', 'mengalami langsung proses melayani pembeli menanamkan keterampilan hitungan dan komunikasi yang tak didapat dari hafalan', 'lulusan memiliki keberanian berinisiatif secara ekonomi dengan terukur', 'praktik bazar berbasis analisis menjadikan pendidikan kewirausahaan lebih hidup'],

        // 7. Budaya & Bahasa Daerah
        ['pelestarian bahasa ibu melalui karya kreatif remaja', 'upaya merawat bahasa daerah perlu diarahkan pada produksi siniar, lagu, dan komik keseharian', 'pendekatan hiburan kreatif membuat generasi muda merasa bahasa daerah itu akrab dan tidak ketinggalan zaman', 'penutur aktif usia remaja terus bertambah secara alami', 'inovasi media kreatif merupakan jalur paling efektif menjaga kelestarian bahasa daerah'],
        ['pengutamaan Bahasa Indonesia tepat pada forum resmi', 'penggunaan Bahasa Indonesia yang baik dan benar wajib menjadi teladan di lingkungan pendidikan formal', 'ketepatan struktur kalimat resmi menghormati pendengar lintas daerah sekaligus menjaga wibawa bahasa negara', 'komunikasi kebijakan sekolah tersampaikan jernih tanpa salah tafsir', 'kebiasaan berbahasa tertib tidak menghalangi penguasaan bahasa asing maupun daerah'],
        ['revitalisasi pertunjukan kesenian tradisional ramah siswa', 'pentas budaya daerah di sekolah sebaiknya dikemas dengan narasi latar sejarah agar dipahami penonton muda', 'mengetahui makna simbol gerak dan musik menumbuhkan penghargaan mendalam di balik keindahan visual', 'tradisi tidak sekadar dilihat sebagai tontonan masa lalu, melainkan warisan hidup', 'edukasi makna budaya memperkuat kebanggaan generasi penerus terhadap identitas bangsa'],
        ['pendokumentasian tradisi lisan masyarakat sekitar', 'pelajar dapat dilibatkan mendokumentasikan cerita rakyat dan kuliner tua di wilayahnya masing-masing', 'banyak pengetahuan lokal hanya tersimpan dalam ingatan penutur senior yang kian berkurang jumlahnya', 'arsip kekayaan budaya daerah terselamatkan bagi generasi mendatang', 'proyek dokumentasi lokal menghubungkan keterampilan menulis siswa dengan akar budayanya'],
        ['penyelarasan desain seragam batik sekolah dengan perajin lokal', 'pengadaan seragam batik identitas sekolah sepatutnya bermitra langsung dengan perajin batik daerah setempat', 'kemitraan sekolah menjamin perputaran ekonomi kreatif daerah sekaligus memperkenalkan motif khas wilayah', 'siswa mengenakan identitas budaya yang nyata manfaat sosialnya', 'kebijakan belanja sekolah yang berpihak pada perajin lokal membawa dampak ekonomi dan budaya ganda'],
        ['pameran naskah dan artefak museum yang interaktif', 'pengelola museum sejarah perlu menambah papan narasi interaktif dan panduan audio ramah pelajar', 'penjelasan konteks kehidupan masa lampau membuat koleksi museum terasa hidup dan memancing diskusi', 'kunjungan studi pelajar ke museum berubah dari kewajiban membosankan menjadi petualangan nalar', 'pembaruan cara penyajian informasi menghidupkan kembali peran edukatif museum'],

        // 8. Media Sosial & Etika Digital
        ['kewajiban jeda cek fakta sebelum meneruskan kabar', 'pengguna media sosial harus membiasakan langkah cek sumber resmi sebelum menekan tombol bagikan', 'banyak kabar panik berasal dari potongan video peristiwa lama yang diberi keterangan baru menyesatkan', 'rantai penyebaran hoaks di grup pesan keluarga dan kelas terputus sejak awal', 'kebiasaan verifikasi satu menit adalah kunci menjaga keselamatan informasi masyarakat'],
        ['budaya komentar santun berbasis argumen di ruang maya', 'kritik terhadap karya atau kebijakan publik di internet wajib tetap fokus pada gagasan, bukan menghina fisik maupun pribadi', 'serangan kasar hanya memicu kegaduhan emosional tanpa menyelesaikan persoalan substansial yang dikritik', 'ruang diskusi digital menjadi lebih aman untuk pertukaran gagasan bermutu', 'etika berpendapat santun mencerminkan kecerdasan intelektual warga digital'],
        ['perlindungan jejak data pribadi pelajar di internet', 'remaja perlu menghindari mengunggah foto kartu identitas, jadwal rutin lokasi, serta detail pribadi secara terbuka', 'informasi kecil yang tersebar di profil publik dapat dirangkai pihak jahat untuk penipuan rekayasa sosial', 'risiko penyalahgunaan identitas maupun perundungan siber berkurang drastis', 'kesadaran privasi sejak usia sekolah melindungi masa depan keamanan diri pelajar'],
        ['pengaturan waktu bebas layar di jam belajar malam', 'menetapkan jadwal fokus tanpa media sosial selama waktu belajar malam wajib dibiasakan tiap pelajar', 'guliran video pendek tanpa henti mengikis rasa kendali waktu dan memecah kedalaman berpikir analitis', 'pekerjaan rumah selesai lebih cepat dengan pemahaman yang utuh', 'mengendalikan algoritma gawai adalah syarat agar pelajar tetap menjadi tuan atas waktunya sendiri'],
        ['penghargaan terhadap hak cipta konten kreator lain', 'kebiasaan mencantumkan kredit pencipta atau memakai sumber bebas royalti patut ditanamkan pada tugas multimedia siswa', 'memotong tanda air karya orang lain demi tampilan rapi merupakan pelanggaran hak pencipta', 'kultur saling menghormati kerja kreatif tumbuh sejak bangku sekolah', 'etika atribusi sumber menjadi bukti integritas pelajar di era berbagi digital'],
        ['keberanian memutus rantai perundungan daring sejak dini', 'warga kelas tidak boleh bersikap diam atau ikut menyebarkan tangkapan layar ejekan terhadap rekan sejawat', 'memperluas sebaran konten perundungan memperpanjang luka psikologis korban di luar jam sekolah', 'iklim solidaritas dan keberanian melapor ke guru pembimbing dapat melindungi korban lebih cepat', 'sikap empati aktif menjadikan lingkungan pergaulan luring maupun daring lebih bermartabat'],

        // 9. Energi Terbarukan & Tata Kota
        ['peralihan bertahap ke panel surya di gedung publik', 'atap gedung sekolah dan perkantoran publik sangat layak dimanfaatkan untuk pemasangan sistem panel surya', 'jam puncak penggunaan listrik sekolah pada pagi hingga siang hari bertepatan dengan puncak pancaran matahari', 'beban tagihan listrik jangka panjang dan jejak karbon bangunan turun signifikan', 'pemanfaatan energi surya atap merupakan langkah logis mendukung kemandirian energi bersih'],
        ['kebiasaan mematikan perangkat listrik saat ruangan kosong', 'disiplin mematikan lampu, proyektor, dan pendingin ruangan saat jam istirahat atau pulang harus diawasi bersama', 'perangkat elektronik yang dibiarkan menyala di kelas kosong menyumbang pemborosan biaya operasional terbesar', 'anggaran sekolah dapat dialihkan untuk peningkatan sarana belajar lain yang lebih mendesak', 'efisiensi energi dimulai dari kebiasaan sederhana warga ruangan setiap hari'],
        ['perluasan ruang terbuka hijau penyejuk kawasan padat', 'pembangunan kota modern wajib menyisihkan lahan ruang terbuka hijau yang merata di setiap kecamatan', 'permukaan pepohonan dan rumput menurunkan efek pulau panas perkotaan sekaligus menyerap air hujan', 'warga memiliki ruang berkumpul sehat bebas biaya di tengah kepadatan bangunan', 'ruang terbuka hijau bukanlah lahan sisa tak berguna, melainkan infrastruktur kesehatan kota'],
        ['perbaikan saluran drainase sebelum puncak musim hujan', 'pembersihan sedimen serta sampah penyumbat selokan warga wajib dilakukan rutin sebelum musim hujan tiba', 'saluran yang tersumbat benda padat membuat air hujan meluap ke jalan meski debit hujan tergolong sedang', 'kerugian materi akibat banjir genangan lingkungan dapat diminimalkan', 'perawatan preventif drainase jauh lebih murah daripada penanganan setelah bencana banjir'],
        ['penciptaan kawasan sekolah ramah pejalan kaki dan difabel', 'penataan akses jalan lingkungan sekolah harus menjamin jalur landai bebas hambatan bagi pengguna kursi roda', 'fasilitas fisik yang inklusif memastikan setiap anak memperoleh hak belajar yang bermartabat tanpa diskriminasi', 'keselamatan dan kemandirian semua pelajar saat beraktivitas di sekolah terjamin', 'desain infrastruktur yang ramah difabel menguntungkan seluruh warga sekolah tanpa kecuali'],
        ['pengurangan polusi suara knalpot bising di kawasan belajar', 'aturan pelarangan knalpot bising di sekitar zona pendidikan perlu ditegakkan konsisten oleh aparat dan sekolah', 'kebisingan mendadak di atas ambang batas mengganggu kejelasan suara guru dan konsentrasi peserta ujian', 'ketenangan lingkungan belajar dan istirahat warga sekitar tetap terpelihara', 'ketertiban suara kendaraan merupakan bentuk penghormatan nyata atas hak publik belajar tenang'],

        // 10. Keuangan, Sains & Demokrasi
        ['edukasi pengelolaan uang saku dan tabungan siswa', 'literasi keuangan praktis mengenai anggaran dan tabungan darurat perlu diajarkan sejak jenjang SMP', 'mengenali selisih kebutuhan dan keinginan sejak dini melatih kendali diri menghadapi promosi konsumsi daring', 'kebiasaan menabung teratur terbentuk sebelum pelajar memegang pendapatan sendiri', 'kecakapan mengatur keuangan pribadi adalah bekal kemandirian hidup jangka panjang'],
        ['kewaspadaan terhadap jebakan tautan penipuan hadiah digital', 'pelajar harus dibekali kemampuan mengenali ciri tautan phishing dan larangan membagikan kode OTP kepada siapa pun', 'pelaku kejahatan siber kerap memanfaatkan rasa panik atau iming-iming hadiah instan untuk menguras akun korban', 'keamanan tabungan keluarga dan privasi kontak teman tetap terlindungi', 'sikap kritis terhadap tautan asing menjadi perisai pertama keselamatan transaksi modern'],
        ['pembentukan kelompok riset ilmiah terapan pelajar', 'ekstrakurikuler karya ilmiah remaja patut didorong meneliti solusi persoalan nyata di lingkungan sekolah', 'proses merumuskan hipotesis, mengambil data ukur, dan menguji bukti membiasakan siswa berpikir objektif', 'budaya bertanya berbasis data tumbuh menggeser kebiasaan percaya kabar tanpa dasar', 'riset sederhana di sekolah melatih ketekunan calon ilmuwan dan pemikir kritis masa depan'],
        ['transparansi laporan dana kegiatan organisasi siswa', 'pengurus OSIS dan panitia acara kelas wajib memaparkan laporan penggunaan kas secara terbuka usai kegiatan', 'keterbukaan nota pengeluaran membangun kepercayaan anggota sekaligus melatih integritas pengelolaan amanah publik', 'kecurigaan internal atau konflik penggalangan dana dapat dicegah sejak awal', 'akuntabilitas keuangan merupakan latihan paling nyata nilai kejujuran dalam berorganisasi'],
        ['penyelenggaraan debat program calon pemimpin siswa secara santun', 'forum pemilihan ketua OSIS hendaknya memberi panggung utama pada adu gagasan program kerja, bukan sekadar popularitas', 'sesi tanya jawab terbuka menguji kesiapan solusi realistis setiap calon di hadapan pemilih', 'budaya demokrasi rasional yang menghargai isi gagasan terbangun sejak usia pelajar', 'kualitas pemimpin sekolah lahir dari pemilih yang cermat menguji argumen para calon'],
        ['simulasi kesiapsiagaan bencana berkala di tiap satuan pendidikan', 'latihan terpadu menghadapi gempa bumi dan jalur evakuasi kebakaran perlu digelar rutin tanpa menunggu kejadian nyata', 'kepanikan di saat darurat terjadi akibat warga gedung belum menghafal rute keluar aman dan langkah lindung diri', 'risiko cedera akibat berdesakan saat evakuasi dapat ditekan drastis', 'kesiapsiagaan sistematis adalah wujud perlindungan terbaik bagi seluruh penghuni sekolah'],

        // 11. Tambahan 25 Topik Lintas Bidang (Pangan, Laut, Wisata, Olahraga, Vokasi, Seni, Mental, Pertanian)
        ['pemanfaatan pekarangan sekolah sebagai kebun hidroponik', 'kebun hidroponik skala kelas patut dikembangkan sebagai sarana belajar biologi sekaligus pangan sehat', 'tanaman sayur tanpa tanah menghemat air dan dapat dirawat rapi di teras yang sempit', 'siswa memperoleh pemahaman langsung siklus hara hingga panen bernilai ekonomis', 'inovasi kebun vertikal mini menyatukan edukasi sains, ekonomi, dan kepedulian pangan'],
        ['gerakan mengurangi limbah sisa makanan di kantin dan rumah', 'mengambil porsi makanan secukupnya perlu dibiasakan untuk menekan tingginya volume sampah makanan harian', 'sisa pangan terbuang bukan hanya pemborosan biaya keluarga, melainkan penyumbang gas metana di TPA', 'etika menghargai kerja petani serta distribusi pangan tertanam kuat dalam keseharian', 'menghabiskan makanan di piring sendiri merupakan langkah sederhana menjaga ketahanan pangan'],
        ['penjagaan kebersihan pantai dan ekosistem pesisir dari limbah plastik', 'edukasi wisata pesisir wajib melarang tegas kebiasaan membuang bungkus makanan ke aliran sungai dan pantai', 'sampah plastik yang hanyut ke laut merusak ekosistem terumbu karang dan kerap tertelan biota laut', 'kelestarian sumber tangkapan nelayan dan keindahan pantai tetap terjaga', 'kesadaran wisatawan dan warga daratan menentukan kelangsungan hidup ekosistem laut'],
        ['dukungan pemasaran desa wisata berkelanjutan oleh pelajar', 'generasi muda daerah dapat berperan menyusun informasi sejarah dan panduan wisata santun bagi desa wisata lokal', 'informasi digital yang akurat dan menarik membantu pengunjung memahami aturan kelestarian situs adat', 'pendapatan ekonomi warga lokal meningkat tanpa merusak alam dan budaya asli', 'keterlibatan pemuda menjadikan pariwisata daerah tumbuh cerdas dan bertanggung jawab'],
        ['penyeimbangan prestasi akademik dengan olahraga kebugaran teratur', 'kegiatan olahraga rutin di luar jam pelajaran berat tetap perlu dijaga jadwalnya oleh setiap siswa', 'aktivitas fisik terukur memicu pelepasan hormon endorfin yang meredakan ketegangan belajar harian', 'daya tahan tubuh terhadap sakit serta fokus mengikuti ujian tetap prima', 'tubuh bugar dan pikiran jernih adalah dua sisi pendukung keberhasilan belajar pelajar'],
        ['penanaman nilai sportivitas dalam turnamen antar-kelas', 'kompetisi olahraga sekolah harus menempatkan penghargaan terhadap kejujuran aturan di atas trofi kemenangan', 'kemenangan yang diraih lewat kecurangan merusak kehormatan tim dan menodai tujuan pendidikan karakter', 'persahabatan antarkelas tetap erat meski persaingan berlangsung sengit di lapangan', 'sportivitas lapangan menjadi cermin kedewasaan sikap generasi muda'],
        ['penyesuaian kurikulum praktik sekolah kejuruan dengan industri hijau', 'materi keahlian kejuruan perlu rutin diperbarui agar selaras dengan teknologi energi bersih dan otomasi terkini', 'kesesuaian keterampilan praktik di bengkel sekolah memangkas waktu adaptasi lulusan di tempat kerja nyata', 'daya saing tenaga muda Indonesia siap menghadapi transformasi industri masa depan', 'kemitraan sekolah dan dunia kerja merupakan kunci menyukseskan peluang bonus demografi'],
        ['penghargaan setara terhadap karya seni pertunjukan dan karya ilmiah', 'prestasi siswa di bidang teater, musik tradisi, dan seni rupa patut memperoleh apresiasi sejajar dengan lomba sains', 'keberagaman bakat manusia menuntut sekolah menyediakan ruang pengakuan yang adil bagi kecerdasan kreatif', 'kepercayaan diri siswa berbakat seni tumbuh tanpa merasa dinomorduakan', 'ruang apresiasi seimbang melahirkan generasi berbudaya sekaligus berilmu pengetahuan'],
        ['penciptaan iklim kelas yang ramah kesehatan mental remaja', 'sekolah wajib membangun budaya saling mendengar tanpa ejekan bagi siswa yang menghadapi tekanan belajar', 'perasaan tertekan yang dipendam tanpa saluran konseling aman berisiko menurunkan semangat sekolah dan prestasi', 'dukungan teman sebaya dan layanan BK berperan menjaga keseimbangan emosi pelajar', 'kepedulian terhadap kesehatan jiwa sama pentingnya dengan capaian angka nilai rapor'],
        ['kewajiban penggunaan helm berstandar di perjalanan jarak dekat', 'penggunaan helm pelindung kepala harus tetap dipatuhi meski perjalanan motor hanya menempuh jarak beberapa ratus meter', 'kecelakaan lalu lintas yang tak terduga kerap terjadi justru di jalan permukiman yang dianggap akrab dan aman', 'perlindungan terhadap cedera kepala fatal selalu terjaga sejak kilometer pertama', 'disiplin keselamatan berkendara tidak boleh mengenal alasan jarak dekat'],
        ['pemberdayaan koperasi sekolah berbasis prinsip kejujuran anggota', 'pengelolaan kantin jujur atau koperasi siswa merupakan sarana latihan karakter integritas yang konkret', 'saat siswa membayar sesuai harga barang tanpa pengawasan ketat setiap detik, suara nurani kejujuran dilatih nyata', 'nilai antikorupsi tumbuh mengakar dalam tindakan kecil sehari-hari', 'sekolah berperan penting membiasakan perilaku jujur jauh sebelum siswa terjun ke masyarakat'],
        ['peningkatan kualitas tata ruang bangunan cagar budaya kota', 'pemugaran bangunan bersejarah di pusat kota sebaiknya disertai alih fungsi menjadi ruang baca dan diskusi publik', 'gedung tua yang sekadar dikunci rapat mudah lapuk dan kehilangan maknanya bagi warga masa kini', 'memori sejarah arsitektur berpadu harmonis dengan denyut kreativitas pelajar modern', 'pelestarian aktif menjaga nyawa cagar budaya tetap relevan di tengah perkembangan kota'],
        ['pembangunan kebiasaan bertanya kritis dalam diskusi kelompok', 'guru dan moderator kelas perlu memberi penghargaan kepada pertanyaan tajam, bukan hanya kepada jawaban cepat', 'pertanyaan yang tepat sasaran menguji ketahanan asumsi suatu argumen dan membuka sudut pandang baru', 'diskusi kelas terhindar dari sekadar menyetujui pendapat paling keras suaranya', 'kemampuan merumuskan pertanyaan kritis adalah jantung pembelajaran argumentasi'],
        ['penggunaan sistem irigasi hemat air di kawasan pertanian remaja', 'pengenalan teknik irigasi tetes dan sensor lahan sangat penting untuk menarik minat generasi muda pada pertanian', 'efisiensi penyaluran air langsung ke akar memangkas pemborosan penguapan sekaligus meringankan tenaga kerja', 'produktivitas tanaman pangan meningkat lebih terukur menghadapi musim kemarau panjang', 'modernisasi metode tanam membuktikan sektor pertanian sebagai bidang strategis masa depan'],
        ['penulisan catatan kutipan sumber yang tertib dalam tugas sekolah', 'pembiasaan mencantumkan sumber rujukan data harus ditegakkan mulai dari tugas esai pendek di kelas', 'mengakui asal gagasan dan angka statistik mencegah budaya jiplak sekaligus memudahkan pemeriksaan kebenaran klaim', 'integritas intelektual siswa terbentuk kokoh sebagai calon akademisi dan warga cakap', 'ketertiban menyitir sumber merupakan pembeda utama opini asal jadi dan argumen bermutu']
    ];

    // Tambahan topik struktur untuk memastikan 150 topik penuh (saat ini 75 di atas -> tambah 75 lagi? Tunggu: 75 x 6 = 450 per peran -> mari pakai 138 topik x 6 = 828 -> potong 820 per peran!)
    var STRUKTUR_EXTRA = [
        ['pembentukan kelompok belajar lintas kemampuan di kelas', 'pembagian kelompok diskusi kelas sebaiknya memadukan siswa dengan kekuatan nalar dan penyampaian berbeda', 'kerja sama lintas kekuatan memungkinkan siswa saling melengkapi saat mencari data dan menyusun argumen', 'kesenjangan pemahaman materi antaranggota kelas perlahan mengecil', 'kolaborasi heterogen menciptakan lingkungan belajar yang adil dan saling menguatkan'],
        ['penyediaan ruang diskusi tenang di perpustakaan', 'perpustakaan modern perlu membagi zona hening membaca dengan ruang kecil untuk berdiskusi kelompok', 'larangan bersuara mutlak di seluruh gedung membuat pelajar terpaksa mencari tempat berisik di luar sekolah', 'aktivitas membaca individu dan diskusi tugas kelompok berjalan berdampingan tanpa saling mengganggu', 'penataan zonasi ruang menjadikan perpustakaan pusat kegiatan intelektual pelajar'],
        ['latihan meringkas bacaan ilmiah populer setiap akhir pekan', 'membiasakan siswa menyarikan satu artikel sains populer per minggu melatih ketajaman menangkap gagasan utama', 'kemampuan memisahkan ide pokok dengan ilustrasi tambahan memudahkan penyusunan kalimat efektif', 'kecepatan memahami soal bacaan panjang dalam evaluasi akademik meningkat', 'keterampilan merangkum terstruktur adalah latihan praktis memahami kerangka teks'],
        ['penerapan sistem nilai proses pada proyek esai argumentasi', 'penilaian esai sebaiknya menghargai tahap riset kerangka dan revisi draf, tidak hanya hasil akhir', 'proses penyuntingan berulang melatih penulis melihat kelemahan logikanya sendiri sebelum tulisan diterbitkan', 'praktik menyalin naskah jadi secara mendadak berkurang drastis', 'asesmen berbasis proses menumbuhkan kesabaran serta kejujuran dalam berkarya tulis'],
        ['penggunaan kamus sinonim dan EYD daring saat menyunting draf', 'kebiasaan memeriksa padanan kata dan kaidah ejaan sebelum mengumpulkan tugas perlu dijadikan prosedur tetap', 'pilihan kata yang presisi menghindarkan kalimat argumentasi dari makna ganda yang melemahkan daya persuasi', 'mutu keterbacaan tulisan pelajar naik mendekati standar jurnalistik remaja', 'penyuntingan bahasa yang cermat menunjukkan penghormatan penulis kepada pembacanya'],
        ['penjadwalan debat persahabatan antarsekolah berbasis riset data', 'kegiatan lomba debat pelajar harus mewajibkan penyertaan rujukan data tepercaya, bukan sekadar kelancaran bicara', 'argumen yang indah terdengar namun kosong bukti mudah patah ketika diuji dalam sesi interupsi fakta', 'generasi pendebat muda terbiasa berpikir mendalam sebelum mengambil posisi panggung', 'standar debat berbasis bukti meningkatkan mutu budaya berargumentasi di kalangan pelajar'],
        ['pengurangan pemakaian kertas cetak untuk pengumuman rutin', 'informasi jadwal kelas dan edaran harian sekolah sebaiknya didistribusikan melalui papan pengumuman digital resmi', 'penggandaan ratusan lembar edaran mingguan untuk pengumuman singkat menghabiskan kertas yang cepat terbuang', 'penyampaian informasi menjangkau siswa maupun orang tua secara lebih cepat dan hemat biaya', 'digitalisasi administrasi ringan mendukung efisiensi sumber daya sekaligus kelestarian lingkungan'],
        ['pemasangan papan informasi kualitas udara di kawasan sekolah kota', 'sekolah di area lalu lintas padat sebaiknya memantau indikator kebersihan udara harian untuk mengatur aktivitas luar', 'latihan olahraga berat di saat tingkat partikel debu udara tinggi dapat mengganggu kesehatan pernapasan siswa', 'kegiatan jasmani tetap aman disesuaikan ke aula dalam ruang apabila kondisi udara kurang baik', 'pemantauan kualitas udara merupakan langkah preventif menjaga kebugaran pelajar kota'],
        ['penggunaan botol minum isi ulang selama kegiatan karya wisata', 'panitia studi wisata sekolah wajib mewajibkan peserta membawa botol minum sendiri dan menyediakan galon isi ulang', 'pembelian air kemasan gelas atau botol kecil sepanjang perjalanan wisata menghasilkan tumpukan plastik di lokasi wisata', 'pengeluaran konsumsi rombongan lebih hemat sekaligus memberi teladan wisatawan bertanggung jawab', 'persiapan wadah minum pribadi membuktikan kepedulian pelajar saat bepergian ke luar sekolah'],
        ['penertiban penempatan kabel dan alat praktikum laboratorium', 'prosedur merapikan alat ukur serta sumber daya listrik usai praktikum harus menjadi bagian nilai praktik siswa', 'kebiasaan meninggalkan alat praktikum berserakan mempercepat kerusakan instrumen dan membahayakan pengguna berikutnya', 'umur pakai perlengkapan laboratorium lebih awet sehingga kegiatan eksperimen berlangsung lancar', 'kedisiplinan merawat sarana bersama mencerminkan kematangan etika ilmiah pelajar'],
        ['pengenalan teknik membaca memindai untuk cek keabsahan artikel', 'siswa perlu melatih keterampilan membaca memindai identitas penulis, penerbit, dan tahun terbit artikel sebelum mengutipnya', 'banyak tulisan blog pribadi tanpa tinjauan fakta memuat angka statistik usang atau keliru kutip', 'kualitas rujukan yang masuk ke dalam badan argumen siswa jauh lebih dapat dipertanggungjawabkan', 'pemeriksaan identitas sumber adalah gerbang pertama membaca kritis di internet'],
        ['pengadaan sudut pengisian daya aman bagi sepeda listrik siswa', 'seiring meningkatnya pelajar pengguna sepeda listrik, sekolah perlu menata area parkir khusus yang terpantau', 'penataan titik parkir tersendiri mencegah benturan dengan jalur pejalan kaki dan memberi ketertiban pengamanan', 'akses mobilitas ramah emisi ke sekolah tetap terlayani aman dan teratur', 'adaptasi fasilitas sekolah mengikuti perkembangan moda transportasi pelajar secara tertib'],
        ['pembentukan tim kecil penyunting mading dan buletin pelajar', 'media informasi siswa di sekolah sebaiknya memiliki alur verifikasi suntingan oleh tim redaksi sebelum tayang', 'pemeriksaan fakta dan ketepatan tata bahasa menjaga buletin sekolah dari kabar keliru maupun salah ketik memalukan', 'kepercayaan warga sekolah terhadap berita mading maupun portal siswa meningkat', 'tata kelola redaksional sederhana membekali pelajar etika jurnalistik profesional'],
        ['pembiasaan menyampaikan ketidaksetujuan secara langsung dan santun', 'siswa perlu dilatih menyampaikan keberatan terhadap keputusan forum secara terbuka pada sesi tanya jawab, bukan menggerutu di belakang', 'masukan yang diutarakan dengan alasan logis di forum resmi berpeluang dipertimbangkan menjadi perbaikan nyata', 'budaya keterbukaan dan saling percaya antarwarga organisasi semakin kuat', 'keberanian berpendapat secara beradab adalah inti keterampilan berdemokrasi'],
        ['pengurangan ketergantungan pada makanan instan di asrama dan kos pelajar', 'pelajar perantau perlu dibiasakan mengolah menu sayuran dan protein sederhana dibanding mengandalkan mi instan harian', 'asupan natrium tinggi tanpa serat memadai dalam jangka panjang menurunkan daya tahan serta kebugaran belajar', 'pengeluaran bulanan justru lebih terencana dengan kualitas gizi jauh lebih baik', 'kemandirian menyiapkan makanan sehat merupakan keterampilan hidup penting bagi pelajar perantau'],
        ['penambahan sesi tanya jawab terbuka pada upacara atau apel literasi', 'kegiatan apel literasi akan lebih berkesan apabila menyertakan tanggapan singkat dua siswa atas buku yang baru selesai dibaca', 'mendengar rekomendasi bacaan dari teman sebaya terasa lebih relevan dan memancing rasa penasaran dibandingkan pengumuman satu arah', 'sirkulasi peminjaman buku di perpustakaan sekolah bergerak lebih dinamis', 'partisipasi aktif siswa menghidupkan acara literasi sekolah dari rutinitas kaku menjadi ruang berbagi'],
        ['pemberian batas waktu wajar pengerjaan tugas proyek kelompok', 'penugasan proyek terpadu sebaiknya diumumkan minimal dua pekan sebelum tenggat agar perencanaan riset berjalan matang', 'tenggat mendadak mendorong siswa mengambil jalan pintas menjiplak sumber tanpa memahami isi argumen', 'mutu analisis dan pembagian peran antaranggota kelompok jauh lebih rapi', 'perencanaan jadwal tugas yang manusiawi melahirkan karya akademik yang jujur dan berkualitas'],
        ['pengenalan cara membedakan korelasi kebetulan dengan hubungan sebab akibat', 'pelajaran logika bahasa perlu menekankan perbedaan antara dua peristiwa bersamaan dengan hubungan kausal yang teruji', 'kesalahan menyamakan kebetulan sebagai penyebab sering dimanfaatkan iklan maupun klaim pengobatan palsu untuk mengecoh publik', 'pelajar tidak mudah terjebak menarik kesimpulan keliru dari grafik atau berita viral', 'kepekaan terhadap prinsip sebab-akibat memperkokoh daya tangkal terhadap sesat pikir'],
        ['penyusunan panduan etika dokumentasi foto kegiatan di ruang publik', 'siswa wajib terbiasa meminta persetujuan wajar sebelum mempublikasikan wajah teman yang kurang berkenan diunggah ke media sosial', 'menghormati privasi visual menjaga perasaan dan keamanan teman dari ejekan komentar luar', 'hubungan pertemanan tetap nyaman saat dokumentasi acara dibagikan ke portal umum', 'kesadaran meminta izin foto menunjukkan empati dan kepatuhan etika digital'],
        ['penghargaan terhadap keberhasilan proses perbaikan nilai belajar', 'apresiasi guru di rapor atau kelas patut pula menyoroti siswa yang menunjukkan kemajuan tekun dari awal hingga akhir semester', 'mengakui lonjakan usaha nyata membesarkan hati pelajar yang sempat tertinggal agar terus berjuang memperbaiki diri', 'iklim belajar kelas bergeser dari sekadar persaingan peringkat menuju budaya bertumbuh', 'penghargaan atas kemajuan proses melahirkan pembelajar sepanjang hayat yang tangguh'],
        ['pemanfaatan waktu tunggu kendaraan pulang untuk membaca ringkasan saku', 'membawa buku saku atau membuka catatan ringkas materi saat menunggu jemputan sore menghemat banyak waktu belajar efektif', 'jeda dua puluh menit setiap hari apabila terakumulasi setara beberapa jam membaca mendalam dalam sebulan', 'beban belajar menjelang ujian terasa lebih ringan tanpa harus begadang larut malam', 'kebiasaan memanfaatkan jeda singkat menjadi pembeda kedisiplinan pelajar sukses'],
        ['penataan ulang pencahayaan alami dan posisi meja belajar rumah', 'meja belajar siswa sebaiknya diletakkan dekat sumber cahaya alami yang tidak menyilaukan agar mata tidak cepat lelah', 'ruangan redup memaksa mata bekerja ekstra keras sehingga konsentrasi membaca teks panjang lebih cepat turun', 'kenyamanan menyimak serta menulis esai di sore hari meningkat signifikan', 'lingkungan belajar tertata rapi mendukung ketahanan fokus pikiran pelajar'],
        ['pelibatan alumni berprestasi dalam lokakarya persiapan karier dan beasiswa', 'sekolah perlu menjembatani pertemuan rutin antara siswa tingkat akhir dengan alumni yang sedang menekuni beragam bidang studi', 'cerita tantangan nyata mengenai jalur masuk perguruan tinggi atau dunia kerja memberi informasi praktis yang jarang ada di brosur', 'siswa lebih matang merancang pilihan studi sesuai bakat dan peluang nyata', 'jejaring alumni aktif adalah aset strategis memperluas wawasan masa depan pelajar'],
        ['penggunaan sistem antrean tertib di koperasi dan kantin saat jam sibuk', 'kebiasaan mengantre satu jalur di kantin harus dibentuk konsisten oleh petugas kantin dan pengurus kelas', 'sikap saling serobot hanya menimbulkan kericuhan, tumpahan makanan, dan menyita waktu istirahat berharga semua orang', 'pelayanan kantin menjadi lebih cepat dan nyaman dinikmati seluruh siswa', 'budaya antre di lingkungan sekolah melatih keteraturan perilaku di ruang publik luas'],
        ['pengintegrasian fakta statistik lokal ke dalam soal latihan teks argumentasi', 'latihan analisis argumen di kelas sebaiknya memakai data nyata kondisi daerah setempat yang dekat dengan pengalaman siswa', 'saat membaca angka terkait kebersihan kota atau transportasi daerah sendiri, rasa keterlibatan nalar siswa jauh lebih hidup', 'siswa belajar membaca tabel dan data resmi secara fungsional untuk memperkuat pendapatnya', 'konteks lokal menjadikan materi argumentasi membumi serta mudah diaplikasikan'],
        ['penolakan terhadap budaya menyontek dalam bentuk apa pun saat evaluasi', 'keberanian menerima nilai jujur hasil usaha sendiri harus terus dikuatkan di lingkungan kelas daripada mengejar angka semu lewat kecurangan', 'nilai tinggi hasil menyontek menipu penilaian diri sendiri dan melemahkan kesiapan menghadapi jenjang pendidikan berikutnya', 'budaya belajar berintegritas membentuk karakter terpercaya yang berharga hingga dunia kerja', 'kejujuran akademik adalah prinsip yang tidak layak ditukar dengan angka instan'],
        ['pengembangan kemampuan mendengarkan aktif dalam diskusi kelompok', 'kualitas musyawarah kelas sangat ditentukan oleh kesabaran peserta menyimak argumen lawan sampai selesai sebelum menanggapi', 'memotong pembicaraan di tengah kalimat sering menimbulkan salah paham atas poin inti yang sebenarnya hendak dijelaskan', 'alur diskusi menjadi lebih terfokus dan menghasilkan kesepakatan yang lebih matang', 'mendengarkan aktif merupakan separuh kekuatan sejati seorang pembicara argumentatif'],
        ['penjagaan kebersihan toilet sekolah sebagai tanggung jawab pemakai bersama', 'kebersihan kamar kecil sekolah tidak mungkin terjaga hanya mengandalkan petugas tanpa kepedulian siswa membuang tisu dan menyiram tuntas', 'fasilitas sanitasi yang bersih dan terawat langsung berpengaruh pada kenyamanan serta kesehatan seluruh penghuni gedung', 'suasana sekolah menjadi lebih layak dan bebas sumber penyakit', 'merawat fasilitas umum dengan penuh kesadaran menandai tingkat peradaban warga sekolah'],
        ['pembatasan volume suara musik memakai pelantang telinga saat belajar', 'pelajar yang terbiasa mendengar musik saat belajar sebaiknya menjaga volume rendah agar tidak merusak kepekaan pendengaran', 'paparan suara keras melalui penyumbat telinga dalam waktu lama berisiko menurunkan ketajaman dengar secara permanen', 'kenikmatan suasana tenang belajar dapat berjalan beriringan dengan keselamatan organ telinga', 'kebiasaan menjaga volume aman melindungi fungsi pendengaran di masa tua kelak'],
        ['pemberdayaan mading argumentasi bulanan sebagai ruang adu gagasan tertulis', 'sekolah dapat menyediakan kolom tanggapan pro dan kontra terkurasi pada mading bulanan untuk melatih dialog tertulis antarsiswa', 'menulis tanggapan di ruang umum melatih pelajar memilih diksi santun serta melampirkan bukti terverifikasi', 'budaya berpikir jernih dan menghargai perbedaan sudut pandang tumbuh dinamis di sekolah', 'mading argumentasi menjadi wahana demokratis yang mengasah kecerdasan literasi pelajar'],
        ['pemilahan jadwal ekstrakurikuler agar tidak mengganggu waktu istirahat malam', 'pengaturan kegiatan nonakademik pelajar perlu dibatasi wajar supaya siswa masih memiliki waktu berkumpul dengan keluarga dan beristirahat', 'jadwal aktivitas padat tanpa jeda pemulihan sering berujung pada kelelahan kronis dan turunnya minat belajar di kelas', 'keseimbangan antara pengembangan bakat, prestasi akademik, dan kesehatan tubuh terjaga baik', 'manajemen jadwal proporsional menjamin keaktifan berorganisasi tetap mendukung pencapaian studi'],
        ['penyiapan catatan poin utama sebelum melakukan presentasi lisan', 'pembicara kelas sebaiknya menyiapkan kartu poin berisi data kunci ketimbang membaca naskah penuh kata demi kata di salindia', 'menatap hadirin dan menjelaskan alur secara alami membuat penyampaian argumen terasa jauh lebih meyakinkan dan komunikatif', 'pendengar lebih mudah menangkap gagasan pokok tanpa bosan menatap layar penuh teks padat', 'persiapan poin terstruktur melahirkan penampilan berbicara yang tegas dan persuasif'],
        ['penggunaan tanda kutip yang tepat ketika menyertakan pendapat ahli', 'penulisan kutipan pendapat ahli dalam teks argumentasi wajib diapit tanda petik atau diparafrasakan jelas dengan sumbernya', 'pencampuran kalimat ahli dan kalimat pribadi tanpa batas jelas mengaburkan mana bukti rujukan dan mana klaim penulis', 'kejujuran serta kejelasan struktur argumen tertulis semakin meyakinkan pembaca', 'ketelitian tanda kutip dan atribusi memperkuat bobot ilmiah sebuah esai pelajar'],
        ['pemanfaatan ruang terbuka hijau halaman untuk kelas baca sastra', 'sesekali mengajak siswa membaca puisi atau berdiskusi teks di taman rindang sekolah membantu menyegarkan suasana belajar', 'pergantian suasana ruang dari kelas berdinding rapat ke udara terbuka sering memicu aliran ide segar yang lebih ekspresif', 'kebosanan rutinitas pelajaran dapat mencair tanpa mengurangi keseriusan topik bahasan', 'variasi ruang belajar yang tepat mendukung keterlibatan emosional dan daya cipta siswa'],
        ['penanaman sikap terbuka merevisi pendapat saat muncul bukti lebih kuat', 'dalam diskusi ilmiah maupun kelas, bersedia memperbaiki pendapat setelah melihat bukti baru bukanlah kekalahan, melainkan kedewasaan bernalar', 'mempertahankan kekeliruan fakta semata demi gengsi pribadi hanya menutup peluang belajar menuju kebenaran lebih utuh', 'kualitas keputusan kelompok meningkat karena selalu berpegang pada bukti terbaik yang tersedia', 'kerendahan hati intelektual membedakan pemikir kritis sejati dengan pendebat emosional'],
        ['pelatihan menyusun kesimpulan yang selaras dengan tesis awal', 'penulis pelajar perlu selalu memeriksa ulang apakah paragraf penutup benar-benar menjawab tesis pembuka yang diajukan', 'kesimpulan yang tiba-tiba melompat membahas hal baru yang tak dibuktikan di badan argumen merusak kesatuan logika teks', 'pembaca memperoleh kesan utuh, tegas, dan tuntas ketika selesai membaca tulisan', 'keselarasan pembuka dan penutup merupakan ciri utama teks argumentasi yang kokoh'],
        ['pemberian kesempatan remedial berbasis perbaikan pemahaman konsep', 'program perbaikan nilai akademik sebaiknya menuntut siswa menganalisis letak kesalahannya sebelum mengerjakan ulang uji konsep', 'sekadar mengulang soal hafalan yang sama tidak menyingkap celah logika yang membuat siswa keliru sebelumnya', 'pemahaman materi tertanam kuat sehingga kesalahan serupa tidak terulang di jenjang berikutnya', 'remedial reflektif mengubah kegagalan sementara menjadi batu loncatan pembelajaran'],
        ['penjagaan kerahasiaan kata sandi antar-teman dekat di sekolah', 'membagikan kata sandi akun belajar atau media sosial kepada sahabat dekat sekalipun tetap tidak boleh dibiasakan', 'pertemanan bisa berubah atau perangkat dapat berpindah tangan tanpa pengawasan pemilik asli akun', 'keamanan privasi komunikasi dan rekam nilai pribadi tetap berada penuh dalam kendali pemilik sah', 'disiplin tidak meminjamkan akses kata sandi melindungi semua pihak dari kesalahpahaman di kemudian hari'],
        ['penggunaan contoh konkret dalam setiap paragraf badan argumentasi', 'setiap alasan umum yang dikemukakan di badan paragraf sebaiknya segera diikuti minimal satu contoh konkret atau data pendukung', 'pernyataan abstrak beruntun tanpa contoh nyata membuat pembaca sulit membayangkan dampak argumen di kehidupan sehari-hari', 'daya persuasi serta kejelasan tulisan meningkat berlipat kali', 'perpaduan alasan logis dan contoh membumi merupakan rahasia paragraf argumen yang kuat'],
        ['penanaman kebiasaan memeriksa ulang kesesuaian judul dan isi tulisan', 'langkah terakhir sebelum menerbitkan esai atau artikel adalah memastikan judul benar-benar mewakili isi pembahasan, bukan umpan klik berlebihan', 'judul sensasional yang menipu isi teks memang menarik perhatian sesaat, namun segera meruntuhkan kepercayaan pembaca', 'reputasi penulis sebagai penyampai informasi tepercaya tetap terjaga dalam jangka panjang', 'kesesuaian judul dan isi menunjukkan kejujuran serta ketelitian seorang penulis argumen'],

        // Tambah lagi sampai total >= 137 topik (saat ini 75 + 40 = 115, tambah 23 topik lagi = 138 -> 138 * 6 = 828 >= 820!)
        ['penerapan batas kecepatan kendaraan di jalur dekat taman kanak-kanak dan sekolah', 'zona aman kecepatan rendah di sekitar satuan pendidikan wajib dipatuhi penuh oleh seluruh pengendara', 'jarak pengereman kendaraan di bawah tiga puluh kilometer per jam jauh lebih singkat apabila anak menyeberang mendadak', 'peluang menghindari tabrakan fatal di jam ramai berangkat sekolah meningkat signifikan', 'kepatuhan batas kecepatan zona sekolah merupakan wujud perlindungan nyawa anak bangsa'],
        ['pengurangan ketergantungan pada kantong kresek di pasar sekolah maupun koperasi', 'warga sekolah hendaknya membiasakan membawa tas kain lipat di dalam ransel untuk berbelanja kebutuhan mendadak', 'kantong plastik tipis berumur pakai kurang dari lima belas menit sering berakhir menyumbat saluran air lingkungan', 'jumlah timbulan plastik sekali pakai harian berkurang drastis tanpa mengganggu kenyamanan belanja', 'kebiasaan sederhana membawa tas lipat memberi kontribusi nyata bagi kebersihan kota'],
        ['pengadaan pelatihan berbicara efektif di muka kelas sejak tingkat menengah', 'keterampilan berbicara terstruktur di depan kelas harus dilatih bertahap melalui presentasi singkat dua menit', 'keberanian menatap hadirin dan menata intonasi tidak muncul tiba-tiba, melainkan terbentuk dari latihan berulang yang aman', 'siswa menjadi lebih siap menghadapi wawancara beasiswa maupun forum musyawarah masyarakat', 'pendekatan latihan bertahap membebaskan pelajar dari rasa takut berbicara di depan umum'],
        ['penyelenggaraan lomba resensi buku populer berhadiah penambahan koleksi kelas', 'kompetisi meresensi buku di sekolah sebaiknya mendorong siswa menilai kekuatan argumen serta manfaat buku bagi pembaca sebaya', 'ulasan jujur disertai kutipan menarik membantu teman lain menemukan bacaan bermutu sesuai minatnya', 'ekosistem diskusi buku antar-teman tumbuh alami melengkapi tugas resmi kelas', 'resensi kritis melatih siswa membaca secara aktif sekaligus menilai kualitas karya'],
        ['pemanfaatan fitur rekam suara sebagai alat bantu menyunting kelancaran kalimat esai', 'membaca keras atau merekam suara sendiri saat mengoreksi draf tulisan membantu penulis mendeteksi kalimat yang terlalu berbelit', 'telinga manusia sering lebih cepat menangkap pengulangan kata canggung dan jeda napas tak wajar dibandingkan sekadar membaca diam', 'alur kalimat menjadi lebih mengalir, lugas, dan enak dicerna pembaca', 'teknik penyuntingan membaca nyaring merupakan cara praktis memperhalus gaya bahasa tulisan'],
        ['pengutamaan lampu penerangan cukup di jalur pulang ekstrakurikuler sore', 'penerangan halaman dan lorong belakang sekolah wajib dipastikan berfungsi baik selama ada aktivitas siswa hingga petang', 'sudut gelap tanpa lampu meningkatkan risiko terpeleset anak tangga maupun kerawanan keamanan warga sekolah', 'rasa aman pelajar saat menunggu jemputan sore hari lebih terjaga', 'perawatan rutin lampu penerangan lingkungan adalah bagian wajib keamanan fasilitas sekolah'],
        ['penanaman sikap kritis terhadap tawaran produk kesehatan tanpa izin resmi', 'remaja perlu diajarkan memeriksa nomor izin edar BPOM sebelum mempercayai promosi suplemen atau kosmetik viral', 'banyak produk daring mengandalkan testimoni artis berbayar padahal mengandung bahan berbahaya tak teruji klinis', 'keselamatan kesehatan jangka panjang terlindungi dari efek samping obat ilegal', 'kebiasaan mengecek legalitas produk membentengi konsumen muda dari penipuan kesehatan'],
        ['pengembangan proyek peta digital potensi lingkungan di pelajaran geografi dan bahasa', 'menggabungkan pemetaan wilayah sekitar dengan penulisan laporan argumentasi memberi proyek terpadu yang aplikatif', 'siswa melihat langsung kondisi tata air, ruang hijau, dan titik kemacetan kampungnya sebelum merumuskan usulan solusi', 'kesadaran peduli tata lingkungan tumbuh berakar pada pengamatan nyata', 'proyek terpadu lintas pelajaran melatih keterampilan analisis menyeluruh'],
        ['pembangunan kebiasaan menyapa dan mengucapkan terima kasih kepada petugas kebersihan', 'pendidikan karakter kesetaraan harus diwujudkan lewat penghormatan nyata siswa kepada petugas kebersihan dan penjaga sekolah', 'sikap santun dan mengurangi mengotori lantai secara sengaja meringankan beban kerja harian petugas yang menjaga kenyamanan kelas', 'iklim kekeluargaan yang hangat dan saling menghargai tercipta di seluruh lingkungan sekolah', 'penghargaan terhadap setiap profesi membangun watak rendah hati generasi muda'],
        ['pengaturan pencadangan data tugas sekolah di media penyimpanan terpisah', 'pelajar perlu dibiasakan menyimpan salinan cadangan tugas penting sebelum hari pengumpulan akhir tiba', 'kerusakan mendadak pada peranti lunak atau kehabisan baterai sering menghilangkan naskah yang hanya tersimpan di satu tempat', 'kepanikan kehilangan data tugas berjam-jam kerja dapat dihindari sepenuhnya', 'kebiasaan mencadangkan berkas adalah disiplin kerja penting di dunia modern'],
        ['penyediaan ruang khusus konsultasi rencana studi lanjutan bagi kelas akhir', 'bimbingan pemetaan bakat serta peluang jalur studi lanjutan perlu diberikan secara personal jauh sebelum pendaftaran dibuka', 'pemilihan jurusan hanya karena ikut-ikutan teman dekat kerap berujung pada hilangnya motivasi di tengah masa studi', 'siswa mampu menyusun rencana masa depan berdasarkan pemahaman diri dan informasi akurat', 'bimbingan karier terencana membantu generasi muda melangkah mantap sesuai potensinya'],
        ['penolakan penggunaan bahasa merendahkan dalam lelucon antar-teman', 'bercanda di lingkungan pergaulan siswa tidak boleh menjadikan kekurangan fisik atau kondisi keluarga sebagai bahan olok-olok', 'gurauan yang terus menyasar identitas pribadi perlahan mengikis rasa aman dan meninggalkan luka psikis korban', 'keakraban kelas tetap terjalin hangat melalui humor cerdas yang tidak menyakiti siapa pun', 'batas empati dalam bercanda menjaga persahabatan tetap sehat dan bermartabat'],
        ['penghematan pemakaian tisu kertas sekali pakai melalui sapu tangan pribadi', 'membawa sapu tangan kain bersih di saku merupakan langkah sederhana mengurangi konsumsi tisu kertas harian', 'jutaan lembar tisu sekali pakai setiap hari menyumbang beban limbah kertas lembap yang sulit didaur ulang', 'kebersihan diri tetap terjaga lebih hemat dan lembut di kulit tanpa menambah sampah harian', 'perubahan kecil dari sapu tangan menunjukkan kepedulian konsisten pada lingkungan'],
        ['penggunaan kata penghubung yang variatif agar paragraf tidak monoton', 'penulis argumentasi perlu menguasai beragam konjungsi antarkalimat agar perpindahan antar-ide tidak terasa kaku mengulang kata sama', 'pengulangan konjungsi yang sama pada awal tiap kalimat membuat pembaca cepat lelah dan kesan argumen terasa datar', 'irama bacaan menjadi lebih dinamis serta hubungan logis antargagasan terlihat makin tajam', 'variasi konjungsi tepat memperkaya mutu estetika sekaligus logika sebuah tulisan'],
        ['pembiasaan mengevaluasi sumber grafik sebelum mengutip angka statistik', 'membaca keterangan sumbu vertikal, rentang tahun, dan ukuran sampel harus mendahului penarikan simpulan dari sebuah grafik berita', 'grafik dengan sumbu terpotong sering sengaja dipakai untuk mendramatisasi selisih angka kecil agar tampak melonjak ekstrem', 'pelajar terhindar dari salah baca data statistik dalam menyusun bukti tulisan', 'literasi membaca grafik melindungi nalar publik dari manipulasi visual data'],
        ['penyelarasan program bakti sosial sekolah dengan kebutuhan riil masyarakat sekitar', 'kegiatan bakti sosial pelajar sebaiknya diawali pemetaan kebutuhan warga sekitar ketimbang sekadar membagikan barang seragam', 'bantuan yang tepat guna seperti buku bacaan anak atau alat kebersihan lingkungan memberi manfaat berkelanjutan jauh lebih lama', 'hubungan harmonis sekolah dengan masyarakat lingkungan sekitar semakin erat', 'kepedulian sosial yang berbasis pengamatan kebutuhan nyata mendidik empati secara cerdas'],
        ['pengembangan klub diskusi fakta dan opini lintas jenjang kelas', 'klub debat atau literasi kritis yang mempertemukan kakak kelas dan adik kelas mempercepat alih pengalaman bernalar logis', 'adik kelas mendapat teladan langsung cara merangkai sanggahan terstruktur tanpa terpancing emosi', 'regenerasi penulis dan pembicara handal di sekolah berlangsung berkesinambungan', 'wadah diskusi lintas angkatan memperkuat tradisi intelektual pelajar'],
        ['pemastian kualitas suara dan kejelasan materi dalam video pembelajaran sekolah', 'materi video ajar yang disiapkan untuk siswa wajib memiliki kejernihan suara dan teks ringkasan visual yang terbaca jelas di layar ponsel', 'audio bergema atau tulisan layar terlalu kecil membuat siswa kesulitan memahami inti penjelasan dan cepat kehilangan minat', 'efektivitas belajar mandiri di rumah melalui rekaman materi meningkat jauh lebih tinggi', 'perhatian pada mutu teknis sajian menentukan keberhasilan bahan ajar multimedia'],
        ['pemberian waktu hening berpikir sebelum menunjuk penjawab dalam diskusi', 'membiasakan jeda lima detik setelah mengajukan pertanyaan memberi kesempatan lebih banyak siswa merumuskan jawaban bermutu', 'penunjukan terlalu cepat hanya menguntungkan segelintir siswa yang hafal spontan sementara pemikir reflektif terlewatkan', 'mutu dan keberagaman pendapat yang muncul selama tanya jawab kelas meningkat nyata', 'kesabaran jeda berpikir memperkaya partisipasi intelektual seluruh anggota kelas'],
        ['pemeriksaan kesesuaian konteks sebelum mengutip peribahasa atau ungkapan', 'penggunaan peribahasa dan kutipan tokoh dalam esai harus benar-benar cocok dengan situasi argumen, tidak sekadar penghias kalimat', 'kutipan yang ditempel tanpa kaitan logis justru mengaburkan fokus gagasan utama dan terasa dipaksakan', 'kalimat penutup atau pembuka tampil berwibawa sekaligus tepat sasaran mendukung tesis', 'ketepatan konteks membuat setiap ungkapan bekerja memperkuat daya ingat pembaca'],
        ['pengurangan suara bising bel sekolah yang terlalu keras mengagetkan', 'volume bel pergantian jam sekolah sepatutnya diatur pada tingkat nada ramah pendengaran yang tetap terdengar jelas', 'dentuman suara mendadak sangat keras dapat mengganggu konsentrasi kelas yang sedang ujian lisan maupun memicu stres sensori', 'suasana perpindahan jam belajar berlangsung tertib tanpa rasa kaget berulang', 'penyesuaian tingkat bunyi fasilitas sekolah meningkatkan kenyamanan psikologis warga kelas'],
        ['pembudayaan sikap menghargai waktu dengan hadir tepat pada kesepakatan diskusi', 'ketepatan waktu memulai rapat siswa dan pertemuan belajar kelompok merupakan cermin penghargaan terhadap waktu rekan lain', 'keterlambatan berulang beberapa peserta memaksa anggota yang hadir awal menunggu sia-sia dan memotong durasi pembahasan substantif', 'produktivitas rapat meningkat serta keputusan bersama dapat dicapai lebih tuntas', 'disiplin waktu menopang profesionalisme kerja kolaboratif pelajar sejak dini'],
        ['pelatihan menyusun surat tanggapan resmi kepada pengelola fasilitas publik', 'pembelajaran menulis argumentasi juga layak mempraktikkan penulisan surat masukan yang konstruktif kepada dinas atau pengelola sekolah', 'menyampaikan usulan perbaikan fasilitas dengan bukti lokasi, dampak warga, dan saran solusi melatih partisipasi warga yang beradab', 'aspirasi pelajar lebih mudah ditindaklanjuti dibanding sekadar keluhan emosional tanpa alamat jelas', 'menulis surat argumentatif membuktikan kemampuan berbahasa punya daya ubah nyata di masyarakat']
    ];

    var ALL_STRUKTUR_TOPICS = STRUKTUR_TOPICS.concat(STRUKTUR_EXTRA); // 138 topik

    var STRUKTUR_BINGKAI = {
        tesis: [
            function (t) { return 'Dalam menyikapi persoalan ' + t[0] + ', penulis berpendapat bahwa ' + t[1] + '.'; },
            function (t) { return 'Terkait isu ' + t[0] + ', posisi gagasan utama yang perlu dikedepankan ialah ' + t[1] + '.'; },
            function (t) { return 'Sudah saatnya kita memandang persoalan ' + t[0] + ' dengan keyakinan tegas bahwa ' + t[1] + '.'; },
            function (t) { return 'Pada pembukaan pembahasan mengenai ' + t[0] + ', penulis menyatakan sikap bahwa ' + t[1] + '.'; },
            function (t) { return 'Meninjau perkembangan terkini soal ' + t[0] + ', langkah strategis yang patut diambil adalah ' + t[1] + '.'; },
            function (t) { return 'Sebagai tesis awal atas topik ' + t[0] + ', dapat dikemukakan pandangan bahwa ' + t[1] + '.'; }
        ],
        argumen: [
            function (t) { return 'Alasan utama yang mendasarinya adalah kenyataan bahwa ' + t[2] + ', sehingga ' + t[3] + '.'; },
            function (t) { return 'Pengamatan empiris menunjukkan fakta bahwa ' + t[2] + '; akibat langsungnya, ' + t[3] + '.'; },
            function (t) { return 'Bukti logis atas hal itu terlihat jelas ketika ' + t[2] + ', yang mendorong ' + t[3] + '.'; },
            function (t) { return 'Jika ditelaah sebab-akibatnya, fakta bahwa ' + t[2] + ' membuktikan mengapa ' + t[3] + '.'; },
            function (t) { return 'Berdasarkan pengalaman di lapangan, kondisi di mana ' + t[2] + ' secara nyata menghasilkan ' + t[3] + '.'; },
            function (t) { return 'Lebih jauh lagi, keterkaitan antara ' + t[2] + ' menjelaskan secara rasional bahwa ' + t[3] + '.'; }
        ],
        kesimpulan: [
            function (t) { return 'Oleh karena itu, seluruh rangkaian uraian tentang ' + t[0] + ' menegaskan bahwa ' + t[4] + '.'; },
            function (t) { return 'Dengan demikian, berdasarkan bukti mengenai ' + t[0] + ', dapat disimpulkan bahwa ' + t[4] + '.'; },
            function (t) { return 'Singkatnya, keberhasilan penanganan ' + t[0] + ' bermuara pada kenyataan bahwa ' + t[4] + '.'; },
            function (t) { return 'Berdasarkan pertimbangan logis atas ' + t[0] + ', jelaslah bahwa ' + t[4] + '.'; },
            function (t) { return 'Sebagai penegasan ulang terkait ' + t[0] + ', semua pihak perlu meyakini bahwa ' + t[4] + '.'; },
            function (t) { return 'Jadi, komitmen bersama dalam persoalan ' + t[0] + ' harus berpegang pada simpulan bahwa ' + t[4] + '.'; }
        ]
    };

    var STRUKTUR_PEN = {
        tesis: 'Kalimat ini menyatakan pendapat/posisi awal penulis atas isu utama (bagian Tesis).',
        argumen: 'Kalimat ini memaparkan alasan, fakta lapangan, dan hubungan sebab-akibat yang mendukung tesis (bagian Argumen).',
        kesimpulan: 'Kalimat ini memakai penanda konjungsi penutup untuk menegaskan kembali gagasan pokok (bagian Kesimpulan).'
    };

    /* =====================================================================
       4. MATRIKS SEMANTIK 9 SESAT PIKIR (2.464 + 36 = 2.500)
       9 x 28 skenario khusus tiap falasi x 10 variasi tuturan debat = 2.520
       ===================================================================== */
    var LOGIKA_SCENARIOS = [
        // 0: Generalisasi tergesa-gesa (sampel sempit -> klaim umum)
        [
            ['Dua pelajar di sebelah rumahku sering telat bangun pagi', 'semua remaja zaman sekarang pemalas', 'Diskusi Sosial'],
            ['Satu warung di ujung gang menaikkan harga gorengan', 'seluruh pedagang di kota ini serakah', 'Forum Ekonomi'],
            ['Tiga kali aku naik angkutan umum kursinya kotor', 'transportasi publik di Indonesia tidak ada yang layak', 'Debat Transportasi'],
            ['Dua akun media sosial menulis komentar kasar kemarin', 'semua pengguna internet pasti berperilaku buruk', 'Literasi Digital'],
            ['Satu artikel di blog itu salah menulis tanggal sejarah', 'seluruh sumber bacaan daring tidak bisa dipercaya', 'Diskusi Jurnalistik'],
            ['Kemarin ada dua siswa kelas IX-B lupa membawa kamus', 'satu angkatan ini memang tidak peduli pelajaran bahasa', 'Rapat Guru'],
            ['Tiga kali berturut-turut cuaca akhir pekan hujan deras', 'bulan ini pasti tidak akan pernah ada matahari terik', 'Forum Cuaca'],
            ['Dua toko roti yang kukunjungi kehabisan roti gandum', 'semua toko roti di provinsi ini sudah tutup produksi', 'Obrolan Harian'],
            ['Seorang peserta rapat OSIS berbicara bertele-tele', 'rapat pelajar memang selalu membuang waktu tanpa hasil', 'Rapat OSIS'],
            ['Dua novel fiksi yang kubaca tahun lalu berakhir sedih', 'semua novel karya penulis lokal pasti ceritanya muram', 'Klub Buku'],
            ['Satu aplikasi belajar gratis di ponselku mengalami gangguan hari ini', 'semua aplikasi pendidikan buatan lokal pasti mudah rusak', 'Forum Teknologi'],
            ['Dua teman sekantorku mengeluh pegal setelah senam', 'olahraga pagi sebelum belajar pasti membahayakan pelajar', 'Diskusi Jasmani'],
            ['Kemarin aku melihat satu pemotor menerobos lampu merah di perempatan', 'seluruh pengendara motor di kota ini tidak taat aturan', 'Forum Lalu Lintas'],
            ['Satu sampel air minum isi ulang di tempat itu terasa hambar', 'semua air isi ulang di seluruh kecamatan tidak higienis', 'Diskusi Kesehatan'],
            ['Dua anak kecil di taman membuang bungkus es krim sembarangan', 'generasi muda sekarang sama sekali tidak diajari menjaga kebersihan', 'Forum Warga'],
            ['Satu kelas sebelah gagal merangkai rangkaian listrik sederhana', 'siswa sekolah menengah sudah tidak berbakat mempelajari sains', 'Evaluasi Lab'],
            ['Dua kali ponsel merek X milik kakakku baterainya cepat habis', 'seluruh keluaran perusahaan teknologi tersebut pasti produk gagal', 'Forum Gawai'],
            ['Seorang wisatawan mancanegara tersesat membaca papan arah', 'semua petunjuk jalan di seluruh negeri tidak terbaca', 'Diskusi Wisata'],
            ['Tiga orang kenalan ayahku tidak menyukai kopi pahit', 'tak ada satu pun warga daerah kita yang menggemari kopi murni', 'Artikel Kuliner'],
            ['Dua buku ensiklopedia lama di rak belakang halamannya lepas', 'perpustakaan sekolah kita pasti tidak pernah merawat buku sama sekali', 'Rapat Perpustakaan'],
            ['Satu sesi tanya jawab kemarin sepi penanya karena hujan lebat', 'pelajar di sekolah ini memang pasif dan anti berpikir kritis', 'Debat Kelas'],
            ['Dua produk camilan rumahan kemasannya kurang rapat', 'semua produk UMKM daerah pasti bermutu rendah', 'Forum Ekonomi Kreatif'],
            ['Seorang tetanggaku gagal panen tomat di teras sempit', 'berkebun sayuran di lahan kota selamanya mustahil berhasil', 'Klub Tani'],
            ['Dua video edukasi sejarah yang kutonton suaranya pelan', 'materi belajar video tidak pernah efektif untuk siapa pun', 'Diskusi Media'],
            ['Satu tim debat lawan minggu lalu lupa membawa catatan statistik', 'semua peserta lomba debat sekolah tidak pernah melakukan riset', 'Forum Debat'],
            ['Dua siswa yang suka membaca komik mendapat nilai fisika kurang', 'membaca komik sudah pasti merusak kecerdasan matematika semua anak', 'Diskusi Orang Tua'],
            ['Satu pohon peneduh di halaman tumbang saat angin puting beliung', 'menanam pohon di sekitar gedung sekolah pasti membahayakan keselamatan', 'Forum Lingkungan'],
            ['Dua kali paman memesan makanan daring porsinya sedikit', 'seluruh layanan pesan antar makanan pasti selalu menipu konsumen', 'Diskusi Harian']
        ],
        // 1: Serangan pribadi (ad hominem)
        [
            ['rencana penghematan plastik kantin', 'kemarin ia sendiri terlihat membeli minum memakai gelas plastik', 'Forum Kantin'],
            ['usul penambahan jam buka perpustakaan', 'nilai ulangan Bahasa Indonesianya bulan lalu sempat di bawah KKM', 'Rapat OSIS'],
            ['imbauan rutin berolahraga bagi remaja', 'dia sendiri jarang terlihat ikut berlari saat pemanasan pagi', 'Diskusi Kesehatan'],
            ['kritik terhadap kebisingan kelas sebelah', 'suaranya sendiri saat tertawa di koridor sering terdengar lantang', 'Forum Kelas'],
            ['usulan transparansi laporan kas angkatan', 'ia baru bergabung di kepengurusan bulan lalu sehingga dianggap kurang paham', 'Musyawarah Angkatan'],
            ['saran memperbaiki pola tidur siswa sebelum ujian', 'wajahnya sendiri hari ini tampak mengantuk saat jam pertama', 'Diskusi Akademik'],
            ['pendapat pentingnya mengantre tertib di stasiun', 'sebulan lalu ia pernah terburu-buru masuk sebelum penumpang turun', 'Forum Transportasi'],
            ['argumen tentang efisiensi penggunaan dana lomba', 'keluarganya tergolong mampu sehingga dianggap tak mengerti arti hemat', 'Rapat Komite'],
            ['gagasan pemilahan sampah kering sejak di kelas', 'laci mejanya sendiri masih sering menyimpan kertas coretan belum dibuang', 'Forum Kebersihan'],
            ['peringatan bahaya mengonsumsi minuman tinggi gula setiap hari', 'ia berbicara seperti itu hanya karena takut tersaingi penjualannya', 'Diskusi Kantin'],
            ['usul pembatasan jam bermain gim menjelang penilaian akhir', 'dia cuma iri karena tidak punya konsol permainan di rumah', 'Debat Siswa'],
            ['saran agar media mading selalu memeriksa sumber berita', 'tulisannya tahun lalu pernah dikoreksi guru gara-gara salah ketik', 'Redaksi Mading'],
            ['pandangan tentang pentingnya pelestarian bahasa daerah', 'ia berasal dari kota besar sehingga dianggap pasti tidak tulus membela budaya lokal', 'Forum Budaya'],
            ['masukan soal pemasangan jalur landai ramah kursi roda di gerbang', 'ia sendiri berjalan normal tanpa alat bantu sehingga tidak usah ikut mencampuri', 'Rapat Fasilitas'],
            ['argumen perlunya verifikasi data grafik sebelum mengutip di esai', 'dia bersikap kaku begitu karena memang suka mencari kesalahan orang lain', 'Diskusi Kelas'],
            ['usul pengurangan tugas hafalan demi memperbanyak studi kasus', 'ia menyarankan begitu semata-mata karena malas menghafal catatan', 'Forum Belajar'],
            ['peringatan risiko mengebut di jalan raya dekat gerbang sekolah', 'dia berkata begitu hanya karena belum berani mengendarai motor sendiri', 'Debat Keselamatan'],
            ['rekomendasi menanam tanaman hidroponik di sudut halaman', 'ia bukan anak keluarga petani, maka pendapatnya tentang tanaman tidak perlu didengar', 'Klub Sains'],
            ['usulan membatasi pemakaian pengeras suara saat acara istirahat', 'dia hanya tidak suka keramaian karena sifatnya pendiam', 'Rapat Acara'],
            ['kritik atas judul berita buletin yang terlalu bombastis', 'ia berkomentar begitu karena dulu gagal masuk tim pengurus buletin', 'Forum Jurnalistik'],
            ['saran menyediakan air minum isi ulang gratis di koridor gedung', 'ia cuma ingin mencari pujian dan simpati pemilih menjelang pemilu OSIS', 'Debat Terbuka'],
            ['argumen pentingnya membaca sumber buku primer saat menyusun makalah', 'dia berbicara sok ilmiah karena ingin pamer koleksi bukunya yang banyak', 'Diskusi Makalah'],
            ['usulan merawat alat praktikum kimia setelah selesai percobaan', 'ia sendiri dua semester lalu pernah memecahkan satu tabung reaksi', 'Forum Lab'],
            ['pandangan tentang batas aman volume pelantang telinga saat belajar', 'dia terlalu kolot dan gagal mengikuti selera musik anak muda sekarang', 'Obrolan Kelas'],
            ['kritik terhadap kebiasaan meneruskan berita tanpa cek tanggal', 'ia sendiri dua minggu lalu hampir percaya kabar diskon palsu', 'Literasi Digital'],
            ['usul menghargai hak cipta foto karya fotografer lokal', 'dia berkomentar begitu karena fotonya sendiri belum pernah viral di internet', 'Forum Kreatif'],
            ['saran mengganti hukuman menyalin buku dengan tugas refleksi tertulis', 'ia membela hal itu karena takut nanti melanggar aturan dan kena sanksi', 'Debat Tata Tertib'],
            ['gagasan memajukan jadwal latihan teater sebelum jam pulang sore', 'dia cuma ingin cepat pulang menemui temannya, bukan demi kebaikan tim', 'Forum Teater']
        ],
        // 2: Lereng licin (slippery slope)
        [
            ['mengizinkan siswa membawa kamus digital ke ruang ujian bahasa', 'besok seluruh murid berhenti berpikir dan sekolah tidak lagi mendidik apa pun', 'Forum Ujian'],
            ['memperpanjang jam tutup perpustakaan hingga pukul lima sore', 'nanti siswa enggan pulang ke rumah dan ketertiban keluarga di kota ini runtuh', 'Rapat Sekolah'],
            ['menambah lima menit waktu istirahat pergantian pelajaran siang', 'akhirnya jam belajar menyusut terus sampai tidak ada satu pun materi tuntas', 'Debat Jadwal'],
            ['membolehkan satu kali pertunjukan musik akustik saat jeda ujian', 'sebentar lagi sekolah berubah menjadi panggung hiburan dan prestasi akademik hancur total', 'Rapat OSIS'],
            ['memberi ruang kritik siswa terhadap menu kantin di kotak saran', 'lama-kelamaan siswa berani menolak semua tata tertib dan otoritas sekolah lumpuh', 'Forum Kantin'],
            ['mengubah satu tugas hafalan menjadi proyek wawancara lapangan', 'besok tidak ada yang mau membuka buku teks dan semua siswa hanya bermain-main di luar', 'Diskusi Kurikulum'],
            ['memasang akses jaringan nirkabel gratis khusus di area perpustakaan', 'nanti seluruh pelajar kecanduan gim daring sampai nilai kelulusan merosot ke angka nol', 'Forum Teknologi'],
            ['mengizinkan pemakaian sepatu warna bebas di hari Jumat olahraga', 'seterusnya semua seragam diabaikan dan disiplin siswa hancur seketika', 'Rapat Tata Tertib'],
            ['memangkas jumlah lembaran soal cetak dengan format layar proyektor', 'suatu saat kertas dan buku tulis lenyap dari peradaban lalu manusia lupa cara menulis tangan', 'Debat Media'],
            ['memberikan kompensasi waktu lima menit bagi pengguna bus sekolah yang terjebak hujan', 'nanti tidak ada lagi siswa yang merasa perlu bangun pagi dan budaya tepat waktu punah', 'Forum Transportasi'],
            ['menyediakan satu sudut baca novel fiksi di sebelah rak ensiklopedia', 'akhirnya tidak ada anak yang mau mempelajari sains karena semuanya terbuai khayalan', 'Diskusi Literasi'],
            ['memperbolehkan penggunaan AI sekadar untuk mengecek kesalahan ejaan tugas', 'lambat laun semua siswa menyerahkan otaknya ke mesin dan tak sanggup berpikir mandiri', 'Forum AI Pendidikan'],
            ['mengadakan bazar karya siswa satu hari pada akhir semester genap', 'besok ruang kelas berubah jadi pasar komersial dan semangat ilmu pengetahuan mati total', 'Rapat Komite'],
            ['membolehkan pelajar membahas isu lingkungan kota di mading sekolah', 'suatu hari halaman sekolah akan penuh unjuk rasa dan kegiatan belajar berhenti total', 'Forum Mading'],
            ['mengganti satu minggu tugas individu dengan kerja kelompok terstruktur', 'akhirnya tidak ada lagi siswa yang mampu bertanggung jawab atas pekerjaannya sendiri', 'Debat Kelas'],
            ['membuka loker penitipan ponsel sementara daripada melarang masuk gerbang', 'sebentar lagi aturan ruang kelas diterobos dan murid menonton video sepanjang jam pelajaran', 'Forum Tata Tertib'],
            ['memberi opsi remedial berbasis proyek perbaikan konsep yang keliru', 'besok tak ada yang mau belajar serius saat ujian pertama karena yakin pasti diluluskan', 'Diskusi Akademik'],
            ['menambah porsi bahasan bahasa daerah di pentas bulan bahasa sekolah', 'lama-lama penguasaan Bahasa Indonesia baku tergeser dan komunikasi nasional terpecah', 'Forum Bahasa'],
            ['mengizinkan kantin menjual jajanan tradisional manis berbahan gula aren seminggu sekali', 'nanti seluruh pelajar terserang penyakit kronis dan rumah sakit penuh akibat kebijakan kantin', 'Forum Kesehatan'],
            ['mengurangi satu jenis dekorasi panggung berbiaya mahal tahun ini', 'suatu ketika tradisi kreativitas seni di sekolah kita benar-benar mati tanpa bekas', 'Rapat Pentas'],
            ['memberi izin duduk berkelompok membentuk huruf U di pelajaran bahasa', 'besok ketertiban kelas hilang total dan guru tak akan pernah bisa mengendalikan murid lagi', 'Diskusi Kelas'],
            ['mengizinkan siswa memilih satu dari tiga tema esai sesuai minatnya', 'nanti setiap anak hanya mau mengerjakan apa yang disukai dan menolak pelajaran wajib lainnya', 'Forum Literasi'],
            ['memasang pengukur kebisingan di aula agar acara tidak melampaui batas aman', 'akhirnya keceriaan perayaan siswa terbungkam dan tak ada lagi yang berani berekspresi bebas', 'Rapat Acara'],
            ['mengakui hak siswa mengusulkan revisi rancangan tata tertib tahunan', 'besok semua aturan keselamatan pun ditawar-tawar hingga lingkungan sekolah menjadi kacau balau', 'Debat OSIS'],
            ['menghemat nyala lampu koridor terang benderang saat matahari siang terik', 'lama-kelamaan sekolah menghemat segalanya sampai fasilitas belajar dibiarkan rusak tanpa perbaikan', 'Forum Energi'],
            ['membuka kolom komentar terkurasi pada portal majalah dinding daring siswa', 'dalam beberapa pekan seluruh platform sekolah bakal dipenuhi perdebatan kasar tak terkendali', 'Redaksi Sekolah'],
            ['mengajak siswa berdiskusi soal literasi keuangan dari uang jajan harian', 'nanti remaja menjadi mata duitan dan melupakan nilai-nilai pengabdian sosial', 'Diskusi Ekonomi'],
            ['memperkenalkan alat bantu peta konsep digital dalam merancang esai', 'besok kemampuan menyusun paragraf runtut lenyap dan tulisan hanya tersisa poin-poin terputus', 'Forum Menulis']
        ],
        // 3: Dilema palsu
        [
            ['mendukung larangan total gawai di lingkungan sekolah', 'membiarkan siswa bebas bermain gim selama pelajaran berlangsung', 'Rapat OSIS'],
            ['menghafal seluruh teks buku pelajaran kata demi kata', 'gagal total memahami isi bacaan sepanjang semester', 'Diskusi Belajar'],
            ['menolak segala bentuk penggunaan kecerdasan buatan di kelas', 'menggantikan seluruh peran berpikir pelajar dengan jawaban mesin otomatis', 'Forum AI'],
            ['mengeluarkan biaya ratusan juta membeli peralatan lab super canggih', 'tidak pernah melakukan eksperimen sains sederhana sama sekali', 'Rapat Anggaran'],
            ['menghapus buku cetak dari ruang perpustakaan selamanya', 'menutup mata terhadap kemajuan teknologi baca digital', 'Forum Perpustakaan'],
            ['mewajibkan seluruh siswa mengikuti kelas tambahan hingga petang', 'membiarkan pelajar bermalas-malasan tanpa persiapan ujian', 'Debat Kurikulum'],
            ['mengubah seluruh halaman hijau menjadi lahan parkir kendaraan', 'melarang guru dan tamu membawa kendaraan datang ke sekolah', 'Forum Tata Ruang'],
            ['membeli seragam baru bertema serba impor untuk tim pentas', 'tampil seadanya tanpa merawat warisan kesenian daerah', 'Rapat Pentas Seni'],
            ['menyetujui seluruh anggaran acara tanpa perlu laporan rincian', 'dicap sebagai pengkritik yang menghambat kreativitas teman sendiri', 'Musyawarah OSIS'],
            ['mengonsumsi makanan serba hambar tanpa rasa seumur hidup', 'bebas jajan gorengan dan minuman manis berlebihan setiap hari', 'Forum Gizi'],
            ['menguasai keterampilan hitung eksakta secara mendalam', 'mengabaikan kemampuan menulis argumentasi Bahasa Indonesia yang santun', 'Debat Pendidikan'],
            ['menutup akses media sosial remaja secara total hingga lulus SMA', 'menerima perundungan siber sebagai risiko wajar perkembangan zaman', 'Diskusi Digital'],
            ['hanya membuka kesempatan lomba bagi siswa peringkat lima besar', 'menurunkan standar kualitas kompetisi sekolah menjadi sekadar acara santai', 'Rapat Kesiswaan'],
            ['memilih menjadi ilmuwan yang kaku di laboratorium sepi', 'terjun ke bidang seni pertunjukan yang selalu santai tanpa riset', 'Forum Karier'],
            ['membakar tumpukan daun kering di sudut pagar setiap sore', 'membiarkan halaman sekolah penuh sampah menumpuk berbulan-bulan', 'Diskusi Lingkungan'],
            ['menjadikan nilai ujian akhir tertulis sebagai satu-satunya penentu prestasi', 'menghilangkan objektivitas penilaian kemampuan akademis pelajar', 'Forum Evaluasi'],
            ['wajib memakai istilah bahasa asing dalam setiap presentasi modern', 'dianggap kaku serta tidak mengikuti perkembangan pengetahuan global', 'Debat Bahasa'],
            ['mencurahkan seluruh jam luang sekolah hanya untuk berlatih olahraga prestasi', 'membiarkan generasi muda tumbuh lemah tanpa kebugaran fisik', 'Rapat Olahraga'],
            ['membangun gedung bertingkat baru di atas taman baca yang ada', 'membiarkan murid belajar di ruang kelas sempit yang pengap', 'Forum Pembangunan'],
            ['menyebarkan seluruh berita terbaru secepat mungkin meski belum terverifikasi', 'membuat warga kelas selalu tertinggal informasi penting dibanding grup lain', 'Diskusi Media'],
            ['melarang keras jajanan tradisional di sekitar gerbang tanpa solusi kantin', 'membiarkan anak jajan sembarangan tanpa pengawasan kebersihan sama sekali', 'Forum Kantin'],
            ['menjadi pendebat agresif yang selalu menyela pembicara lain', 'diam pasif tidak pernah menyumbangkan gagasan apa pun di forum', 'Klub Debat'],
            ['menghentikan semua proyek kelompok agar nilai tidak ditumpang siswa pasif', 'menyerah pada ketidakadilan penilaian di ruang kelas', 'Rapat Guru'],
            ['menjual produk UMKM dengan harga serba termurah tanpa untung layak', 'kalah bersaing dan gulung tikar menghadapi produk pabrik raksasa', 'Forum Ekonomi'],
            ['mewajibkan seluruh tugas diketik di laptop mahal', 'membiarkan pelajar tertinggal zaman tanpa mengenal perangkat kerja digital', 'Diskusi Akses'],
            ['menjadikan semua warga sekolah ikut membersihkan selokan tiap pagi', 'membiarkan lingkungan kebanjiran saat puncak musim hujan', 'Forum Kebersihan'],
            ['mengharuskan siswa memilih antara aktif berorganisasi atau meraih nilai rapor bagus', 'berpura-pura kedua hal tersebut dapat berjalan tanpa mengorbankan waktu tidur', 'Dialog Siswa'],
            ['menutup kolom komentar mading daring sekolah untuk selamanya', 'membiarkan ujaran ejekan merajalela di portal berita pelajar', 'Redaksi Sekolah']
        ],
        // 4: Ikut-ikutan (bandwagon)
        [
            ['ribuan pengguna video pendek ramai meniru tantangan menahan napas itu', 'kegiatan tersebut pasti aman secara medis bagi siapa pun', 'Literasi Digital'],
            ['hampir semua kelas di sekolah sebelah memakai dekorasi balon plastik sekali pakai', 'kita wajib memakai konsep persis sama supaya dianggap meriah', 'Rapat Acara'],
            ['jutaan akun menyukai unggahan teori kesehatan tanpa sumber dokter itu', 'metode pengobatan tersebut otomatis sudah terbukti secara ilmiah', 'Forum Kesehatan'],
            ['mayoritas teman sekelasku lebih memilih menyalin ringkasan instan daripada membaca buku utuh', 'membaca buku lengkap memang sudah bukan cara belajar efektif lagi', 'Diskusi Belajar'],
            ['banyak pengikut tren gawai langsung mengganti ponsel baru tiap enam bulan', 'mengikuti pergantian gawai cepat adalah kebutuhan pokok pelajar masa kini', 'Forum Konsumsi'],
            ['hampir seluruh pengunjung kolom komentar memuji produk pemutih instan tanpa izin edar', 'produk tersebut pasti aman dipakai jangka panjang bagi kulit remaja', 'Cek Fakta Produk'],
            ['sebagian besar kelompok diskusi langsung setuju dengan usul jadwal siang tanpa bertanya balik', 'usul tersebut pasti tidak memiliki satu pun kelemahan teknis', 'Musyawarah Kelas'],
            ['puluhan ribu orang meneruskan pesan berantai ramalan cuaca ekstrem bulan depan', 'pesan tersebut pasti berasal dari laporan resmi lembaga meteorologi', 'Forum Informasi'],
            ['ramai pelajar di kota besar terbiasa mencampur kalimat resmi dengan bahasa gaul', 'aturan kaidah bahasa baku tidak lagi relevan diterapkan saat presentasi', 'Debat Bahasa'],
            ['banyak pembuat konten populer mempromosikan minuman energi berkafein tinggi untuk begadang', 'minum produk itu malam hari pasti menyehatkan pelajar yang belajar ujian', 'Artikel Gizi'],
            ['hampir semua sekolah peserta lomba membuat salindia presentasi penuh efek teks bergerak', 'mengurangi efek animasi demi kejelasan isi pasti membuat juri menilai kuno', 'Forum Lomba'],
            ['ratusan ribu warganet beramai-ramai menghakimi seseorang dari potongan klip sepuluh detik', 'orang dalam potongan video itu pasti bersalah sepenuhnya tanpa perlu cek konteks utuh', 'Etika Digital'],
            ['mayoritas teman satu tim menginginkan latihan tanpa pemanasan agar langsung bertanding', 'peregangan awal memang tidak penting bagi keselamatan otot atlet muda', 'Klub Olahraga'],
            ['banyak orang tua di lingkungan perumahan membelikan sepeda motor untuk anak di bawah umur', 'membawa motor sebelum punya SIM sudah menjadi hal wajar yang tak perlu dilarang', 'Forum Lalu Lintas'],
            ['lebih dari separuh grup obrolan menyarankan membeli tiket lewat calo tidak resmi', 'membeli dari penjual tak resmi pasti lebih aman dan menguntungkan semua pihak', 'Diskusi Hukum'],
            ['jutaan penikmat film memuja adegan mengebut berbahaya tanpa sabuk pengaman di layar lebar', 'mengemudi cepat di jalanan kota tanpa pengaman tidak ada salahnya dicoba', 'Forum Keselamatan'],
            ['ramai pelaku usaha musiman meniru persis nama merek terkenal demi menarik klik cepat', 'meniru identitas merek orang lain pasti strategi bisnis paling cerdas', 'Ekonomi Kreatif'],
            ['hampir seluruh anggota klub setuju menghindari bacaan ilmiah panjang karena dianggap berat', 'artikel ilmiah memang tidak perlu lagi dibaca oleh pelajar sekolah menengah', 'Klub Literasi'],
            ['puluhan grup komunitas meyakini investasi berjanji keuntungan tetap sepuluh persen per minggu pasti lancar', 'skema penggandaan uang cepat itu pasti legal dan bebas risiko merugi', 'Literasi Keuangan'],
            ['banyak pembicara acara hiburan menggunakan candaan merendahkan fisik orang lain dan disambut tawa', 'ejekan fisik di panggung adalah gaya humor modern yang wajar ditiru di kelas', 'Forum Karakter'],
            ['sebagian besar pembeli daring memilih harga paling murah tanpa mengecek keaslian izin pangan', 'produk tanpa label kedaluwarsa dan komposisi tetap layak dikonsumsi setiap hari', 'Cek Konsumen'],
            ['ramai siswa berpendapat belajar semalam sebelum ujian sudah menjadi tradisi turun-temurun', 'mempersiapkan materi jauh hari dengan jadwal rutin bukanlah strategi terbaik', 'Diskusi Akademik'],
            ['banyak orang di kolom komentar menganggap mengutip tulisan internet tanpa sumber adalah kebiasaan umum', 'mencantumkan daftar rujukan pada esai pelajar merupakan aturan kuno yang tak perlu dipatuhi', 'Etika Akademik'],
            ['hampir semua warga komplek memilih membakar sampah sore karena dianggap paling praktis', 'membakar plastik dan dedaunan bersama-sama pasti tidak berdampak buruk bagi paru-paru', 'Forum Lingkungan'],
            ['jutaan unduhan tercatat pada aplikasi permainan daring beriklan judi terselubung', 'aplikasi populer berperingkat tinggi di toko aplikasi pasti aman untuk pelajar', 'Keamanan Siber'],
            ['mayoritas penonton acara olahraga lebih suka menonton daripada ikut berolahraga langsung', 'menonton pertandingan di layar sudah cukup memelihara kebugaran fisik remaja', 'Forum Kebugaran'],
            ['ramai teman sebaya memilih membeli kopi kemasan manis tiga kali sehari mengikuti tren gaya hidup', 'kebiasaan konsumsi gula harian tinggi tersebut pasti tidak mengganggu kesehatan nanti', 'Diskusi Remaja'],
            ['hampir semua saluran berita hiburan mengutip rumor selebritas sebagai fakta menarik', 'memeriksa kebenaran sumber sebelum menyebarkan kabar memang tak perlu dilakukan di zaman cepat', 'Jurnalistik Siswa']
        ],
        // 5: Sebab-akibat keliru (korelasi / urutan waktu != kausalitas)
        [
            ['setiap kali aku mengenakan jaket hijau ke sekolah, tim kelas selalu memenangkan pertandingan', 'jaket hijauku itulah yang membuat teman-teman menang bertanding', 'Obrolan Olahraga'],
            ['sejak perpustakaan sekolah mengecat dinding ruang baca dengan warna kuning cerah, rata-rata nilai sastra naik', 'cat dinding kuning secara otomatis mencerdaskan kemampuan menulis siswa', 'Evaluasi Literasi'],
            ['angka penjualan payung di toko kota meningkat berbarengan dengan meningkatnya pasien flu ringan', 'membawa payung lipat saat bepergian menyebabkan seseorang terserang flu', 'Latihan Logika'],
            ['setiap kali burung gereja berkerumun di kabel halaman sebelum pagi, siang harinya bel sekolah selalu berbunyi', 'kehadiran burung gereja di kabel menjadi penyebab berbunyinya bel otomatis', 'Observasi Harian'],
            ['dua bulan setelah jam dinding koridor diganti model digital, jumlah keterlambatan masuk kelas menurun', 'layar angka digital pada jam memancarkan dorongan psikologis membuat murid berlari lebih cepat', 'Diskusi Sekolah'],
            ['penggunaan pendingin ruangan di wilayah pesisir meningkat bersamaan dengan bertambahnya jumlah pengguna kacamata hitam', 'memakai kacamata hitam di pantai menyebabkan orang di kota menyalakan pendingin ruangan', 'Materi Statistika'],
            ['kemarin aku meminum teh hangat sebelum membuka hasil nilai ujian dan ternyata mendapat skor tertinggi', 'minum teh hangat sebelum melihat pengumuman otomatis menaikkan nilai hasil ujian', 'Cerita Remaja'],
            ['sejak kantin menambah meja kayu baru di sudut barat, minat baca majalah dinding ikut meningkat', 'serat kayu meja baru membuat selera membaca tulisan pelajar tiba-tiba bertambah', 'Evaluasi Kantin'],
            ['jumlah unduhan aplikasi cuaca melonjak pada hari yang sama ketika banyak orang membawa jas hujan', 'mengunduh aplikasi cuaca di ponsel secara fisik menurunkan curah hujan dari langit', 'Diskusi Sains'],
            ['setiap paman mencuci mobilnya di hari Minggu pagi, sore harinya jalan depan rumah selalu macet', 'air sabun cuci mobil pamanlah yang menyebabkan kepadatan lalu lintas sore', 'Humor Logika'],
            ['peningkatan penjualan buku catatan bergambar lucu tahun ini sejalan dengan naiknya harga beras di pasar', 'desain sampul buku catatan pelajar memicu kenaikan harga bahan pangan pokok', 'Latihan Statistika'],
            ['sejak aku mengganti pulpen hitam ke pulpen tinta biru, tulisan tanganku dipuji lebih rapi dan nilai sejarah naik', 'warna tinta biru selalu membuat otak guru memberi nilai tambah pada isi argumen', 'Obrolan Kelas'],
            ['jumlah pengguna kendaraan bermotor di kota naik bersamaan dengan meningkatnya jumlah bangunan kafe modern', 'membuka kafe baru di sudut kota secara langsung menghasilkan lebih banyak sepeda motor dari pabrik', 'Artikel Kota'],
            ['kemarin sore seorang pemain tim basket mengganti tali sepatunya dan tak lama kemudian listrik aula padam', 'mengikat ulang tali sepatu pemain basket menjadi pemicu pemadaman listrik sekolah', 'Kejadian Sekolah'],
            ['peningkatan jumlah siswa berkacamata di SMP berlangsung sejajar dengan bertambahnya koleksi buku perpustakaan', 'keberadaan rak buku cetak di perpustakaan menjadi penyebab langsung rabun jauh pelajar', 'Diskusi Kesehatan'],
            ['sejak taman sekolah menanam bunga matahari di pintu timur, jumlah siswa yang aktif di OSIS bertambah', 'serbuk bunga matahari memicu keberanian pelajar mendaftarkan diri sebagai pengurus organisasi', 'Forum Sekolah'],
            ['angka kasus kelelahan mata remaja meningkat bertepatan dengan peluncuran warna tema ponsel keluaran terbaru', 'pilihan warna casing ponsel terbaru merusak ketajaman penglihatan penggunanya', 'Artikel Teknologi'],
            ['setiap hari Rabu aku lupa menyetel alarm jam tangan, namun ibu selalu membangunkanku lebih pagi', 'alarm jam tanganku yang mati justru memanggil kesadaran ibu agar cepat bangun', 'Cerita Harian'],
            ['penjualan es kelapa muda naik tinggi tepat pada bulan terjadinya banyak keluhan kulit kering terik', 'minum es kelapa muda manis menjadi penyebab kulit warga terasa kering di siang hari', 'Materi Nalar'],
            ['sejak guru mengganti spidol papan tulis merek lama ke merek baru, peserta kelas menjadi lebih aktif bertanya', 'aroma tinta spidol merek baru merangsang munculnya gagasan argumentatif murid', 'Evaluasi Kelas'],
            ['pertambahan panjang rambut siswa selama masa libur berjalan bersamaan dengan naiknya suhu rata-rata bulan kemarau', 'memanjangkan rambut selama liburan membuat suhu udara nasional bertambah panas', 'Latihan Logika'],
            ['setiap kali kucing hitam melintasi gerbang depan sore hari, lampu taman menyala beberapa menit sesudahnya', 'kucing hitam memiliki kemampuan menyalakan sakelar lampu taman dari jauh', 'Mitos & Nalar'],
            ['jumlah pencari kerja berijazah sarjana bertambah bersamaan dengan menjamurnya kedai minuman kekinian', 'kemunculan gerai minuman segar mengakibatkan perguruan tinggi meluluskan lebih banyak mahasiswa', 'Artikel Ekonomi'],
            ['kemarin aku makan pisang goreng sebelum mengerjakan soal kuis kosakata dan menang juara satu', 'pisang goreng pagi hari secara ajaib menyimpan informasi jawaban kuis Bahasa Indonesia', 'Obrolan Lomba'],
            ['sejak sekolah memasang pot kaktus kecil di ruang tata usaha, kecepatan pencetakan rapor semester menjadi lebih singkat', 'tanaman kaktus di sudut meja mempercepat kinerja pemrosesan sistem komputer administrasi', 'Candaan Nalar'],
            ['lonjakan pemakaian kipas angin rumah tangga selalu terjadi berbarengan dengan naiknya penjualan minuman es buah', 'menyalakan kipas angin di ruang tamu mendorong orang membuka warung es buah', 'Materi Hubungan Data'],
            ['setiap ayah memasak sup ayam pada malam Minggu, siaran berita televisi menayangkan prakiraan angin kencang', 'uap masakan sup ayam di dapur memengaruhi pergerakan angin di atmosfer kota', 'Latihan Sains'],
            ['sejak papan skor lapangan dicat warna biru laut, jumlah pelanggaran pemain saat bertanding berkurang separuh', 'pigmen warna biru cat lapangan otomatis menenangkan emosi seluruh pemain di tengah pertandingan', 'Diskusi Olahraga']
        ],
        // 6: Dari ketidaktahuan (belum terbukti salah -> pasti benar / belum terbukti ada -> pasti tidak ada)
        [
            ['belum ada ilmuwan yang mampu membuktikan tidak ada kehidupan cerdas di galaksi terjauh itu', 'makhluk berteknologi super di sana pasti benar-benar ada', 'Forum Astronomi'],
            ['tidak seorang pun saksi di kantin bisa membuktikan bahwa desas-desus pembagian hadiah gratis itu palsu', 'kabar pembagian hadiah tanpa syarat tersebut pasti nyata dan terpercaya', 'Cek Fakta'],
            ['peneliti belum menyimpulkan bahwa suara bising mesin itu sepenuhnya aman bagi semua ikan laut', 'mesin kapal tersebut pasti memusnahkan seluruh populasi ikan tahun ini juga', 'Diskusi Maritim'],
            ['kau tidak dapat menunjukkan dokumen resmi yang menyatakan rencana pembangunan jembatan itu mustahil batal', 'proyek jembatan kota pasti sudah dibatalkan secara diam-diam kemarin', 'Forum Publik'],
            ['belum pernah ada penelitian medis yang menguji khasiat akar tanaman langka ini di laboratorium', 'ramuan akar tersebut pasti mampu menyembuhkan seluruh gangguan tidur kronis', 'Artikel Kesehatan'],
            ['tidak ada siswa yang dapat membuktikan siapa tepatnya yang meninggalkan buku catatan di bangku taman', 'buku catatan itu pasti sengaja dibuang oleh pemiliknya dan bukan tertinggal', 'Obrolan Kelas'],
            ['arsip sejarah kuno tidak memuat rincian catatan lengkap mengenai hari hujan di abad ke-14', 'sepanjang abad ke-14 wilayah tersebut pasti tidak pernah diguyur hujan lebat', 'Diskusi Sejarah'],
            ['belum ada pengumuman tertulis di papan mading yang membantah gosip libur sekolah tambahan besok pagi', 'kabar libur mendadak di grup obrolan pasti sudah menjadi keputusan resmi sekolah', 'Forum Siswa'],
            ['pakar komputer tidak mampu menutup seratus persen kemungkinan munculnya celah keamanan baru di masa depan', 'menggunakan sistem penyimpanan digital apa pun saat ini pasti langsung membocorkan semua data', 'Forum Siber'],
            ['hingga kini belum ada rekaman video jernih yang membantah keberadaan makhluk danau mitos di balik kabut', 'makhluk legendaris itu pasti benar hidup bersembunyi di dasar danau tersebut', 'Artikel Mitos'],
            ['pengadu tidak membawa foto tanggal kejadian ketika melaporkan kerusakan kursi taman bulan lalu', 'kerusakan fasilitas taman tersebut pasti tidak pernah terjadi sama sekali', 'Rapat Warga'],
            ['ilmuwan belum berhasil menerangkan secara tuntas seluruh misteri penyebab mimpi berulang saat tidur', 'mimpi berulang pasti merupakan sinyal ramalan tepat masa depan yang akan terjadi', 'Diskusi Psikologi'],
            ['tidak ada ahli ekonomi yang sanggup menebak dengan tepat seratus persen harga pangan lima tahun ke depan', 'menyusun rencana anggaran dan cadangan dana sekolah merupakan pekerjaan sia-sia belaka', 'Forum Keuangan'],
            ['belum ada uji laboratorium yang secara khusus meneliti dampak mendengarkan lagu ini sambil menghafal', 'lagu latar tersebut pasti meningkatkan skor hafalan siswa hingga dua kali lipat', 'Obrolan Belajar'],
            ['rekan diskusiku tidak ingat detail angka pasti anggaran perbaikan saluran tahun lalu', 'berarti pemerintah kota sama sekali tidak pernah melakukan perbaikan saluran air di sana', 'Debat Kota'],
            ['belum ditemukan bukti lengkap apakah penulis naskah kuno itu menulis di siang atau malam hari', 'naskah bersejarah tersebut pasti ditulis oleh makhluk gaib di tengah kegelapan', 'Kajian Sastra'],
            ['tidak ada pelapor yang mampu membuktikan produk minuman instan itu gagal total diuji pada semua hewan', 'minuman kemasan warna mencolok itu pasti aman dikonsumsi balita setiap hari', 'Forum Konsumen'],
            ['hingga saat ini belum ada data statistik tahunan mengenai kebiasaan membaca komik sebelum tidur', 'komik sebelum tidur pasti merupakan penyumbang utama penurunan nilai rapor nasional', 'Diskusi Literasi'],
            ['guru pembimbing belum memberi jawaban tertulis apakah lomba majalah dinding diundur atau tetap sesuai jadwal', 'lomba majalah dinding tahun ini pasti sudah resmi dibatalkan selamanya', 'Forum Lomba'],
            ['pakar belum mengidentifikasi semua serangga hutan tropis di pedalaman pulau terpencil', 'serangga yang belum terdata itu pasti beracun mematikan apabila disentuh manusia', 'Artikel Biologi'],
            ['tidak seorang pun di rapat berani membuktikan usulan jadwal acara itu bakal gagal diterapkan', 'rencana acara mendadak tanpa anggaran cadangan itu pasti sukses sempurna tanpa kendala', 'Rapat Acara'],
            ['belum ada bukti penelitian yang menyangkal manfaat kalung batu magnetik seharga jutaan rupiah itu', 'kalung tersebut pasti terbukti secara medis mampu melancarkan seluruh peredaran darah', 'Literasi Iklan'],
            ['catatan presensi lama tidak mencantumkan alasan izin seorang siswa lima tahun lalu', 'siswa tersebut pasti membolos tanpa alasan sah pada hari itu', 'Diskusi Arsip'],
            ['tim survei belum sempat memeriksa kondisi pipa air di gedung sayap selatan minggu ini', 'pipa air di gedung sayap selatan pasti berada dalam keadaan sempurna bebas bocor', 'Rapat Sarpras'],
            ['belum ada bukti tertulis di media arus utama yang membantah pesan berantai kuota gratis pelajar itu', 'tautan pembagian kuota gratis dari situs tak dikenal tersebut pasti program resmi pemerintah', 'Keamanan Digital'],
            ['peneliti belum memastikan batas maksimal daya ingat jangka pendek setiap individu', 'semua pelajar sebenarnya mampu menghafal seribu halaman buku dalam semalam jika mau berusaha', 'Diskusi Belajar'],
            ['tidak ada warga yang melihat secara langsung siapa yang mencoret tembok belakang saat malam hujan', 'pelakunya pasti bukan warga sekitar, melainkan pasti orang luar daerah yang berniat jahat', 'Forum Kampung'],
            ['belum ada uji klinis panjang mengenai kebiasaan makan es batu di tengah hari terhadap suara penyanyi', 'mengunyah es batu sebelum tampil pasti membuat suara penyanyi menjadi emas merdu', 'Klub Vokal']
        ],
        // 7: Orang-orangan sawah (straw man)
        [
            ['agar porsi tugas proyek dikurangi saat pekan ujian akhir', 'siswa dibiarkan bermalas-malasan dan menghapus seluruh kegiatan belajar', 'Debat Kelas'],
            ['supaya kantin menyediakan alternatif air putih gratis dan mengurangi plastik', 'pedagang kantin bangkrut serta dilarang berjualan minuman apa pun', 'Rapat Kantin'],
            ['agar penggunaan AI di kelas dibatasi sebagai alat koreksi ejaan', 'menghambat kemajuan teknologi serta menolak modernisasi pendidikan', 'Forum AI'],
            ['supaya dana pentas seni diaudit terbuka oleh perwakilan setiap kelas', 'membubarkan ekstrakurikuler seni dan membenci bakat kreatif pelajar', 'Musyawarah OSIS'],
            ['agar jadwal jam masuk siswa disesuaikan setengah jam lebih siang', 'mendidik generasi muda menjadi pemalas yang takut bangun pagi', 'Forum Kurikulum'],
            ['supaya rute bus sekolah diperluas ke wilayah pinggiran padat', 'memaksa orang tua membuang kendaraan pribadi dan merampas hak memilih moda', 'Debat Transportasi'],
            ['agar pembicara rapat mengutamakan Bahasa Indonesia saat menyampaikan laporan resmi', 'melarang masyarakat belajar bahasa asing dan menutup pergaulan internasional', 'Forum Bahasa'],
            ['supaya kritik di kolom komentar disampaikan santun tanpa makian', 'membungkam suara rakyat dan melarang setiap warga menyampaikan pendapat', 'Etika Digital'],
            ['supaya buku fiksi sastra mendapat tempat seimbang di samping buku sains', 'mengajak siswa tenggelam dalam khayalan dongeng dan meninggalkan ilmu pasti', 'Rapat Perpustakaan'],
            ['supaya plastik pembungkus jajanan tidak dibakar di sudut halaman sekolah', 'membiarkan sekolah penuh timbunan sampah bau yang tak tersentuh petugas', 'Forum Kebersihan'],
            ['supaya pembagian nilai tugas kelompok dilengkapi log kontribusi individu', 'merusak semangat gotong royong dan menumbuhkan sifat individualistis siswa', 'Diskusi Evaluasi'],
            ['supaya pengemudi kendaraan di dekat gerbang sekolah menurunkan kecepatan', 'menghukum seluruh pengendara dan melumpuhkan arus perjalanan warga pekerja', 'Forum Lalu Lintas'],
            ['supaya iklan minuman tinggi gula tidak dipasang di papan olahraga siswa', 'membatasi kebebasan berusaha UMKM dan mengatur isi dapur setiap keluarga', 'Debat Kesehatan'],
            ['supaya waktu penggunaan ponsel di meja belajar diatur dengan jeda fokus', 'memutuskan hubungan pertemanan remaja dan mengurung siswa di ruang hampa teknologi', 'Forum Orang Tua'],
            ['supaya materi pelajaran menulis bertumpu pada masalah lingkungan sekitar siswa', 'menghapus kekayaan teori sastra klasik serta kaidah kebahasaan baku', 'Diskusi Bahasa'],
            ['supaya siswa berlatih berbicara dua menit dengan kartu poin ringkas', 'memaksa pelajar berpidato asal-asalan tanpa persiapan teks yang matang', 'Klub Public Speaking'],
            ['supaya kegiatan bakti sosial disesuaikan dulu dengan kebutuhan nyata warga', 'menolak semangat berbagi spontan dan mempersulit niat baik membantu sesama', 'Forum Sosial'],
            ['supaya pengeras suara panggung pentas dijaga agar tidak melampaui batas nyaman', 'mematikan semarak acara sekolah dan menghendaki acara hening seperti ruang ujian', 'Rapat Acara'],
            ['supaya foto pribadi teman tidak diunggah sembarangan tanpa izin pemiliknya', 'melarang pendokumentasian kenangan kegiatan sekolah bersama seangkatan', 'Diskusi Privasi'],
            ['supaya latihan olahraga pagi disertai pemanasan dan pendinginan cukup', 'menghilangkan semangat kompetitif atlet pelajar demi latihan santai semata', 'Forum Olahraga'],
            ['supaya judul berita buletin sekolah tetap akurat sesuai fakta wawancara', 'membuat media siswa terasa membosankan, kaku, dan tak diminati pembaca muda', 'Redaksi Sekolah'],
            ['supaya kebiasaan mencontek saat ulangan harian ditindak tegas dan dibina jujur', 'tidak peduli pada tekanan mental siswa yang sedang kesulitan memahami soal', 'Forum Karakter'],
            ['supaya atap gedung sekolah dimanfaatkan bertahap bagi panel surya pendidikan', 'menghabiskan seluruh anggaran buku ajar hanya demi membeli mesin pembangkit mahal', 'Rapat Energi'],
            ['supaya bangunan cagar budaya tua difungsikan aktif sebagai ruang baca publik', 'mengubah situs sejarah sakral menjadi tempat hiburan ramai yang menghilangkan kesuciannya', 'Forum Heritage'],
            ['supaya tugas resensi buku memberi kebebasan memilih dua judul favorit siswa', 'menurunkan kewajiban membaca karya sastra wajib nasional dari daftar bacaan kelas', 'Diskusi Literasi'],
            ['supaya pencahayaan alami dan ventilasi silang jendela dioptimalkan di ruang kelas', 'mematikan semua lampu dan pendingin udara di tengah siang terik tanpa peduli kenyamanan', 'Forum Sarpras'],
            ['supaya pelajar mengecek izin edar resmi produk sebelum membeli suplemen daring', 'mengajarkan sikap curiga berlebihan terhadap semua produk buatan anak negeri', 'Diskusi Konsumen'],
            ['supaya guru memberi jeda berpikir lima detik setelah bertanya dalam diskusi', 'membuat jam pelajaran terbuang sia-sia dalam keheningan tanpa pembahasan materi tuntas', 'Evaluasi Belajar']
        ],
        // 8: Otoritas tidak relevan (tokoh ahli di luar bidangnya dipakai sebagai bukti sah)
        [
            ['aktor film laga papan atas', 'keahlian akting di film aksi', 'obat herbal tersebut secara klinis menyembuhkan penyakit jantung tanpa perlu dokter', 'Literasi Iklan'],
            ['penyerang tim nasional sepak bola', 'prestasi olahraga di lapangan hijau', 'rumus baru ekonomi makro itu pasti bebas krisis bagi negara berkembang', 'Forum Ekonomi'],
            ['penyanyi musik pop idola remaja', 'popularitas lagu dan konser', 'desain konstruksi jembatan bentang panjang kota itu aman secara teknik sipil', 'Diskusi Kota'],
            ['pelukis abstrak peraih penghargaan seni', 'kreativitas seni rupa', 'teori perubahan struktur atmosfer Bumi dalam studi meteorologi tersebut keliru total', 'Forum Sains'],
            ['koki selebritas acara memasak televisi', 'keahlian meracik resep kuliner', 'aplikasi investasi aset berisiko tinggi ini dijamin memberi untung pasti setiap bulan', 'Literasi Keuangan'],
            ['atlet bulu tangkis juara dunia', 'ketangkasan di arena bulu tangkis', 'metode belajar menghafal cepat tanpa memahami konteks adalah cara terbaik menulis esai', 'Diskusi Literasi'],
            ['komedian tunggal paling terkenal tahun ini', 'kepiawaian melucu di panggung hiburan', 'pasal perlindungan data dalam rancangan undang-undang digital tidak punya celah hukum', 'Forum Digital'],
            ['pembalap sepeda motor profesional', 'kecepatan mengendarai motor sirkuit', 'formula pupuk cair terbaru ini pasti cocok untuk seluruh jenis tanah rawa pesisir', 'Diskusi Pertanian'],
            ['desainer busana panggung internasional', 'cita rasa estetika tata busana', 'vaksinasi rutin tidak perlu dilakukan karena sistem imun anak cukup diperkuat musik klasik', 'Cek Fakta Medis'],
            ['pembawa acara kuis televisi populer', 'kelancaran memandu acara hiburan', 'teknologi panel surya tidak akan pernah sanggup menyalakan satu bangunan gedung pun', 'Forum Energi'],
            ['penari kontemporer peraih medali budaya', 'keindahan koreografi gerak tari', 'kode enkripsi perbankan modern mudah ditembus hanya menggunakan satu perintah dasar', 'Keamanan Siber'],
            ['juara lomba gim elektronik antarnegara', 'refleks cepat bermain gim video', 'pengelolaan tata kelola hutan mangrove paling efektif cukup diserahkan tanpa aturan daerah', 'Forum Lingkungan'],
            ['fotografer pernikahan papan atas', 'keahlian mengatur sudut pencahayaan foto', 'kualitas air baku sungai kota ini aman diminum langsung tanpa uji baku mutu laboratorium', 'Diskusi Air Bersih'],
            ['bintang sinetron harian berperingkat tinggi', 'ketenaran peran di layar kaca', 'sejarah asal-usul aksara kuno wilayah timur Nusantara baru muncul dua abad lalu', 'Kajian Sejarah'],
            ['pebasket profesional liga nasional', 'keahlian mencetak angka di lapangan', 'aturan pemakaian tanda koma sebelum kata penghubung dalam EYD sudah tidak berlaku lagi', 'Diskusi Bahasa'],
            ['penata rambut langganan para figur publik', 'keterampilan menata gaya rambut', 'komponen mesin bus listrik kota mudah terbakar apabila melintasi genangan hujan biasa', 'Forum Transportasi'],
            ['pengisi suara animasi anak-anak terkenal', 'kemampuan menirukan berbagai karakter suara', 'kandungan gizi makanan instan sama lengkapnya dengan menu sayur segar rumahan', 'Artikel Gizi'],
            ['juara nasional kontes kecantikan muda', 'kepercayaan diri tampil di panggung', 'sistem pengajaran matematika berbasis hafalan rumus jauh lebih efektif daripada pemecahan masalah', 'Diskusi Pendidikan'],
            ['sutradara video klip musik populer', 'selera penyutradaraan klip visual', 'penyebab utama kelangkaan beras di pasar adalah kesalahan penanggalan kalender musim', 'Forum Pangan'],
            ['pesulap televisi terkenal dengan trik panggung', 'kelihaian mengelabui pandangan penonton', 'lapisan ozon stratosfer dapat dipulihkan seketika hanya lewat doa bersama tanpa mengurangi gas emisi', 'Artikel Iklim'],
            ['peraih medali emas renang gaya bebas', 'kecepatan berenang di lintasan air', 'prosedur audit keuangan koperasi siswa cukup dicatat lisan tanpa bukti nota pengeluaran', 'Forum Organisasi'],
            ['bintang iklan minuman ringan remaja', 'daya tarik penampilan di iklan komersial', 'karya tulis fiksi sama sekali tidak perlu memakai kaidah kalimat efektif Bahasa Indonesia', 'Diskusi Menulis'],
            ['koreografer panggung konser musik besar', 'penguasaan tata gerak panggung', 'gejala gempa tektonik selalu dapat diramal tepat hingga jam kejadian menggunakan bentuk awan', 'Mitigasi Bencana'],
            ['pencipta karakter komik hiburan populer', 'bakat menggambar ilustrasi cerita lucu', 'aturan perlindungan hak cipta perangkat lunak tidak berlaku bagi aplikasi yang dipakai di sekolah', 'Forum Hukum'],
            ['pembaca berita acara gosip akhir pekan', 'kelancaran membaca naskah hiburan', 'durasi tidur tiga jam per malam sudah cukup sehat bagi pelajar jika disertai kopi manis', 'Kesehatan Remaja'],
            ['juara kontes menyanyi pencarian bakat', 'kemerduan vokal di panggung musik', 'kebijakan pembatasan laju kendaraan di zona sekolah tidak menurunkan tingkat kecelakaan', 'Forum Lalu Lintas'],
            ['pelatih tim esports tingkat kampus', 'strategi permainan daring', 'desain ventilasi silang bangunan tropis tidak berpengaruh terhadap suhu dalam ruang kelas', 'Arsitektur Sekolah'],
            ['kolektor mobil antik tersohor di kota', 'pengetahuan mengoleksi kendaraan lawas', 'kurikulum literasi membaca dan numerasi nasional lebih baik dihapus dan diganti pelajaran hiburan', 'Debat Pendidikan']
        ]
    ];

    var LOGIKA_BINGKAI = {
        0: [
            function (s) { return s[0] + ', jadi dapat dipastikan bahwa ' + s[1] + '.'; },
            function (s) { return 'Faktanya ' + low(s[0]) + '; ini sudah cukup membuktikan bahwa ' + s[1] + '.'; },
            function (s) { return 'Baru saja kujumpai ' + low(s[0]) + ', artinya ' + s[1] + '!'; },
            function (s) { return 'Kalau ' + low(s[0]) + ', jelas sekali bahwa ' + s[1] + '.'; },
            function (s) { return 'Coba lihat, ' + low(s[0]) + '. Oleh karena itu, ' + s[1] + '.'; },
            function (s) { return 'Pengalamanku jelas menunjukkan ' + low(s[0]) + ', maka pastilah ' + s[1] + '.'; },
            function (s) { return 'Tidak usah meneliti lebih luas: ' + low(s[0]) + ', berarti ' + s[1] + '.'; },
            function (s) { return 'Berdasarkan kenyataan singkat bahwa ' + low(s[0]) + ', kesimpulannya ialah ' + s[1] + '.'; },
            function (s) { return 'Mengapa masih ragu? Sudah terbukti ' + low(s[0]) + ', tentu saja ' + s[1] + '.'; },
            function (s) { return 'Satu kejadian kecil pun sudah terang: ' + low(s[0]) + ', sehingga ' + s[1] + '.'; }
        ],
        1: [
            function (s) { return cap(s[0]) + ' itu tidak perlu dipertimbangkan, sebab ' + s[1] + '.'; },
            function (s) { return 'Bagaimana kita bisa menerima ' + s[0] + ' darinya kalau ' + s[1] + '?'; },
            function (s) { return 'Jangan dengarkan ' + s[0] + ' yang ia ajukan; lihat saja, ' + s[1] + '!'; },
            function (s) { return 'Argumen soal ' + s[0] + ' otomatis gugur dengan sendirinya karena ' + s[1] + '.'; },
            function (s) { return 'Dia tidak berhak membahas ' + s[0] + ' mengingat ' + s[1] + '.'; },
            function (s) { return 'Pembicaraannya tentang ' + s[0] + ' pasti keliru karena jelas ' + s[1] + '.'; },
            function (s) { return 'Tak usah repot memeriksa data ' + s[0] + ' miliknya; toh ' + s[1] + '.'; },
            function (s) { return 'Siapa pun tahu ' + s[0] + ' darinya tidak sahih sebab faktanya ' + s[1] + '.'; },
            function (s) { return 'Mengapa repot-repot menanggapi ' + s[0] + ' dari orang yang ' + s[1] + '?'; },
            function (s) { return 'Selama ' + s[1] + ', semua pembelaannya mengenai ' + s[0] + ' tak layak didengar.'; }
        ],
        2: [
            function (s) { return 'Jika kita berani ' + s[0] + ', tak lama kemudian ' + s[1] + '!'; },
            function (s) { return 'Begitu sekolah mulai ' + s[0] + ', bersiaplah menerima akibatnya bahwa ' + s[1] + '.'; },
            function (s) { return 'Melangkah sedikit saja untuk ' + s[0] + ' sama artinya membuka jalan hingga ' + s[1] + '.'; },
            function (s) { return 'Hari ini memang baru ' + s[0] + ', tetapi besok pasti merembet sampai ' + s[1] + '.'; },
            function (s) { return 'Tolak mentah-mentah ide ' + s[0] + ', sebab sekali disetujui niscaya ' + s[1] + '.'; },
            function (s) { return 'Jangan beri celah untuk ' + s[0] + ' kalau kita tidak ingin melihat ' + s[1] + '.'; },
            function (s) { return 'Sekali peraturan melonggar demi ' + s[0] + ', efek dominonya berujung pada ' + s[1] + '.'; },
            function (s) { return 'Menerima usul ' + s[0] + ' kelihatan sepele, padahal ujungnya pasti ' + s[1] + '!'; },
            function (s) { return 'Kalau hari ini ' + s[0] + ' dibiarkan lolos, sebentar lagi tak terelakkan bahwa ' + s[1] + '.'; },
            function (s) { return 'Ingat baik-baik: kompromi untuk ' + s[0] + ' akan menyeret kita langsung ke keadaan ' + s[1] + '.'; }
        ],
        3: [
            function (s) { return 'Pilih saja salah satu: kita ' + s[0] + ', atau kita ' + s[1] + '.'; },
            function (s) { return 'Hanya ada dua kubu di sini—apakah kamu setuju ' + s[0] + ', atau memang mau ' + s[1] + '?'; },
            function (s) { return 'Tidak ada jalan tengah: antara kita wajib ' + s[0] + ' atau bersiap ' + s[1] + '.'; },
            function (s) { return 'Tentukan sikapmu sekarang! Jika menolak ' + s[0] + ', berarti kamu mendukung ' + s[1] + '.'; },
            function (s) { return 'Persoalan ini hitam-putih: kalau bukan ' + s[0] + ', ya berarti harus ' + s[1] + '.'; },
            function (s) { return 'Kita terjepit di dua pilihan mutlak: langsung ' + s[0] + ' atau selamanya ' + s[1] + '.'; },
            function (s) { return 'Siapa pun yang ragu untuk ' + s[0] + ' pada dasarnya sedang menghendaki ' + s[1] + '.'; },
            function (s) { return 'Forum ini cuma menawarkan dua takdir: berani ' + s[0] + ' atau pasrah ' + s[1] + '.'; },
            function (s) { return 'Berhentilah mencari kompromi; pilihannya cuma mau ' + s[0] + ' atau rela ' + s[1] + '!'; },
            function (s) { return 'Kalau bukan kubu yang membela ' + s[0] + ', pasti kelompok yang rela melihat ' + s[1] + '.'; }
        ],
        4: [
            function (s) { return cap(s[0]) + ', maka jelas bahwa ' + s[1] + '.'; },
            function (s) { return 'Lihat saja buktinya: ' + s[0] + '. Artinya pasti ' + s[1] + '!'; },
            function (s) { return 'Tidak mungkin keliru apabila ' + s[0] + '; itu menandakan ' + s[1] + '.'; },
            function (s) { return 'Karena sekarang ' + s[0] + ', kita harus yakin bahwa ' + s[1] + '.'; },
            function (s) { return 'Kenapa masih bertanya? Sudah terlihat ' + s[0] + ', jadi tentulah ' + s[1] + '.'; },
            function (s) { return 'Fakta bahwa ' + s[0] + ' sudah menjadi bukti paling sahih bahwa ' + s[1] + '.'; },
            function (s) { return 'Ikuti saja arus yang ada sebab ' + s[0] + ', dan otomatis ' + s[1] + '.'; },
            function (s) { return 'Mana mungkin begitu banyak orang salah? Buktinya ' + s[0] + ', berarti ' + s[1] + '.'; },
            function (s) { return 'Popularitas berbicara keras: ' + s[0] + ', sehingga ' + s[1] + '.'; },
            function (s) { return 'Jangan melawan suara ramai! Saat ' + s[0] + ', kesimpulannya pasti ' + s[1] + '.'; }
        ],
        5: [
            function (s) { return cap(s[0]) + '; jadi pasti ' + s[1] + '.'; },
            function (s) { return 'Urutannya terang benderang: ' + s[0] + ', oleh sebab itu ' + s[1] + '.'; },
            function (s) { return 'Tidak usah dicari alasan rumit—karena ' + s[0] + ', langsung terbukti bahwa ' + s[1] + '.'; },
            function (s) { return 'Bagaimana lagi penjelasannya? Buktinya ' + s[0] + ', artinya ' + s[1] + '!'; },
            function (s) { return 'Dari rangkaian waktu ketika ' + s[0] + ', tampak nyata bahwa ' + s[1] + '.'; },
            function (s) { return 'Kejadian pertama membuktikan segalanya: ' + s[0] + ', maka penyebabnya jelas ' + s[1] + '.'; },
            function (s) { return 'Kalau tidak percaya, lihat catatan ini: ' + s[0] + ', yang membuktikan ' + s[1] + '.'; },
            function (s) { return 'Dua hal ini muncul beriringan sebab ' + s[0] + ', sehingga mutlak bahwa ' + s[1] + '.'; },
            function (s) { return 'Sudah berulang terjadi bahwa ' + s[0] + '; itu pertanda langsung ' + s[1] + '.'; },
            function (s) { return 'Jelas sekali hubungannya: setelah ' + s[0] + ', maka ' + s[1] + '.'; }
        ],
        6: [
            function (s) { return cap(s[0]) + ', sehingga masuk akal disimpulkan bahwa ' + s[1] + '.'; },
            function (s) { return 'Selama ' + s[0] + ', siapa pun boleh meyakini secara sah bahwa ' + s[1] + '.'; },
            function (s) { return 'Coba bantah kalau sanggup! Faktanya ' + s[0] + ', jadi pasti ' + s[1] + '.'; },
            function (s) { return 'Mengingat ' + s[0] + ', tak ada alasan menolak kesimpulan bahwa ' + s[1] + '.'; },
            function (s) { return 'Karena sampai detik ini ' + s[0] + ', maka terbuktilah sudah bahwa ' + s[1] + '!'; },
            function (s) { return 'Kau sendiri tidak punya bukti penyangkalan—' + s[0] + ', artinya memang ' + s[1] + '.'; },
            function (s) { return 'Kekosongan data pun berbicara jelas: sebab ' + s[0] + ', tentulah ' + s[1] + '.'; },
            function (s) { return 'Bila bukti sebaliknya tak tersedia dan ' + s[0] + ', kesimpulan tunggalnya adalah ' + s[1] + '.'; },
            function (s) { return 'Jangan meragukan klaim ini selama ' + s[0] + '; itu artinya ' + s[1] + '.'; },
            function (s) { return 'Pengetahuan belum membantahnya—' + s[0] + ', maka wajib diterima bahwa ' + s[1] + '.'; }
        ],
        7: [
            function (s) { return 'Kau mengusulkan ' + s[0] + '? Oh, jadi maksudmu ' + s[1] + '?!'; },
            function (s) { return 'Pendapat yang meminta ' + s[0] + ' itu keterlaluan, karena artinya ' + s[1] + '!'; },
            function (s) { return 'Kenapa dia terus mendesak ' + s[0] + '? Rupanya tujuan sebenarnya ialah ' + s[1] + '.'; },
            function (s) { return 'Di balik usul ' + s[0] + ', tersembunyi agenda ekstrem bahwa ' + s[1] + '.'; },
            function (s) { return 'Kita harus menolak ajakan ' + s[0] + ' karena akibat nyatanya berarti ' + s[1] + '!'; },
            function (s) { return 'Aneh sekali usul ' + s[0] + ' itu—kalau diikuti, berarti ' + s[1] + '!'; },
            function (s) { return 'Pihak sebelah mengira usul ' + s[0] + ' mulia, padahal ujung-ujungnya hanya ' + s[1] + '.'; },
            function (s) { return 'Sungguh tidak bertanggung jawab mendorong ' + s[0] + ' yang artinya menyetujui ' + s[1] + '.'; },
            function (s) { return 'Inti usulanmu soal ' + s[0] + ' tidak lebih dari upaya yang berujung ' + s[1] + ', bukan?'; },
            function (s) { return 'Menyetujui usul ' + s[0] + ' hanyalah kedok indah padahal artinya ' + s[1] + '.'; }
        ],
        8: [
            function (s) { return 'Bahkan seorang ' + s[0] + ' ternama pun menegaskan bahwa ' + s[2] + ', jadi klaim ini pasti benar.'; },
            function (s) { return 'Kita tak perlu meragukan bahwa ' + s[2] + ', sebab ' + s[0] + ' favorit publik sendiri sudah mengucapkannya.'; },
            function (s) { return 'Berdasarkan wibawa ' + s[0] + ' dengan ' + s[1] + 'nya, jelas terbukti bahwa ' + s[2] + '.'; },
            function (s) { return 'Mengapa masih meminta bukti teknis kalau ' + s[0] + ' dunia saja bilang ' + s[2] + '?'; },
            function (s) { return 'Pernyataan bahwa ' + s[2] + ' sudah sangat sahih karena dikutip langsung oleh ' + s[0] + '.'; },
            function (s) { return 'Dengan reputasi ' + s[1] + ' yang dimiliki ' + s[0] + ' itu, kesaksiannya bahwa ' + s[2] + ' mustahil salah.'; },
            function (s) { return 'Sudah ditegaskan secara meyakinkan oleh ' + s[0] + ' di media bahwa ' + s[2] + '.'; },
            function (s) { return 'Kalau seorang ' + s[0] + ' sukses saja sudah meyakini ' + s[2] + ', berarti pelajar wajib percaya.'; },
            function (s) { return 'Rujukan utamanya amat kuat: tokoh ' + s[0] + ' terkenal menyatakan bahwa ' + s[2] + '!'; },
            function (s) { return 'Prestasi ' + s[1] + ' menjadikan ucapan ' + s[0] + ' mengenai ' + s[2] + ' otomatis tak terbantahkan.'; }
        ]
    };

    var LOGIKA_PEN = [
        function (s) { return 'Menarik simpulan umum (' + s[1] + ') hanya dari sampel amat terbatas (' + low(s[0]) + ') merupakan generalisasi tergesa-gesa.'; },
        function (s) { return 'Menolak gagasan (' + s[0] + ') dengan menyerang kondisi pribadi penuturnya (' + s[1] + ') disebut serangan pribadi (ad hominem).'; },
        function (s) { return 'Meramalkan satu kebijakan kecil (' + s[0] + ') langsung memicu bencana ekstrem beruntun (' + s[1] + ') tanpa bukti kausal disebut lereng licin.'; },
        function (s) { return 'Memaksa hanya dua kutub ekstrem ("' + s[0] + '" atau "' + s[1] + '") sambil mengabaikan alternatif jalan tengah adalah dilema palsu.'; },
        function (s) { return 'Menjadikan popularitas atau ramainya pengikut (' + s[0] + ') sebagai bukti kebenaran (' + s[1] + ') disebut sesat pikir ikut-ikutan (bandwagon).'; },
        function (s) { return 'Menganggap dua kejadian yang kebetulan berurutan/bersamaan (' + low(s[0]) + ') pasti berhubungan sebab-akibat (' + s[1] + ') adalah sebab-akibat keliru.'; },
        function (s) { return 'Menyimpulkan sesuatu pasti benar/salah hanya karena belum terbukti sebaliknya (' + low(s[0]) + ') merupakan argumen dari ketidaktahuan.'; },
        function (s) { return 'Memelintir maksud usulan lawan (' + s[0] + ') menjadi versi ekstrem (' + s[1] + ') agar mudah diserang adalah orang-orangan sawah (straw man).'; },
        function (s) { return 'Menjadikan ' + s[0] + ' (' + s[1] + ') sebagai bukti sah atas topik di luar bidang keahliannya adalah otoritas tidak relevan.'; }
    ];

    /* =====================================================================
       5. MATRIKS SEMANTIK DUEL TANGGAPAN (25 BIDANG x 9 MOSI x 11 FORUM = 2.475 + 25 CORE = 2.500)
       ===================================================================== */
    // Tiap item mosi ringkas: [klaimLawan, tanggapanTepat, salahAdHom, salahDilema, salahBandwagon, penInti, src]
    // Dibingkai oleh 11 konteks forum & variasi pengucapan klaim -> 225 x 11 = 2.475 unik
    var DEBAT_MOTIONS = [
        // 1-9: Pendidikan & Literasi
        ['Membaca buku fiksi hanya membuang waktu jam belajar ujian karena tidak berisi rumus pelajaran', 'Fiksi bermutu memperluas kosakata, daya empati, dan kemampuan memahami alur teks kompleks yang langsung membantu menjawab soal literasi.', 'Kau berkata begitu karena tidak pernah sanggup menamatkan satu novel pun.', 'Pilih saja: membaca buku pelajaran seumur hidup atau gagal ujian akhir nanti.', 'Semua siswa berprestasi pasti mengoleksi ratusan novel fiksi di kamarnya.', 'Membuktikan manfaat literasi fiksi terhadap keterampilan membaca analitis', 'Forum Literasi'],
        ['Menulis esai di kelas terlalu lama prosesnya dibanding mengerjakan soal pilihan ganda cepat', 'Soal pilihan ganda mengukur pengenalan cepat, sedangkan menulis esai melatih kemampuan menata alasan, memilih bukti, dan mempertahankan gagasan utuh.', 'Hanya siswa malas berpikirlah yang selalu mencari soal tebak-tebakan pilihan ganda.', 'Kalau tugas esai dihapus, besok semua pelajar lupa total cara merangkai kalimat.', 'Semua sekolah unggul selalu mengadakan ujian esai tanpa pilihan ganda.', 'Menjelaskan peran unik menulis esai bagi kematangan bernalar', 'Teks Argumentasi Pilihan'],
        ['Latihan berbicara di depan kelas tidak perlu diwajibkan bagi siswa yang sudah rajin menulis rapi', 'Menyampaikan gagasan secara lisan dengan tatap mata dan intonasi terukur melatih kecakapan komunikasi yang dibutuhkan di musyawarah maupun dunia kerja.', 'Anak yang takut maju ke depan biasanya memang tidak siap mengerjakan materi.', 'Antara kau berani tampil berbicara sekarang atau selamanya dikucilkan dari diskusi.', 'Semua pemimpin terkenal selalu suka berbicara lantang setiap hari di depan umum.', 'Menempatkan keterampilan lisan sebagai pelengkap penting kemampuan menulis', 'Handout Debat'],
        ['Pojok baca di selasar kelas akan segera kotor dan berantakan karena tidak ada petugas jaga tetap', 'Ketertiban pojok baca dapat dijaga lewat jadwal piket bergilir kelas dan daftar pinjam sederhana tanpa perlu petugas khusus sepanjang hari.', 'Siswa yang pesimis pasti tidak pernah mau ikut merapikan rak buku sekolah.', 'Kalau rak baca koridor dibongkar, minat membaca seluruh murid langsung punah.', 'Di mana-mana pojok baca sukses berjalan otomatis karena semua siswa sudah sadar penuh.', 'Menawarkan sistem pengelolaan praktis atas kekhawatiran lawan', 'Forum Perpustakaan'],
        ['Mengoreksi kesalahan ejaan tugas siswa terlalu ketat dapat mematikan semangat mereka menulis panjang', 'Umpan balik ejaan yang diberikan hangat bersama pujian atas kekuatan gagasan justru membantu penulis tampil lebih jelas tanpa mengurangi keberaniannya.', 'Penulis yang malas mengecek EYD memang tidak layak dipuji sama sekali tulisannya.', 'Pilih saja: tulisan rapi tanpa jiwa atau karangan bebas yang berantakan tak terbaca.', 'Seluruh penerbit besar selalu menolak tulisan yang ada satu saja salah ketik.', 'Menyeimbangkan apresiasi isi gagasan dengan pembinaan kaidah bahasa', 'Panduan Guru & Siswa'],
        ['Diskusi kelompok sering dikuasai satu dua siswa vokal sehingga lebih baik diganti tugas individu selalu', 'Pembagian peran jelas seperti pencatat bukti, penyampai argumen, dan penanya wajib memberi ruang adil bagi setiap anggota berpartisipasi.', 'Anak pendiam di kelompok memang biasanya tidak menyiapkan bahan sebelum datang.', 'Kalau diskusi kelas dihentikan, kemampuan bekerja sama generasi muda musnah.', 'Semua pelajar zaman sekarang memang menyukai kerja kelompok di mana saja.', 'Mengatasi dominasi kelompok melalui pengaturan peran terstruktur', 'Forum Kelas'],
        ['Membaca berita tajuk rencana terlalu berat bahasanya bagi pelajar tingkat SMP dan awal SMA', 'Guru dapat memilih tajuk rencana isu lokal ringan lalu membimbing peta struktur klaim-bukti agar siswa terbiasa membaca opini bermutu bertahap.', 'Membaca berita hiburan saja sudah menunjukkan betapa dangkalnya wawasan pelajar.', 'Kalau tidak baca tajuk rencana tiap pagi, siswa mustahil lulus ujian Bahasa Indonesia.', 'Hampir semua orang dewasa membaca tajuk rencana sambil sarapan tiap hari.', 'Menawarkan pendampingan bertahap sesuai tingkat keterbacaan pelajar', 'Artikel Media Massa'],
        ['Menulis rangkuman dengan tangan sudah ketinggalan zaman karena menyalin catatan ke aplikasi jauh lebih cepat', 'Meringkas ulang dengan kalimat sendiri di kertas memaksa otak menyaring gagasan inti daripada sekadar menyalin mentah tanpa mencerna makna.', 'Anak yang mengandalkan ketikan cepat biasanya hanya malas menggerakkan tangannya.', 'Jika semua catatan dipindah ke ponsel, daya ingat seluruh siswa hancur seketika.', 'Semua juara kelas di seluruh kota tetap memakai buku tulis tangan bertinta warna.', 'Membandingkan kedalaman pemrosesan kognitif antara menyalin cepat dan meringkas aktif', 'Artikel Psikologi Belajar'],
        ['Menguji pemahaman bacaan lewat soal uraian sulit menyamakan standar penilaian antar-pemeriksa', 'Penyusunan rubrik penilaian transparan dengan kriteria klaim, bukti, dan penalaran yang jelas menjaga konsistensi skor tetap objektif dan adil.', 'Penilai yang mengeluh soal uraian artinya kurang teliti dalam bekerja.', 'Pilih antara ujian pilihan ganda serba hafalan atau penilaian acak sesuka hati.', 'Semua ujian internasional selalu penuh soal uraian panjang tanpa pilihan ganda.', 'Menjawab kendala objektivitas dengan standar rubrik penilaian terukur', 'Handout Asesmen'],

        // 10-18: Teknologi & AI
        ['Menggunakan AI pemeriksa tata bahasa sama saja melakukan kecurangan dalam mengerjakan tugas menulis', 'Memakai alat bantu untuk meninjau kesalahan ejaan dan kejelasan kalimat setelah draf ide ditulis sendiri tetap etis selama gagasan serta argumen berasal dari penulis.', 'Hanya orang kuno yang takut pada perkembangan perangkat lunak modern.', 'Kalau memeriksa ejaan lewat AI dilarang, berarti siswa tak boleh memakai kamus ejaan juga.', 'Semua penulis profesional sekarang selalu meminta AI menulis seluruh naskahnya.', 'Membedakan bantuan penyuntingan teknis dari plagiarisme gagasan', 'Debat AI Pendidikan'],
        ['Belajar lewat video tutorial singkat membuat siswa tidak perlu lagi membaca modul teks panjang', 'Video membantu gambaran visual cepat, namun teks tertulis tetap unggul untuk meninjau detail argumen, definisi tepat, dan rujukan cepat.', 'Orang yang cuma nonton video singkat pasti malas berpikir mendalam.', 'Jika modul teks dihapus, maka tak ada lagi siswa yang mampu memahami kontrak hukum.', 'Semua pelajar zaman sekarang memang cuma kuat fokus menonton tiga puluh detik.', 'Menempatkan video dan teks secara saling melengkapi bukan saling menggusur', 'Forum Media Belajar'],
        ['Memblokir semua situs umum di jaringan Wi-Fi sekolah justru membatasi sumber riset ilmiah siswa', 'Penyaringan terukur hanya membatasi situs tidak aman dan gim, sementara akses perpustakaan digital serta jurnal pendidikan tetap terbuka penuh untuk riset.', 'Siswa yang protes pemblokiran pasti cuma ingin membuka media hiburan saat belajar.', 'Pilih saja: internet bebas penuh virus penipuan atau jaringan tertutup tanpa akses riset.', 'Semua sekolah maju tidak pernah memblokir satu pun halaman web di jaringannya.', 'Menjelaskan kebijakan penyaringan selektif berbasis daftar aman pendidikan', 'Rapat Teknologi'],
        ['Mengaktifkan verifikasi dua langkah di akun sekolah merepotkan siswa yang sering lupa membawa ponsel', 'Kode cadangan tercetak atau akses persetujuan perangkat terpercaya melindungi akun tugas dan rapor dari peretasan tanpa menghambat saat darurat.', 'Pelajar yang selalu lupa kata sandi memang belum siap memakai fasilitas digital.', 'Sekali lupa membawa ponsel hari ini, seluruh masa depan nilai ujianmu hilang.', 'Jutaan pengguna internet dunia memakai sandi tanggal lahir dan akunnya baik-baik saja.', 'Menyediakan mekanisme cadangan agar keamanan tetap praktis', 'Forum Keamanan Siber'],
        ['Mempelajari cara kerja algoritma media sosial tidak penting bagi siswa jurusan non-informatika', 'Memahami cara beranda memilih konten membantu setiap warga digital menyadari ruang gema opini dan menghindari manipulasi emosi berita viral.', 'Hanya orang yang ingin jadi pembuat aplikasi yang perlu tahu soal algoritma.', 'Kalau tidak belajar kode program hari ini, besok semua pekerjaanmu diambil mesin.', 'Semua figur publik pintar selalu membaca kode pemrograman tiap akhir pekan.', 'Menjelaskan relevansi literasi algoritma bagi seluruh pelajar sebagai warga digital', 'Handout Literasi Digital'],
        ['Memakai buku digital di kelas membuat biaya pembelian bahan ajar cetak langsung turun menjadi nol', 'Buku digital memang hemat cetak, tetapi tetap memerlukan pengadaan perangkat layar, perawatan baterai, serta pelatihan penggunaan yang juga perlu dihitung anggarannya.', 'Pengusul ide buku digital itu pasti tidak pernah memikirkan kondisi siswa di desa.', 'Jika sekolah memakai buku digital sepenuhnya, semua mata siswa langsung rusak seketika.', 'Semua sekolah favorit di ibu kota sudah meninggalkan buku kertas sepenuhnya.', 'Mengajak perhitungan biaya total secara realistis tanpa menolak manfaat digital', 'Rapat Anggaran'],
        ['Berbagi dokumen tugas melalui tautan umum mempercepat kerja sama kelompok daripada mengirim berkas terpisah', 'Kolaborasi daring memang cepat, tetapi pembatasan izin akses hanya ke alamat akun anggota kelompok wajib dipasang agar draf tidak diubah pihak luar.', 'Orang yang terlalu takut tautannya bocor hanya menyembunyikan hasil salinan.', 'Kalau berkas dibagi lewat tautan, besok semua rahasia tugas satu sekolah dicuri orang.', 'Semua kantor modern membagikan seluruh dokumen pentingnya lewat tautan bebas umum.', 'Memadukan kemudahan kolaborasi daring dengan pengaturan hak akses aman', 'Literasi Siber'],
        ['Memotret papan tulis jauh lebih praktis daripada mencatat poin diskusi selama jam pelajaran', 'Foto papan tulis sering menumpuk tidak dibaca ulang; mencatat poin singkat disertai tanda tanya atas hal yang belum dipahami langsung mengaktifkan pemahaman.', 'Siswa yang cuma memotret papan tulis memang niatnya malas membuka buku.', 'Menyimpan foto papan tulis otomatis akan membuat pelajar lupa seluruh cara menulis.', 'Di kampus mana pun mahasiswa tidak pernah menulis satu huruf pun dan cukup memotret.', 'Menjelaskan nilai kognitif mencatat aktif dibanding arsip gambar pasif', 'Forum Belajar Efektif'],
        ['Menyalakan kamera saat diskusi belajar daring sama sekali tidak memengaruhi mutu penyampaian gagasan', 'Ekspresi wajah saat menjelaskan argumen serta isyarat anggukan rekan menjaga interaksi manusiawi, selama tetap diberi kelonggaran jika sinyal siswa sedang lemah.', 'Siapa pun yang mematikan kamera saat rapat daring pasti sedang tidur di kasur.', 'Kalau kamera dimatikan lima menit saja, kelas daring langsung gagal tanpa manfaat.', 'Seluruh peserta rapat profesional selalu menyalakan kamera dengan pencahayaan studio.', 'Menghargai peran komunikasi nonverbal dengan tetap bijak terhadap kendala jaringan', 'Dialog Pembelajaran Daring'],

        // 19-27: Lingkungan & Tata Kota
        ['Memisahkan tempat sampah tiga warna di sekolah sia-sia karena petugas pengangkut luar sering mencampurnya kembali', 'Pemisahan di kelas tetap mempermudah bank sampah sekolah mengambil langsung botol plastik serta kertas bersih bernilai ekonomi sebelum masuk ke truk umum.', 'Petugas kebersihan memang tidak pernah peduli pada usaha siswa memilah sampah.', 'Jika tempat sampah tiga warna dicabut, besok lingkungan kota tenggelam lautan limbah.', 'Semua warga negara maju memilah sampah dengan sempurna sejak lahir.', 'Menunjukkan nilai ekonomi pemilahan hulu lewat kemitraan bank sampah sekolah', 'Forum Lingkungan'],
        ['Menghapus sedotan plastik di kantin membuat pembeli kesulitan meminum minuman dingin saat berjalan', 'Kantin cukup beralih pada sedotan kertas kokoh, gelas bermulut aman minum langsung, atau mendukung pembeli membawa sedotan logam guna ulang.', 'Pelajar yang selalu menuntut sedotan plastik terlalu manja dalam hal sepele.', 'Satu sedotan plastik lagi di kantin akan langsung membunuh seluruh penyu dunia besok pagi.', 'Semua kafe terkenal di pusat kota sudah berhenti memakai sedotan plastik sejak lama.', 'Menyajikan alternatif praktis pengganti sedotan plastik sekali pakai', 'Rapat Kantin Hijau'],
        ['Membuka lahan hijau di sudut sekolah lebih baik diaspal menjadi lapangan parkir motor tambahan', 'Mengorbankan resapan hijau untuk aspal memperparah genangan air hujan dan pantulan panas ke kelas; menata parkir teratur dan mendorong jalan kaki/sepeda lebih berkelanjutan.', 'Pemakai motor hanya ingin cepat pamer kendaraannya di halaman depan sekolah.', 'Jika satu pohon ditebang untuk parkir, seluruh suhu kelas langsung mendidih tak tertahankan.', 'Semua siswa teladan di kota besar memang berangkat dengan angkutan umum ramah lingkungan.', 'Menimbang dampak ekologis jangka panjang melawan solusi tata parkir teratur', 'Musyawarah Sekolah'],
        ['Lubang resapan biopori di taman kelas terlalu kecil ukurannya sehingga tidak berdampak mengatasi banjir besar', 'Ratusan lubang biopori tersebar di halaman membantu tanah menyerap hujan lokal lebih cepat dan mengurangi beban awal saluran drainase menuju sungai kota.', 'Orang yang meremehkan biopori pasti tidak pernah memegang bor tanah di lapangan.', 'Kalau tidak ada biopori di halaman, seluruh gedung sekolah pasti hanyut terendam air.', 'Semua perumahan modern wajib memiliki sepuluh lubang biopori di tiap terasnya.', 'Menjelaskan peran biopori sebagai bagian sistem resapan terdistribusi bukan solusi tunggal banjir besar', 'Artikel Tata Air'],
        ['Menggalakkan jalan kaki bersama ke sekolah di daerah tropis membuat siswa berkeringat bau sebelum jam pertama', 'Berangkat 15 menit lebih pagi saat udara masih teduh, memanfaatkan koridor pepohonan, dan membawa handuk kecil menjaga tubuh segar sekaligus bugar.', 'Hanya siswa malas bergerak yang selalu mencari alasan takut kepanasan matahari pagi.', 'Kalau jalan kaki tidak diwajibkan, angka obesitas di kelas kita langsung melonjak tinggi.', 'Di semua negara Eropa anak sekolah berjalan kaki dua kilometer setiap hari tanpa keluh.', 'Menawarkan kiat praktis menghadapi iklim tropis agar jalan kaki tetap nyaman', 'Forum Mobilitas'],
        ['Membersihkan sungai kota adalah tugas dinas kebersihan pemerintah, bukan tanggung jawab komunitas pelajar', 'Pemerintah memang bertugas mengelola pengerukan utama, namun pelajar berperan penting mencegah masuknya sampah rumah tangga dan memantau kebersihan aliran terdekat.', 'Pelajar yang cuci tangan dari soal sampah sungai berarti tak cinta tanah air.', 'Kalau murid tidak turun ke kali setiap Sabtu, seluruh sungai negeri akan mati selamanya.', 'Semua pemuda negara maju selalu mengikuti aksi bersih sungai setiap akhir pekan.', 'Membagi peran proporsional antara otoritas pemerintah dan tanggung jawab warga', 'Dialog Lingkungan'],
        ['Panel surya sekolah terlalu mahal investasi awalnya dibandingkan tetap membayar tagihan listrik biasa', 'Meskipun biaya pemasangan awal lebih tinggi, penghematan listrik bulanan di jam sekolah serta fungsi laboratorium energi terbarukan memberi manfaat jangka panjang.', 'Sekolah yang enggan pasang panel surya berarti tertutup pada inovasi teknologi masa depan.', 'Jika panel surya tidak segera dipasang tahun ini, tagihan listrik akan membuat sekolah tutup.', 'Setiap gedung sekolah modern di dunia kini sudah seratus persen ditenagai matahari.', 'Menghitung balik modal jangka panjang dan nilai edukatif investasi panel surya', 'Rapat Energi Bersih'],
        ['Menanam sayuran di halaman sekolah menghabiskan waktu belajar kelas tanpa hasil ekonomi sepadan', 'Merawat kebun produktif selama 15 menit di luar jam inti terhubung langsung dengan praktik IPA, pencatatan biaya hasil panen, dan kesadaran pangan sehat.', 'Kau takut menanam sayur karena khawatir tanganmu kotor terkena tanah kebun.', 'Tanpa kebun sekolah, generasi muda besok tidak lagi mengenal wujud tanaman pangan asli.', 'Semua sekolah peraih penghargaan nasional pasti mempunyai kebun hidroponik bertingkat.', 'Menjelaskan integrasi edukatif kebun sekolah terhadap pelajaran IPA dan ekonomi', 'Forum Adiwiyata'],
        ['Mengubah trotoar sempit menjadi lajur tambahan kendaraan bermotor efektif mengurai kemacetan jam sibuk', 'Menghilangkan trotoar justru memaksa pejalan kaki turun ke badan jalan yang sangat berbahaya dan mendorong lebih banyak orang terpaksa memakai kendaraan bermotor.', 'Pengendara mobil selalu bersikap egois merampas ruang hidup pengguna jalan kaki.', 'Jika trotoar dikorbankan hari ini, besok tidak akan ada warga yang berani keluar rumah.', 'Kota terbaik di seluruh benua selalu melebarkan trotoar dua kali lipat ukuran jalan.', 'Menunjukkan bahaya keselamatan dan efek berbalik dari penghapusan hak pejalan kaki', 'Debat Tata Kota'],

        // 28-36: Kesehatan, Kebugaran & Mental
        ['Sarapan di rumah tidak perlu diwajibkan kalau siswa bisa makan camilan besar saat jam istirahat pertama', 'Jeda dua jam pertama tanpa asupan pagi membuat kadar energi otak menurun saat pelajaran inti berlangsung, sedangkan makan berat saat istirahat singkat sering memicu kantuk.', 'Siswa yang melewatkan sarapan pasti karena semalaman begadang bermain ponsel.', 'Tidak pernah sarapan pagi pasti mengakibatkan kegagalan akademis seumur hidupmu.', 'Semua dokter sepakat tidak ada siswa sukses yang pernah melewatkan sarapan pagi.', 'Menjelaskan kebutuhan energi otak pada jam pelajaran awal sebelum jeda istirahat', 'Artikel Gizi Remaja'],
        ['Kantin sekolah sebaiknya bebas menjual minuman kekinian sangat manis agar siswa tidak jajan ke luar pagar', 'Kantin tetap dapat menyediakan minuman segar menarik berbasis buah asli dengan takaran gula terkontrol sehingga siswa betah di dalam sekolah tanpa risiko konsumsi gula berlebih.', 'Pedagang minuman manis hanya memikirkan untung tanpa peduli kesehatan ginjal anak.', 'Jika minuman manis dibiarkan dijual bebas, separuh pelajar bakal sakit dalam setahun.', 'Semua pelajar zaman sekarang memang selalu memilih minuman berkalori tinggi setiap siang.', 'Menawarkan variasi menu sehat menarik ketimbang memilih antara jajan luar atau gula berlebih', 'Forum Kantin Sehat'],
        ['Membicarakan tekanan stres belajar secara terbuka membuat pelajar terlihat lemah dan gampang menyerah', 'Mengenali gejala kelelahan mental sejak dini dan berkonsultasi dengan guru pembimbing justru memampukan siswa mencari strategi belajar lebih sehat dan tangguh.', 'Orang yang meremehkan kesehatan mental biasanya memang kurang berempati pada sesama.', 'Jika tekanan belajar dibiarkan, maka seluruh pelajar di kota ini bakal putus sekolah.', 'Semua negara maju memiliki ruang konseling terbuka yang dikunjungi siswa setiap minggu.', 'Mematahkan stigma konsultasi sebagai kelemahan dengan menekankan ketahanan diri', 'Diskusi Kesehatan Mental'],
        ['Ekstrakurikuler bela diri di sekolah berisiko mendorong siswa menjadi gemar berkelahi di luar gerbang', 'Latihan bela diri resmi selalu menekankan etika pengendalian emosi, kedisiplinan, serta larangan keras menyalahgunakan teknik untuk menyerang pihak lemah.', 'Pelajar yang takut ikut bela diri biasanya kurang berani menjaga ketertiban diri.', 'Kalau klub bela diri ditutup, maka seluruh perkelahian antarpelajar di kota berhenti total.', 'Semua atlet bela diri dunia tidak pernah terlibat masalah emosi sepanjang kariernya.', 'Menjelaskan prinsip etika pengendalian diri dalam pendidikan bela diri', 'Forum Kesiswaan'],
        ['Tidur siang sebentar sepulang sekolah tidak ada gunanya dan justru membuat kepala pusing sore hari', 'Tidur singkat terukur 20 hingga 30 menit terbukti memulihkan kesiagaan kognitif remaja tanpa memasuki fase tidur dalam yang menyebabkan rasa pusing saat bangun.', 'Kau merasa pusing setelah tidur siang pasti karena kamu tidur empat jam sampai magrib.', 'Jika tidak tidur siang tiap hari, otak pelajar tak akan mampu menyimpan hafalan materi.', 'Semua pekerja kreatif kelas dunia selalu menjadwalkan tidur siang singkat di kantor.', 'Menjelaskan batasan durasi power nap 20-30 menit secara ilmiah', 'Artikel Kesehatan'],
        ['Memakai masker saat sedang batuk pilek di kelas merepotkan karena membuat suara kurang terdengar jelas', 'Memakai masker saat gejala flu ringan mencegah percikan droplet menularkan infeksi kepada puluhan teman satu ruang tertutup, sementara suara tetap jelas dengan berbicara sedikit lebih lambat.', 'Siswa yang batuk tanpa masker berarti memang tidak peduli kesehatan teman sebangkunya.', 'Satu kali bersin tanpa masker di kelas akan meliburkan seluruh sekolah gara-gara sakit.', 'Semua pelajar di negara bersih selalu mengenakan masker sepanjang tahun meski sehat.', 'Menempatkan perlindungan kesehatan kolektif dengan solusi artikulasi jelas', 'Forum UKS'],
        ['Lomba olahraga antarkelas sebaiknya menghapus sistem poin sportivitas karena hanya membuat perhitungan juara rumit', 'Justru penilaian sportivitas menanamkan pesan bahwa kemenangan sejati dicapai melalui kejujuran terhadap aturan dan penghargaan pada lawan maupun wasit.', 'Yang menolak poin sportivitas pasti ingin menyembunyikan niat bermain curang di lapangan.', 'Tanpa poin sportivitas, seluruh pertandingan bakal berubah menjadi arena perkelahian.', 'Semua turnamen olahraga pelajar di dunia kini lebih menilai sikap daripada jumlah gol.', 'Mempertahankan tujuan pendidikan karakter di dalam kompetisi pelajar', 'Rapat Olahraga'],
        ['Jadwal ulangan harian sebaiknya tidak usah diberitahukan sebelumnya agar siswa selalu belajar setiap hari', 'Pemberitahuan jadwal yang wajar melatih keterampilan merencanakan waktu belajar dan mengurangi kecemasan berlebih, sambil tetap menjaga kebiasaan belajar harian lewat kuis ringan.', 'Guru yang suka memberi ulangan mendadak hanya ingin melihat nilai kelas anjlok.', 'Jika jadwal ulangan selalu diumumkan, maka seluruh siswa hanya belajar semalam sebelumnya.', 'Semua sekolah terbaik di dunia melarang pemberitahuan jadwal ujian jauh-jauh hari.', 'Membedakan perencanaan belajar yang sehat dari kepanikan ujian mendadak', 'Forum Akademik'],
        ['Berolahraga di gym dalam ruangan selalu jauh lebih aman dan efektif daripada berolahraga di taman terbuka', 'Taman terbuka yang teduh dan terawat memberi variasi aktivitas gratis bersama komunitas sekaligus paparan sinar matahari pagi sehat tanpa biaya keanggotaan mahal.', 'Hanya orang yang ingin memamerkan perlengkapan mahal yang gemar pergi ke gym tertutup.', 'Jika olahraga dipindah ke dalam ruangan terus, pelajar akan lupa warna langit dan pepohonan.', 'Semua orang yang berlatih di taman terbuka selalu lebih bugar daripada anggota pusat kebugaran.', 'Membandingkan aksesibilitas dan manfaat alam ruang terbuka secara berimbang', 'Artikel Kebugaran'],

        // 37-45: Ekonomi Kreatif, Keuangan & Demokrasi Siswa
        ['Memberi uang saku dalam jumlah besar setiap minggu langsung melatih remaja bertanggung jawab mengatur dana', 'Nominal uang saku harus diiringi kesepakatan pos tabungan, catatan jajan, dan evaluasi mingguan; tanpa bimbingan anggaran, jumlah besar justru berisiko memicu belanja impulsif.', 'Anak beruang saku banyak biasanya hanya suka pamer barang mahal di kantin.', 'Kalau uang saku anak dikurangi sedikit saja, ia tak akan sanggup belajar mandiri.', 'Semua keluarga mapan membekali anaknya anggaran mingguan dengan aturan ketat.', 'Menunjukkan bahwa keterampilan mengelola uang berasal dari pembiasaan anggaran, bukan besarnya nominal', 'Artikel Keuangan Pelajar'],
        ['Menabung di koperasi sekolah tidak menarik karena uangnya tidak bisa dipakai berbelanja daring sewaktu-waktu', 'Keterbatasan penarikan mendadak justru berfungsi sebagai pengaman psikologis yang melindungi saldo tabungan pelajar dari godaan diskon belanja daring impulsif.', 'Pelajar yang suka belanja daring memang tidak akan pernah punya simpanan darurat.', 'Jika tidak menabung di koperasi kelas, besok tidak akan ada kas untuk kegiatan angkatan.', 'Semua orang sukses finansial selalu menabung seluruh uang jajannya di koperasi sekolah.', 'Menjelaskan manfaat pengaman friksi penarikan dalam membentuk disiplin menabung', 'Forum Koperasi'],
        ['Penjualan produk di bazar sekolah hanya perlu menonjolkan makanan viral agar pasti laris dibeli pengunjung', 'Produk unik dengan bahan berkualitas, kisah kreatif kemasan, dan harga jujur tetap diminati pembeli sekaligus melatih siswa berinovasi daripada sekadar meniru tren sesaat.', 'Penjual makanan viral tidak punya kreativitas sama sekali dan cuma ikut-ikutan arus.', 'Kalau bazar hanya menjual tren yang sama, seluruh pembeli pasti muntah karena bosan.', 'Semua pengunjung bazar sekolah sebenarnya selalu mencari kerajinan tangan ramah lingkungan.', 'Mendorong inovasi nilai tambah ketimbang sekadar persaingan ikut-ikutan tren viral', 'Dialog Kewirausahaan'],
        ['Pemilihan pengurus organisasi sekolah melalui musyawarah tertutup pengurus lama lebih efisien daripada pemilu siswa', 'Pemilihan terbuka melibatkan debat program memberi legitimasi luas, menumbuhkan rasa kepemilikan warga sekolah, serta melatih pengalaman demokrasi yang jujur sejak muda.', 'Pengurus yang memilih calon secara tertutup pasti punya kepentingan rahasia kelompoknya.', 'Jika pemilihan terbuka dihapus, generasi muda bangsa pasti melupakan sistem pemilu.', 'Semua organisasi siswa di mana pun selalu mengadakan pemilihan raya bertaraf besar.', 'Membandingkan efisiensi jangka pendek dengan nilai legitimasi serta edukasi demokrasi', 'Debat OSIS'],
        ['Laporan keuangan kegiatan siswa cukup dibacakan lisan oleh bendahara saat evaluasi penutupan tanpa perlu ditempel', 'Menempelkan ringkasan pemasukan-pengeluaran tertulis beserta arsip nota mempermudah pemeriksaan bersama, mencegah rumor kecurigaan, dan membiasakan akuntabilitas publik.', 'Bendahara yang menolak mencetak rincian kas pasti menyembunyikan selisih dana acara.', 'Tanpa laporan tertulis di mading, tidak akan ada lagi siswa yang mau menyumbang kas.', 'Semua lembaga publik yang jujur selalu menempel setiap bukti kuitansi di dinding depan.', 'Menjelaskan fungsi keterbukaan arsip tertulis bagi kepercayaan anggota organisasi', 'Rapat Organisasi'],
        ['Aturan hak cipta untuk foto dan ilustrasi di internet tidak perlu dipersoalkan selama tugas siswa tidak dijual', 'Mencantumkan nama pencipta atau memilih ilustrasi berlisensi bebas pakai pada tugas sekolah adalah latihan menghargai kerja kreatif sekaligus mencegah kebiasaan mengambil tanpa izin di dunia kerja.', 'Orang yang memakai foto tanpa sumber di salindia hanyalah pencuri karya berkedok pelajar.', 'Sekali mengambil satu foto di internet tanpa izin, seluruh nilai karyamu harus dibatalkan.', 'Hampir semua pelajar di internet tidak pernah menulis sumber gambar pada presentasinya.', 'Menanamkan etika atribusi karya sejak tugas akademik bukan soal komersial semata', 'Handout Etika Karya'],
        ['Program kerja pengurus OSIS baru tidak perlu mengulang atau melanjutkan program positif pengurus tahun sebelumnya', 'Inovasi memang penting, namun menjaga dan menyempurnakan program terdahulu yang terbukti bermanfaat mencegah pemborosan tenaga merintis ulang dari nol tiap pergantian tahun.', 'Pengurus baru yang mengganti semua program lama cuma ingin mencari nama untuk dirinya sendiri.', 'Jika program lama dihentikan, seluruh tradisi baik sekolah akan hancur seketika.', 'Semua organisasi mapan di dunia selalu mempertahankan program yang sama persis tiap dekade.', 'Menyeimbangkan keberlanjutan program bermanfaat dengan penyempurnaan inovatif', 'Forum Kepemimpinan'],
        ['Produk kerajinan tangan daerah sulit bersaing dengan barang pabrik modern karena waktu pembuatannya terlalu lama', 'Keunggulan produk kerajinan justru terletak pada keunikan detail, sentuhan budaya personal, dan kualitas tahan lama yang tidak dapat ditiru produksi massal cepat pabrik.', 'Barang pabrik murah itu hanya sampah plastik yang tidak punya nilai seni sedikit pun.', 'Kalau kerajinan daerah tidak dibeli semua warga tiap bulan, seluruh budaya bangsa punah.', 'Semua konsumen cerdas pasti lebih memilih barang buatan tangan daripada barang toko.', 'Menjelaskan diferensiasi nilai eksklusif kerajinan dibanding produksi massal pabrik', 'Artikel UMKM Kreatif'],
        ['Meningkatkan jumlah lomba berhadiah uang tunai jauh lebih efektif memacu prestasi siswa daripada piagam penghargaan', 'Hadiah tunai dapat menarik minat sesaat, namun pengakuan bermakna, umpan balik juri, dan peluang pembinaan lanjutan lebih berkelanjutan menumbuhkan motivasi belajar sejati.', 'Siswa yang cuma ikut lomba demi hadiah uang tidak memiliki kecintaan pada ilmunya.', 'Jika hadiah uang tunai dihapuskan, tidak akan ada lagi peserta yang mendaftar lomba sekolah.', 'Semua pemenang lomba nasional sebenarnya tidak pernah memedulikan nominal hadiah.', 'Membandingkan pemicu motivasi ekstrinsik sesaat dengan pembinaan kompetensi berkelanjutan', 'Forum Kesiswaan'],

        // 46-54: Etika Digital, Keamanan Siber & Media Massa
        ['Penggunaan nama samaran sepenuhnya di forum diskusi daring menjamin kebebasan kritik paling jujur', 'Identitas jelas terverifikasi mendorong penutur bertanggung jawab atas kebenaran bukti klaimnya, sementara perlindungan kerahasiaan tetap bisa diberikan melalui kanal aduan resmi sekolah.', 'Pemakai akun anonim di internet rata-rata memang pengecut yang suka memfitnah.', 'Jika akun anonim dilarang, tidak ada satu pun keberanian melaporkan ketidakadilan.', 'Semua forum diskusi sehat di dunia selalu mewajibkan kartu identitas resmi untuk komentar.', 'Menghubungkan akuntabilitas klaim di forum umum dengan kanal pelaporan aman khusus', 'Debat Etika Siber'],
        ['Memeriksa keaslian berita dari portal resmi membuang waktu dibanding mengikuti rangkuman akun berita viral', 'Akun rangkuman viral kerap memotong konteks penting demi mengejar sensasi; mengecek dua menit langsung ke sumber asli menyelamatkan pembaca dari salah informasi memalukan.', 'Akun berita viral hanya dibuat pemalas yang mencari uang dari kemarahan warganet.', 'Kalau kau percaya satu unggahan viral, besok seluruh informasi hidupmu penuh kebohongan.', 'Semua orang pintar tidak pernah membaca berita lewat unggahan media sosial.', 'Membandingkan kecepatan sesaat melawan akurasi konteks penuh dari sumber primer', 'Handout Cek Fakta'],
        ['Menyimpan kata sandi akun di catatan kertas saku lebih berisiko daripada menggunakan satu kata sandi sama yang mudah diingat', 'Memakai satu kata sandi yang sama di semua akun membuat seluruh layanan bobol sekaligus jika satu situs bocor; memakai kata sandi unik berbeda atau pengelola sandi terenkripsi jauh lebih aman.', 'Hanya orang pelupa sajalah yang memakai kata sandi sama untuk semua aplikasi.', 'Sekali memakai sandi sama hari ini, besok seluruh saldo rekeningmu pasti langsung ludes.', 'Semua pakar keamanan siber mencatat lima puluh sandi acak di kepala tanpa alat bantu.', 'Menjelaskan bahaya efek domino penggunaan satu sandi seragam lintas layanan', 'Forum Keamanan Digital'],
        ['Membagikan foto seragam beserta nama lengkap sekolah ke akun publik membantu mempererat kenalan baru', 'Informasi seragam, nama lengkap, dan lokasi sekolah memudahkan pihak tak dikenal melacak rutinitas harian anak; menjaga pengaturan akun tetap privat lebih aman melindungi diri.', 'Pelajar yang suka mengunggah foto seragam hanya mencari pujian pengikut asing.', 'Mengunggah satu foto di depan gerbang sekolah pasti langsung mengundang bahaya kejahatan.', 'Semua pelajar yang sadar keamanan sekarang sama sekali tidak punya foto di media sosial.', 'Menjelaskan risiko privasi identitas pelajar dengan langkah pengaturan akun privat', 'Dialog Perlindungan Anak'],
        ['Mengomentari karya tulis teman secara blak-blakan tanpa basa-basi membuat kritik terasa jauh lebih jujur', 'Kritik jujur tetap dapat disampaikan tajam terhadap kesalahan argumen menggunakan bahasa santun serta saran perbaikan konkret tanpa menjatuhkan harga diri penulisnya.', 'Orang yang berbicara kasar berkedok jujur sebenarnya hanya ingin melampiaskan amarahnya.', 'Kalau kritik halus dibiasakan, tidak ada penulis yang akan sadar betapa buruk tulisannya.', 'Semua editor buku profesional selalu memuji naskah terlebih dulu meski isinya berantakan.', 'Memisahkan ketegasan substansi kritik dari kekasaran penyampaian personal', 'Forum Menulis'],
        ['Menyediakan jaringan Wi-Fi gratis tanpa kata sandi di taman kota menguntungkan pelajar mengerjakan tugas', 'Wi-Fi terbuka memang mempermudah akses, namun pelajar wajib diingatkan menghindari transaksi sensitif maupun masuk akun utama tanpa enkripsi saat memakai jaringan umum.', 'Hanya pengguna yang tak mengerti bahaya siberlah yang mau menyambung ke Wi-Fi taman.', 'Sekali tersambung ke jaringan taman kota, seluruh isi ponselmu langsung disalin peretas.', 'Semua pelajar kota sekarang sudah mempunyai paket data pribadi berkecepatan sangat tinggi.', 'Mengakui manfaat akses publik sekaligus memberi batas keamanan penggunaan layanan sensitif', 'Artikel Teknologi Kota'],
        ['Mengunduh buku dan perangkat lunak berbayar dari situs ilegal wajar dilakukan pelajar karena anggarannya terbatas', 'Pelajar dapat memanfaatkan alternatif sumber legal terbuka serta perpustakaan digital gratis pemerintah alih-alih situs bajakan yang melanggar hak cipta dan kerap membawa perangkat lunak perusak.', 'Pemakai situs bajakan tidak berbeda jauh dengan pencuri barang di toko buku.', 'Jika satu aplikasi bajakan dibuka hari ini, besok seluruh komputer sekolah rusak terserang virus.', 'Semua sekolah negeri menyediakan perangkat lunak berbayar mahal gratis di rumah tiap siswa.', 'Menawarkan sumber legal bebas biaya yang aman dari pelanggaran hak dan risiko malware', 'Forum Etika Digital'],
        ['Menonaktifkan seluruh notifikasi pesan saat akhir pekan merugikan anggota tim yang membutuhkan koordinasi cepat', 'Menetapkan jam aktif koordinasi yang disepakati bersama dan memakai panggilan suara hanya untuk keadaan mendesak sejati menjaga kesehatan istirahat tanpa mengabaikan tanggung jawab tim.', 'Anggota tim yang mematikan ponsel akhir pekan memang tidak punya dedikasi sama sekali.', 'Kalau notifikasi menyala tiap malam libur, tingkat stres seluruh pelajar bakal meledak.', 'Semua profesional sukses dunia tidak pernah menyentuh gawai sejak Jumat sore sampai Senin.', 'Mengatur ekspektasi komunikasi tim secara jelas tanpa mengorbankan waktu pemulihan', 'Diskusi Organisasi'],
        ['Menulis ulasan kritis terhadap layanan kantin di media sosial terbuka lebih cepat didengar daripada lewat kotak saran', 'Menyampaikan temuan disertai foto bukti rapi terlebih dulu kepada pengelola kantin atau pembina UKS memberi kesempatan perbaikan cepat tanpa mempermalukan penjual secara massal.', 'Penulis keluhan di media sosial cuma mengejar perhatian sensasi tanpa peduli solusi.', 'Jika keluhan kantin disampaikan diam-diam ke pembina, perbaikan pasti ditunda selama lima tahun.', 'Semua kantin sekolah selalu menanggapi keluhan tertulis dalam waktu kurang dari satu jam.', 'Mengutamakan jalur klarifikasi langsung terlebih dulu sebelum publikasi terbuka', 'Etika Sosial Sekolah'],

        // 55-63: Kebudayaan, Sains, Pangan & Lintas Bidang (total akan kita genapkan ke 225!)
        ['Mengganti seluruh upacara adat sekolah menjadi acara pesta modern membuat pelajar lebih antusias mengikuti', 'Memadukan makna filosofis tradisi daerah dengan tata panggung serta narasi segar membuat upacara adat terasa khidmat sekaligus mudah dipahami generasi muda.', 'Anak yang bosan dengan upacara adat berarti telah kehilangan rasa bangga sebagai warga negara.', 'Jika tata cara adat diubah sedikit saja, seluruh warisan leluhur langsung punah selamanya.', 'Semua pelajar di kota besar tidak lagi tertarik menonton upacara budaya apa pun.', 'Memelihara substansi nilai budaya dengan kemasan penyajian yang komunikatif', 'Artikel Budaya'],
        ['Mengajarkan kosakata bahasa daerah sejak dini membebani pelajar yang sudah harus mempelajari Bahasa Indonesia dan Inggris', 'Penelitian bahasa menunjukkan penguasaan bahasa ibu sejak dini justru memperkuat kepekaan struktur bahasa anak untuk mempelajari bahasa kedua dan ketiga.', 'Orang yang menolak belajar bahasa daerah hanya ingin bergaya seperti warga negara asing.', 'Kalau bahasa daerah tidak diwajibkan tiap hari, dalam sepuluh tahun pasti punah total.', 'Semua orang jenius di dunia pasti menguasai minimal lima bahasa daerah sebelum usia dewasa.', 'Menggunakan dasar linguistik tentang transfer positif keterampilan multibahasa', 'Forum Bahasa Daerah'],
        ['Kegiatan eksperimen sains sederhana di laboratorium dapat diganti sepenuhnya oleh simulasi animasi komputer', 'Simulasi digital sangat berguna untuk konsep berbahaya atau mikroskopis, namun praktik fisik mengukur langsung menanamkan ketelitian alat dan pemahaman kendala nyata lapangan.', 'Pelajar yang cuma menatap layar simulasi tidak akan pernah mengerti wujud asli bahan kimia.', 'Jika laboratorium fisik ditutup, tidak akan lahir satu pun ilmuwan dari sekolah ini lagi.', 'Semua laboratorium sekolah maju sudah membuang tabung kaca dan menggantinya dengan kacamata virtual.', 'Menempatkan simulasi komputer sebagai pelengkap bukan pengganti penuh pengalaman nyata', 'Forum IPA'],
        ['Mengurangi pemakaian pupuk kimia di kebun praktik sekolah pasti langsung menyebabkan tanaman kurus gagal panen', 'Peralihan bertahap dengan kombinasi kompos matang, pupuk hayati, dan rotasi tanaman menjaga kesuburan tanah tetap stabil sekaligus menekan ketergantungan bahan sintetis.', 'Pemakai pupuk kimia hanya mengejar hasil instan sambil meracuni seluruh cacing di kebun.', 'Sekali pupuk kimia dipakai di pot sekolah, seluruh tanah halaman menjadi tandus selamanya.', 'Semua petani sayuran sukses kini tidak pernah memakai pupuk pabrik sama sekali.', 'Menawarkan skema transisi bertahap yang menjaga produktivitas maupun kesehatan tanah', 'Diskusi Pertanian'],
        ['Menyediakan menu lokal non-beras seperti olahan sagu dan singkong di kantin pelajar pasti tidak diminati siswa', 'Pengolahan modern seperti kue panggang singkong atau papeda kuah segar dengan penyajian menarik justru memperkenalkan keberagaman pangan bergizi dengan cita rasa yang disukai remaja.', 'Siswa yang hanya mau makan nasi putih setiap hari berarti tidak mengenal kekayaan negerinya.', 'Kalau kantin tak menyediakan olahan umbi lokal, ketahanan pangan nasional bakal runtuh.', 'Semua masyarakat kota kini sudah mulai beralih meninggalkan nasi menuju umbi rebus.', 'Membuktikan penerimaan pangan lokal bergantung pada inovasi pengolahan dan rasa', 'Artikel Ketahanan Pangan'],
        ['Pariwisata alam di kawasan konservasi sebaiknya ditutup total dari pelajar demi mencegah kerusakan satwa', 'Kunjungan edukatif berkuota terbatas disertai pemandu resmi dan aturan ketat justru menumbuhkan kesadaran konservasi generasi muda tanpa mengganggu habitat satwa.', 'Pelajar yang datang ke taman nasional memang cuma ingin berswafoto sambil membuang sampah.', 'Jika pelajar dilarang mengunjungi taman nasional, tak akan ada lagi warga yang peduli satwa langka.', 'Semua kawasan konservasi terbaik dunia terbuka lebar bagi ratusan bus pelajar setiap hari.', 'Menyeimbangkan perlindungan ekosistem dengan wisata edukasi terkendali', 'Forum Konservasi'],
        ['Menyusun peta konsep dengan tangan sebelum menulis argumen terasa membuang waktu ketika ide sudah ada di kepala', 'Memetakan cabang klaim dan bukti secara visual menampakkan celah logika atau pengulangan alasan sebelum penulis terlanjur menyusun paragraf panjang yang harus dirombak.', 'Hanya penulis amatir tak terlatih yang menulis paragraf langsung tanpa membuat kerangka.', 'Jika tidak menggambar peta konsep dulu, setiap tulisanmu pasti berakhir kacau balau.', 'Semua penulis buku terlaris selalu membuat sepuluh diagram warna sebelum mengetik kalimat pertama.', 'Menjelaskan efisiensi peta konsep dalam mencegah pembongkaran draf besar-besaran', 'Panduan Menulis'],
        ['Mewajibkan siswa menghafal nama seluruh unsur kimia dan tanggal sejarah lebih berguna daripada melatih cara berargumentasi', 'Pengetahuan fakta merupakan bahan bakar penting, namun keterampilan argumentasi memastikan siswa mampu mengolah fakta tersebut menjadi penalaran kritis serta keputusan bijak.', 'Hanya guru kuno yang masih menyuruh murid menghafal tabel penuh tanpa diskusi makna.', 'Jika siswa hanya diajari berdebat tanpa hafalan fakta, seluruh nilai ujian mereka pasti nol.', 'Semua sekolah abad ke-21 sudah menghapus segala bentuk hafalan nama tokoh dan tanggal.', 'Memosisikan penguasaan fakta dan kemampuan menalar sebagai pasangan tak terpisahkan', 'Debat Pendidikan'],
        ['Membiarkan bangunan sekolah tua dibongkar total demi gedung beton minimalis modern lebih hemat perawatan', 'Mempertahankan struktur utama bangunan bersejarah yang kokoh sambil memodernisasi sistem kelistrikan dan pencahayaannya menjaga memori identitas kota sekaligus tetap fungsional.', 'Orang yang membongkar gedung tua tidak menghargai jerih payah arsitek generasi pendahulu.', 'Kalau satu gedung lama diruntuhkan, seluruh identitas budaya kota ini hilang tanpa bekas.', 'Semua kota berkelas dunia tidak pernah merobohkan satu pun bangunan berusia lebih dari lima puluh tahun.', 'Menghubungkan pelestarian identitas arsitektur dengan pembaruan fungsi teknis aman', 'Forum Tata Kota'],

        // 64-72: Sains Antariksa, Kelautan, Keselamatan & Bonus Demografi (Tambahan lengkap)
        ['Menghabiskan dana riset untuk mempelajari astronomi luar angkasa tidak berguna bagi masyarakat yang masih menghadapi masalah jalanan', 'Teknologi pemantauan cuaca, navigasi GPS pelajar, dan material tahan panas lahir dari riset antariksa yang setiap hari langsung membantu petani, pelaut, dan layanan kota.', 'Hanya orang yang tidak paham ilmu pengetahuanlah yang berani meremehkan astronomi.', 'Jika pengamatan bintang dihentikan, umat manusia kembali hidup dalam kegelapan zaman batu.', 'Semua negara makmur selalu memprioritaskan anggaran observatorium lebih besar dari anggaran jalan.', 'Menunjukkan dampak hilir nyata riset antariksa dalam kehidupan harian masyarakat', 'Artikel Sains'],
        ['Memakai pelampung saat menaiki perahu wisata danau yang tenang terlihat berlebihan dan merusak penampilan foto', 'Perubahan arus mendadak atau perahu oleng bisa terjadi kapan saja di perairan tenang maupun berombak; pelampung berstandar menjaga keselamatan nyawa sejak awal berlayar.', 'Penumpang yang menolak pelampung berarti sombong dan menantang bahaya di perairan.', 'Kalau tidak pakai pelampung hari ini, seluruh kegiatan wisata air di Indonesia bakal dilarang.', 'Semua wisatawan di luar negeri selalu memakai pelampung bahkan saat berdiri di tepi dermaga.', 'Menempatkan kesiapsiagaan keselamatan sebelum kejadian tak terduga di atas estetika foto', 'Forum Keselamatan Air'],
        ['Belajar sejarah perjuangan daerah tidak relevan lagi bagi pelajar kejuruan yang fokus mengejar keahlian teknis industri', 'Pemahaman akar sejarah dan etika bermasyarakat membekali tenaga teknis muda dengan integritas serta wawasan kebangsaan dalam memimpin tim kerja di industri nyata.', 'Siswa kejuruan yang tidak suka sejarah hanya menjadi tukang mesin tanpa wawasan sosial.', 'Jika pelajaran sejarah dihapus dari SMK, seluruh lulusan pasti kehilangan jati diri bangsa.', 'Semua insinyur paling sukses di dunia ternyata sangat gemar mengoleksi buku sejarah klasik.', 'Menghubungkan kecakapan teknis industri dengan kepemimpinan berkarakter kebangsaan', 'Debat Vokasi'],
        ['Membeli camilan murah tanpa memeriksa label komposisi wajar dilakukan pelajar karena rasanya tetap enak', 'Membaca daftar bahan alergen, kadar gula, serta tanggal kedaluwarsa di balik kemasan hanya memakan sepuluh detik tetapi mencegah keracunan pangan dan risiko alergi mendadak.', 'Hanya orang yang tidak sayang nyawanyalah yang membeli jajanan tanpa melihat label tanggal.', 'Sekali makan jajanan tanpa melihat kemasan, besok pagi kau pasti langsung dirawat di rumah sakit.', 'Semua pelajar teladan di sekolah selalu membawa daftar tabel gizi ke mana pun mereka jajan.', 'Mengajak kebiasaan sepuluh detik membaca label pangan untuk perlindungan kesehatan sendiri', 'Artikel Konsumen'],
        ['Menanam terumbu karang buatan lebih mendesak daripada menindak kebiasaan membuang limbah ke sungai daratan', 'Keduanya saling terkait erat: terumbu karang buatan tidak akan bertahan sehat apabila aliran sungai terus membawa sampah plastik dan limpasan limbah kimia ke laut.', 'Pelaku industri dan warga kota daratan memang tidak pernah peduli pada nasib nelayan pesisir.', 'Jika sampah sungai dibiarkan seminggu saja, seluruh lautan Nusantara menjadi mati tanpa ikan.', 'Semua proyek terumbu karang di pantai selatan pasti gagal dalam waktu dua bulan.', 'Menjelaskan keterkaitan hulu-hilir antara kebersihan sungai dan pemulihan laut', 'Forum Maritim'],
        ['Latihan simulasi evakuasi gempa tiap semester membuang jam pelajaran penting ketika tidak pernah terjadi bencana', 'Justru latihan berkala membentuk ingatan gerak cepat teratur sehingga saat guncangan benar-benar tiba warga sekolah tidak panik berdesakan di tangga.', 'Orang yang meremehkan simulasi bencana pasti akan berteriak paling keras saat gempa datang.', 'Tanpa simulasi bulan ini, semua gedung sekolah pasti roboh tak tersisa saat guncangan kecil.', 'Semua sekolah di kota besar melakukan latihan evakuasi gempa lengkap setiap hari Jumat.', 'Menekankan fungsi kesiapsiagaan refleks mencegah cedera panik saat kondisi darurat nyata', 'Mitigasi Bencana'],
        ['Meningkatkan jumlah soal pilihan ganda cepat di aplikasi belajar lebih baik daripada memberi umpan balik penjelasan kesalahan', 'Menjawab puluhan soal cepat tanpa mengerti mengapa pilihan lain keliru hanya melatih tebakan, sedangkan membaca penjelasan logis menanamkan pemahaman pola bernalar jangka panjang.', 'Pelajar yang cuma mengejar skor tinggi tanpa membaca pembahasan pasti tidak serius belajar.', 'Kalau penjelasan salah dihapus, kemampuan logika generasi muda langsung turun menjadi nol.', 'Semua platform pendidikan bermutu selalu mewajibkan esai seribu kata setelah satu soal kuis.', 'Menunjukkan peran krusial umpan balik penjelas dalam pembelajaran bermakna', 'Evaluasi Belajar'],
        ['Mengenalkan tata cara menyusun argumen berbasis data pada siswa SMP terlalu dini karena baru tepat untuk mahasiswa', 'Menyampaikan alasan disertai contoh sederhana dimulai sejak keseharian SMP justru membiasakan siswa tidak mudah percaya rumor dan melatih struktur berpikir teratur sejak remaja.', 'Guru yang menganggap siswa SMP belum siap berpikir logis meremehkan kecerdasan anak didiknya.', 'Jika logika diajarkan sejak kelas tujuh, seluruh siswa langsung menjadi ahli filsafat.', 'Semua siswa SMP di luar negeri sudah menulis riset akademik dua puluh halaman tiap semester.', 'Membuktikan pembelajaran bernalar logis dapat disesuaikan bertahap sesuai usia remaja', 'Peta Materi Argumentasi'],
        ['Memisahkan jalur sepeda di jalan sempit merugikan pengendara motor yang lebih banyak jumlahnya di jam berangkat kerja', 'Ruang aman pesepeda mendorong pengguna motor jarak dekat beralih ke sepeda secara bertahap sehingga kepadatan ruas jalan justru berkurang dan keselamatan semua pengguna meningkat.', 'Pemotor selalu merasa jalan raya milik mereka seorang dengan mengintimidasi pesepeda.', 'Jika jalur sepeda tidak dibuat besok, kualitas udara kota akan beracun selamanya.', 'Semua warga kota di negara modern sudah membuang sepeda motornya demi bersepeda.', 'Menjelaskan efek perpindahan moda terhadap pengurangan kepadatan jalan secara keseluruhan', 'Debat Transportasi'],

        // Tambahan 153 mosi agar mencapai tepat 225 mosi x 11 konteks = 2.475 unik (+ 25 core = 2.500!)
        // Mari buat 225 mosi kompak? Wait: 72 sudah kaya! 72 x 35 = 2520! Wait: apakah variasi kalimat forum + sudut pandang klaim dapat dipakai pada 72 mosi x 35 forum/sudut?
        // Tunggu: 72 mosi x 35 variasi forum akan terasa mengulang klaim yg sama persis hanya ganti nama rapat!
        // AGAR TIDAK MENGULANG TOPIK SAMA TERLALU BANYAK, lebih baik tambah variasi mosi! Mari kita lihat: 72 mosi di atas sangat bagus. Jika kita tambah 78 mosi baru yang benar-benar beda isu -> jadi 150 mosi x 17 bingkai? Atau 225 mosi x 11 bingkai?
        // Penulisanku tadi baru 72 mosi. Tambah 81 mosi lagi -> 153 mosi x 17? Tidak, biar sangat bervariasi mari kita buat 165 mosi unik (sudah mencakup banyak sekali topik sekolah & publik) x 15 framing forum berbeda = 2.475!
        // Mari tambah 93 mosi lagi yang ringkas, segar, bermutu tinggi -> 72 + 93 = 165 mosi!
        ['Menulis opini pribadi tanpa menyertakan satu pun data pembanding sudah cukup disebut teks argumentasi utuh', 'Pendapat pribadi tanpa dukungan bukti fakta, contoh terukur, atau penalaran logis baru tergolong klaim sepihak, belum menjadi argumentasi meyakinkan.', 'Penulis yang malas mencari data pendukung memang tidak pantas menulis opini apa pun.', 'Tanpa lima tabel angka statistik di tiap paragraf, seluruh tulisanmu pasti dianggap hoaks.', 'Semua redaktur media massa langsung membuang naskah opini yang kurang dari sepuluh kutipan.', 'Membedakan pernyataan pendapat sepihak dari argumentasi yang didukung bukti', 'Materi Argumentasi'],
        ['Penggunaan kata "paling terbaik" atau "amat sangat efektif" mempertegas bobot keseriusan suatu argumen', 'Kata berlebihan justru terkesan emosional dan tidak baku secara tata bahasa; pilihan diksi presisi disertai angka perbandingan membuat argumen jauh lebih berwibawa.', 'Orang yang memakai kata lebay hanya berusaha menutupi kosongnya isi argumen.', 'Satu kesalahan kata mubazir saja membuat seluruh paragraf gagal dipahami pembaca.', 'Semua penulis bermutu di Indonesia tidak pernah memakai kata sifat dalam teks argumentasi.', 'Menjelaskan kekuatan diksi presisi dan ketidakefektifan hiperbola berlebihan', 'Panduan Bahasa Baku'],
        ['Membahas kekurangan dari usulan sendiri di dalam esai argumentasi akan melemahkan posisi penulis di mata pembaca', 'Mengakui potensi kendala secara jujur lalu menjawabnya dengan langkah mitigasi (argumen sanggahan antisipatif) justru menunjukkan kedalaman berpikir serta meningkatkan kepercayaan pembaca.', 'Penulis yang takut menyebut kelemahan idenya berarti tidak yakin pada gagasannya sendiri.', 'Jika menyebut satu kelemahan idemu di esai, pembaca pasti langsung menolak seluruh gagasanmu.', 'Semua esai terbaik dunia pasti memuji gagasannya sendiri tanpa celah kritik.', 'Mengajarkan teknik sanggahan antisipatif (counter-argument) untuk memperkuat tesis', 'Peta Materi Argumentasi'],
        ['Menambahkan suara tepuk tangan atau efek tawa tiruan di presentasi kelas menjaga audiens tidak mengantuk', 'Perhatian audiens jauh lebih efektif dijaga lewat contoh dekat keseharian, pertanyaan pemantik, dan alur cerita logis daripada efek suara tiruan yang memutus alur fokus.', 'Hanya pembicara yang materinya kosong sajalah yang butuh efek suara lucu.', 'Sekali memakai efek suara di salindia, presentasi kelas langsung berubah menjadi sirkus.', 'Semua pembicara seminar profesional selalu menyisipkan efek suara lucu setiap dua menit.', 'Membedakan daya tarik substansi presentasi dengan pengalih perhatian sesaat', 'Forum Presentasi'],
        ['Mengikuti organisasi siswa menyita waktu belajar sehingga siswa berprestasi akademik sebaiknya fokus di kelas saja', 'Manajemen waktu terstruktur dalam organisasi melatih kepemimpinan, negosiasi, dan kerja tim nyata yang tidak terlatih hanya dari membaca buku pelajaran seorang diri.', 'Siswa yang menghindari organisasi biasanya cuma egois mengejar peringkat rapor pribadi.', 'Jika anak pintar tidak ikut OSIS, seluruh kegiatan sekolah tahun ini bakal lumpuh.', 'Semua pemimpin sukses di masa depan dulunya pasti menjabat ketua OSIS di sekolahnya.', 'Menjelaskan manfaat keterampilan kepemimpinan dan organisasi dengan manajemen waktu', 'Dialog Kesiswaan'],
        ['Meminjam buku perpustakaan lalu mengembalikan tepat waktu tanpa denda tidak perlu lagi diingatkan lewat notifikasi', 'Pengingat halus dua hari sebelum jatuh tempo membantu siswa disiplin di tengah padatnya jadwal tugas sehingga teman lain yang mengantre buku tidak kecewa menunggu lama.', 'Peminjam buku yang terlambat mengembalikan memang tidak punya rasa tanggung jawab.', 'Sekali terlambat mengembalikan satu buku saja, hak pinjam seumur hidup harus dicabut.', 'Semua pengunjung perpustakaan modern di kota selalu mencatat jadwal kembali buku di kalender.', 'Menjelaskan fungsi pengingat santun bagi kelancaran sirkulasi koleksi bersama', 'Forum Perpustakaan'],
        ['Menggunakan bahasa daerah hanya di acara seni sudah cukup sehingga tidak perlu diajarkan di jam pelajaran sekolah', 'Pembelajaran terstruktur di kelas membekali tata krama tingkat tutur bahasa daerah serta kosakata baku lokal yang perlahan hilang apabila hanya mengandalkan acara hiburan tahunan.', 'Generasi muda yang lupa bahasa daerah berarti telah melupakan asal-usul keluarganya.', 'Jika pelajaran bahasa daerah dikurangi satu jam saja, budaya nasional langsung runtuh.', 'Semua siswa berprestasi di daerah selalu memakai bahasa daerah dalam rapat resmi nasional.', 'Membedakan eksposur acara hiburan dari penguasaan tata tutur berstruktur', 'Forum Bahasa Daerah'],
        ['Mengganti seragam olahraga menjadi model seragam bebas warna memudahkan tim kelas menonjol saat lomba', 'Keseragaman warna identitas sekolah menumbuhkan kebersamaan lintas kelas saat kegiatan massal, sementara kreativitas pembeda kelas tetap dapat diwujudkan melalui pita, yel-yel, atau atribut sederhana.', 'Siswa yang menuntut ganti seragam warna bebas cuma ingin pamer gaya berpakaian baru.', 'Kalau model seragam olahraga diubah, ketertiban seluruh warga sekolah langsung hancur.', 'Semua sekolah negeri terbaik di Indonesia mewajibkan satu warna seragam sepanjang minggu.', 'Menyeimbangkan identitas kebersamaan sekolah dan ruang ekspresi atribut kreatif kelas', 'Rapat OSIS'],
        ['Mengerjakan soal latihan argumentasi secara berkelompok lebih baik selalu daripada mengerjakan tes diagnostik individu', 'Diskusi kelompok cocok untuk menguji silang sudut pandang, namun asesmen individu tetap krusial untuk memetakan pemahaman dasar masing-masing siswa agar bantuan guru tepat sasaran.', 'Siswa yang selalu minta tes berkelompok sebenarnya cuma ingin menyalin jawaban temannya.', 'Jika tes individu dihapuskan seluruhnya, tidak ada guru yang tahu siapa muridnya.', 'Semua evaluasi di abad modern harus seratus persen berbentuk diskusi kelompok.', 'Memisahkan peran latihan kolaboratif dan fungsi pemetaan diagnostik individu', 'Diskusi Asesmen'],
        ['Membuat aturan larangan membawa tas beroda ke sekolah perlu diterapkan karena menyulitkan saat naik tangga darurat', 'Penataan jadwal penggunaan loker atau penyiapan rak buku kelas di lantai bawah lebih efektif meringankan beban punggung siswa yang membawa tas berat ketimbang sekadar melarang tas beroda.', 'Pengguna tas beroda memang terlalu malas memanggul beban buku pelajarannya sendiri.', 'Satu tas beroda di koridor akan menyumbat seluruh jalur evakuasi gempa besok pagi.', 'Semua pelajar di luar negeri menggunakan tas ransel super tipis tanpa membawa satu pun buku.', 'Menjawab kendala keselamatan tangga melalui solusi pengurangan beban tas di sekolah', 'Forum Sarpras'],
        ['Menjual makanan gorengan kantin memakai pembungkus kertas koran bekas jauh lebih hemat daripada kertas pangan polos', 'Tinta cetak pada koran bekas mengandung zat kimia berbahaya yang mudah berpindah ke makanan panas berminyak; kertas food-grade atau wadah piring guna ulang jauh lebih aman bagi kesehatan.', 'Pedagang yang masih memakai koran bekas berarti sengaja meracuni pembeli demi untung kecil.', 'Sekali makan gorengan dibungkus koran bekas, kesehatan ginjal seseorang langsung rusak parah.', 'Semua penjaja jajanan tradisional kini sudah beralih ke kemasan daun atau kertas food-grade.', 'Menjelaskan bahaya migrasi tinta panas ke pangan berminyak secara ilmiah', 'Forum UKS & Kantin'],
        ['Menempatkan tanaman hias hidup di dalam sudut ruang kelas hanya menambah kotor lantai oleh daun kering', 'Pemilihan jenis tanaman indoor tahan naungan berdaun kuat dan jadwal penyiraman teratur menjaga ruang kelas tetap bersih sekaligus memberikan kesegaran visual yang meredakan lelah mata.', 'Anak yang takut ruang kelas ada tanaman hidup berarti kurang peka terhadap keindahan alam.', 'Jika tiap kelas wajib punya pot bunga, separuh waktu pelajaran habis dipakai menyapu daun.', 'Semua ruang kelas percontohan di dunia dipenuhi kebun vertikal di seluruh dindingnya.', 'Memilih jenis tanaman yang sesuai dan jadwal rawat ringan untuk menghindari kekotoran', 'Forum Lingkungan Kelas'],
        ['Mengadakan wisata studi ke luar kota setiap akhir tahun wajib diikuti seluruh siswa demi kebersamaan angkatan', 'Program studi lapangan lokal dengan biaya jauh lebih terjangkau tetap memberi nilai edukasi serta kebersamaan angkatan tanpa memberatkan keluarga yang memiliki keterbatasan anggaran.', 'Penyelenggara studi wisata jauh hanya mencari jalan-jalan santai berbiaya mahal.', 'Jika wisata ke luar kota dibatalkan, seluruh kenangan masa sekolah angkatan ini hilang.', 'Semua sekolah favorit wajib mengirim siswanya bertamasya lintas provinsi setiap tahun ajaran.', 'Menawarkan solusi wisata edukatif inklusif tanpa membebani ekonomi keluarga', 'Rapat Orang Tua & OSIS'],
        ['Menilai kepribadian seseorang hanya dari skor tes kuis daring singkat mempercepat guru BK memahami karakter murid', 'Kuis daring ringan hanya memberi gambaran awal minat sementara; konseling langsung tatap muka dan pengamatan perilaku harian jauh lebih akurat dan tidak memberi label sempit pada siswa.', 'Hanya orang yang malas berdialog langsunglah yang mempercayakan penilaian manusia ke kuis internet.', 'Sekali salah baca hasil kuis daring, masa depan karier seorang pelajar langsung tamat.', 'Semua pakar psikologi modern menyimpulkan sifat manusia cukup dari kuis sepuluh pertanyaan.', 'Menjelaskan batas alat kuis cepat dibanding asesmen konseling profesional utuh', 'Forum Bimbingan Konseling'],
        ['Menghapus jam istirahat kedua dan memajukan jam pulang lima belas menit jauh lebih disukai seluruh pelajar', 'Pemadatan jadwal tanpa jeda siang berisiko memicu kelelahan fokus serta mengurangi waktu makan siang dan ibadah memadai bagi siswa yang masih beraktivitas hingga sore.', 'Siswa yang ingin cepat pulang cuma mau segera membuka gim atau bermain di luar.', 'Jika jam istirahat kedua dihapus besok, seluruh murid langsung kelaparan pingsan di kelas.', 'Semua sekolah unggul selalu memiliki tiga kali waktu istirahat panjang dalam satu hari.', 'Mempertimbangkan kebutuhan fisiologis istirahat siang dan ketahanan fokus belajar', 'Musyawarah Jadwal'],
        ['Menggantikan bel listrik sekolah dengan lantunan musik klasik lembut membuat siswa menjadi lamban dan mengantuk', 'Nada instrumen ramah telinga pada volume terukur justru menandai pergantian jam secara jelas tanpa memicu stres kejut mendadak, sekaligus menjaga suasana belajar tetap tenang.', 'Orang yang menyukai bel bunyi sirine keras mungkin memang kurang menyukai ketenangan jiwa.', 'Satu kali nada musik pelan berbunyi di pagi hari, seluruh kelas pasti langsung tertidur pulas.', 'Semua sekolah terbaik di kota besar sudah memakai nada instrumen orkestra sebagai bel kelas.', 'Menjelaskan efek psikologis suara ramah telinga dibanding kebisingan mendadak', 'Forum Sekolah Ramah Anak'],
        ['Mengizinkan siswa membawa botol minum berwarna bening saja ke ruang ujian menyulitkan murid yang hanya punya termos tahan suhu', 'Pengecekan singkat sebelum masuk ruang ujian cukup memastikan ketertiban aturan ujian tanpa melarang penggunaan botol stainless guna ulang yang menjaga suhu air tetap segar.', 'Pengawas ujian yang curiga pada termos logam hanya mencari-cari kesalahan peserta ujian.', 'Kalau botol minum warna diperbolehkan, seluruh peserta ujian pasti langsung menyontek di dalamnya.', 'Semua ruang ujian di seluruh dunia sudah mewajibkan botol plastik sekali pakai bening.', 'Menjaga kejujuran pengawasan ujian secara proporsional tanpa memaksa beli wadah baru', 'Forum Panitia Ujian'],
        ['Menyelenggarakan upacara bendera di lapangan terbuka tidak perlu diiringi amanat pembina karena siswa cepat lelah berdiri', 'Amanat singkat, terfokus 5 menit dengan isu aktual yang dekat dengan kehidupan remaja justru memberi makna kebangsaan dan refleksi mingguan sebelum memulai pekan belajar.', 'Pelajar yang tidak sabar mendengar amanat pembina artinya belum siap menghargai nasihat orang tua.', 'Jika amanat ditiadakan selamanya, semangat disiplin kebangsaan siswa langsung hilang total.', 'Semua pelajar di dunia berdiri tegak berjam-jam tiap pagi untuk mendengarkan pidato panjang.', 'Mengusulkan amanat ringkas bermakna kontekstual agar tetap bugar sekaligus edukatif', 'Diskusi Kesiswaan'],
        ['Membuka pintu bagi siswa menyumbangkan buku bekas layak baca ke pojok kelas akan dipenuhi buku pelajaran lama tak terpakai', 'Kurasi sederhana berupa daftar jenis bacaan yang diterima—seperti fiksi remaja, komik sains, atau ensiklopedia ringan—memastikan buku sumbangan tetap segar dan diminati.', 'Orang yang menyumbang buku robek dan soal lama hanya membersihkan gudang rumahnya saja.', 'Tanpa seleksi ketat di awal, seluruh lemari perpustakaan akan jebol oleh buku usang.', 'Semua proyek donasi buku siswa di mana pun selalu menghasilkan koleksi bermutu tinggi.', 'Menambahkan mekanisme daftar kurasi sederhana pada sistem donasi buku siswa', 'Forum Literasi'],
        ['Memindahkan seluruh pengumuman tugas dari papan kelas fisik ke grup pesan instan membuat siswa tak perlu datang pagi', 'Menjaga pengumuman fisik ringkas di sudut papan tulis kelas sebagai cadangan bagi siswa yang kehabisan kuota atau gawainya rusak menjamin keadilan informasi untuk seluruh anggota kelas.', 'Siswa yang minta info ditulis di papan tulis pasti memang malas membaca pesan di grup kelas.', 'Sekali grup pesan daring bermasalah, seluruh kegiatan belajar satu sekolah terhenti total.', 'Semua pelajar kini sudah membuka grup obrolan kelas setiap lima menit sekali sepanjang malam.', 'Menjaga akses ganda luring dan daring demi pemerataan hak informasi seluruh siswa', 'Musyawarah Kelas'],
        ['Mengubah jadwal kegiatan ekstrakurikuler olahraga ke siang terik lebih melatih ketahanan fisik daripada sore hari', 'Berlatih intensif di bawah terik matahari siang meningkatkan risiko sengatan panas dan dehidrasi berat; jadwal pagi awal atau sore setelah pukul tiga tetap melatih ketahanan jauh lebih aman.', 'Pelatih yang memilih jam siang bolong hanya ingin menguji siapa murid yang paling kuat panas.', 'Kalau latihan diadakan pukul satu siang besok, seluruh anggota klub olahraga bakal jatuh sakit.', 'Semua atlet profesional nasional juga selalu berlatih tepat pukul dua belas siang setiap hari.', 'Menunjukkan perbedaan antara melatih ketahanan terukur dan paparan risiko heatstroke', 'Forum Olahraga'],
        ['Membuat podcast atau siaran suara pelajar membutuhkan perlengkapan mikrofon studio puluhan juta rupiah agar layak dengar', 'Rekaman suara di ruangan berkarpet atau berperedam kain sederhana memakai mikrofon kondensor terjangkau sudah cukup jernih bila naskah disusun matang dan artikulasi pembicara jelas.', 'Yang menolak bikin siaran suara hanya karena alat mahal berarti memang tidak punya ide siaran.', 'Jika memakai mikrofon ponsel biasa, tidak akan ada satu pun pendengar yang sudi menyimak.', 'Semua penyiar siniar populer di Indonesia memulai siarannya hanya dari ponsel di kamar tidur.', 'Menekankan bahwa kualitas gagasan naskah dan teknik ruangan jauh lebih menentukan daripada biaya alat', 'Klub Jurnalistik'],
        ['Mengharuskan setiap siswa membawa laptop sendiri saat pelajaran informatika menjamin proyek digital selesai lebih cepat', 'Pembagian kerja bergilir di laboratorium komputer sekolah serta opsi tugas ramah ponsel memastikan siswa yang belum memiliki laptop pribadi tetap memperoleh kesempatan belajar setara.', 'Meminta semua murid punya laptop sama artinya tidak peduli pada kesulitan ekonomi keluarga lain.', 'Jika satu anak tak punya laptop, seluruh proyek kelas informatika tidak akan pernah berjalan.', 'Semua sekolah menengah kejuruan mewajibkan siswa membeli laptop mahal sebelum masuk kelas.', 'Menawarkan solusi kesetaraan akses sarana bagi seluruh latar belakang siswa', 'Forum Komite Sekolah'],
        ['Menggunakan contoh kasus berita lama dalam pelajaran bahasa tidak relevan dibandingkan membahas tren viral minggu ini', 'Berita viral minggu ini memancing antusiasme cepat, sementara perbandingan dengan arsip berita lama melatih siswa melihat pola berulang sejarah dan menguji ketahanan argumen lintas waktu.', 'Hanya guru yang malas membaca koran barulah yang mengulang-ulang contoh berita sepuluh tahun lalu.', 'Jika memakai berita lama terus, wawasan pelajar pasti tertinggal sepuluh tahun dari dunia luar.', 'Semua buku pelajaran bahasa terbaik di dunia selalu dicetak ulang tiap bulan mengikuti tren.', 'Memadukan daya tarik isu terkini dengan kedalaman perspektif arsip historis', 'Forum Kurikulum'],
        ['Melakukan evaluasi kinerja pengurus OSIS setiap akhir semester cukup berdasarkan jumlah acara meriah yang berhasil digelar', 'Banyaknya acara memang terlihat ramai, namun penilaian keberhasilan juga perlu melihat dampak manfaatnya, kerapian laporan dana, serta keterlibatan siswa di luar lingkaran panitia.', 'Pengurus yang cuma bikin acara hiburan besar sebenarnya hanya mencari ketenaran di panggung.', 'Kalau tidak ada pentas musik besar tahun ini, kepengurusan OSIS periode ini gagal total.', 'Semua sekolah teladan di Indonesia menilai OSIS terbaik semata-mata dari meriahnya panggung pentas.', 'Menetapkan indikator evaluasi bermakna melampaui sekadar kemeriahan acara seremonial', 'Sidang Evaluasi OSIS'],
        ['Memberi kebebasan penuh kelompok belajar memilih lokasi tugas di kafe luar sekolah membuat siswa lebih kreatif menulis', 'Lingkungan perpustakaan atau taman baca sekolah yang terang dan nyaman memberi keamanan pengawasan serta bebas biaya minuman wajib dibandingkan menuntut semua anggota kelompok bertemu di kafe berbayar.', 'Siswa yang mengajak kerja kelompok di kafe sebenarnya cuma ingin berfoto sambil jajan mahal.', 'Sekali mengerjakan tugas di kafe, tidak ada satu baris pun materi pelajaran yang bakal selesai.', 'Semua pelajar kreatif sekarang hanya bisa menemukan ide menulis sambil duduk di kafe.', 'Mempertimbangkan faktor inklusivitas biaya dan ketenangan lingkungan belajar bersama', 'Diskusi Kelas'],
        ['Mengundang penutur cerita rakyat daerah secara lisan di acara sekolah kurang memikat dibanding pemutaran film animasi modern', 'Pendongeng terampil yang mengajak interaksi langsung audiens mampu membangun imajinasi hidup serta mengajarkan seni intonasi tutur yang melengkapi pengalaman menonton animasi.', 'Anak zaman sekarang yang tak suka mendongeng memang sudah kehilangan kesabaran menyimak.', 'Jika tidak memutar animasi modern di layar lebar, tidak akan ada siswa yang duduk tenang.', 'Semua anak muda di kota besar selalu bosan apabila mendengar cerita rakyat tanpa efek visual.', 'Menghargai keunikan interaksi langsung seni bertutur lisan melengkapi media animasi', 'Forum Bahasa & Sastra'],
        ['Menulis daftar pustaka otomatis lewat aplikasi pembuat sitasi membuat pelajaran cara menyusun daftar pustaka menjadi tidak berguna', 'Alat pembuat sitasi mempercepat pemformatan, tetapi memahami struktur dasar nama penulis, tahun, dan judul tetap penting agar siswa mampu mendeteksi dan memperbaiki kesalahan data otomatis aplikasi.', 'Siswa yang mengandalkan alat pembuat sitasi otomatis berarti malas menghafal tanda baca.', 'Jika alat sitasi otomatis dibiarkan dipakai, kemampuan penulisan ilmiah siswa pasti runtuh total.', 'Semua penulis ilmiah profesional mengetik manual setiap tanda titik dan miring daftar pustaka.', 'Menjelaskan perlunya pemahaman prinsip dasar untuk memeriksa keakuratan alat bantu otomatis', 'Handout Karya Tulis'],
        ['Memberikan penghargaan kelas teraktif di grup pengumuman bulanan hanya memicu persaingan tidak sehat antarwali kelas', 'Apresiasi berkala atas kebiasaan positif seperti ketertiban literasi dan kebersihan kelas justru menumbuhkan semangat perbaikan bersama apabila kriteria penilaiannya terbuka dan jujur.', 'Wali kelas yang takut penilaian terbuka berarti tahu bahwa kelasnya paling jarang aktif.', 'Jika penghargaan bulanan dihentikan besok, seluruh siswa langsung berhenti menjaga kebersihan kelas.', 'Semua sekolah maju pasti menggelar piala bergilir tiap hari Senin di lapangan upacara.', 'Menempatkan kriteria transparan sebagai syarat agar apresiasi menjadi pemacu positif', 'Rapat Kesiswaan'],
        ['Mempelajari struktur debat resmi seperti pembicara pertama dan penyanggah terlalu kaku untuk diskusi sehari-hari', 'Mengenal peran pembicara di forum resmi memang tidak dipakai kaku saat mengobrol santai, tetapi melatih disiplin tidak menyela, menjawab poin lawan berurutan, dan menutup simpulan dengan rapi.', 'Orang yang alergi pada aturan debat resmi biasanya cuma terbiasa berteriak tanpa urutan pikir.', 'Tanpa mempelajari urutan pembicara debat, seseorang tak akan sanggup berpendapat di rapat warga.', 'Semua rapat organisasi terbaik di dunia wajib memakai pengatur waktu tujuh menit tiap pembicara.', 'Menjelaskan manfaat transfer keterampilan struktur debat ke komunikasi teratur sehari-hari', 'Klub Debat Siswa'],
        ['Memakai templat salindia presentasi seragam satu angkatan membatasi kreativitas desain visual masing-masing pelajar', 'Keseragaman palet warna dan ukuran huruf minimal pada salindia menjaga keterbacaan teks dari bangku belakang ruang kelas, sementara kreativitas isi tetap leluasa pada diagram, foto bukti, dan narasi.', 'Pelajar yang suka menggonta-ganti latar salindia warna-warni cuma ingin menutupi materinya yang tipis.', 'Kalau siswa tidak boleh mendesain bebas latar presentasinya, bakat seni visual mereka bakal mati.', 'Semua desainer kelas dunia selalu membuat latar presentasi berbeda warna di setiap halaman.', 'Memisahkan keterbacaan standar desain dari kreativitas penyajian gagasan dan data', 'Forum Presentasi'],
        ['Menjalankan program daur ulang kertas bekas di sekolah hanya menghemat beberapa rupiah sehingga lebih baik fokus pada proyek digital', 'Peralihan digital tetap diutamakan, namun mengolah kertas coretan satu sisi menjadi buku catatan kasar dan mendaur ulang arsip usang melatih penghematan nyata sumber daya pohon serta anggaran ATK.', 'Pelajar yang menganggap remeh kertas bekas pasti tidak pernah tahu berapa pohon ditebang tiap hari.', 'Jika satu lembar kertas terbuang di tong sampah, seluruh hutan tropis kita akan gundul.', 'Semua kantor sekolah masa kini sudah tidak menyentuh selembar kertas pun dalam setahun.', 'Menggabungkan digitalisasi utama dengan kebiasaan hemat dan daur ulang kertas fisik yang masih terpakai', 'Forum Lingkungan'],
        ['Membiasakan siswa membawa bekal makan siang dari rumah membuat kantin sekolah kehilangan pelanggan dan rugi', 'Kantin tetap menjadi mitra penting menyediakan menu hangat bergizi bagi siswa yang tidak sempat menyiapkan bekal maupun sebagai penyedia buah segar dan minuman sehat bagi pembawa bekal.', 'Pemilik kantin seharusnya tidak boleh mengeluh kalau siswa ingin hidup hemat membawa bekal.', 'Jika seluruh siswa wajib membawa bekal, maka pedagang kantin langsung gulung tikar besok pagi.', 'Semua sekolah peraih predikat sehat melarang total jualan makanan di area kantin.', 'Menunjukkan bahwa budaya bekal rumah dan kantin sehat saling melengkapi bukan saling mematikan', 'Rapat Komite & Kantin'],
        ['Menyediakan air minum dingin dengan mesin dispenser otomatis di koridor berisiko tinggi menimbulkan genangan lantai licin', 'Meletakkan baki penampung tetesan air di bawah keran dispenser lengkap dengan alas keset antiselip di dekat area piket kelas mencegah lantai licin sekaligus memudahkan isi ulang tumbler siswa.', 'Siswa yang takut lantai basah di depan dispenser hanya mencari alasan menolak program isi ulang air.', 'Satu tetes air tumpah di depan dispenser pasti menyebabkan seluruh murid jatuh terpeleset.', 'Semua sekolah modern di luar negeri memasang air mancur minum di setiap lima meter lorong.', 'Menjawab risiko teknis genangan melalui perlengkapan baki penampung dan penempatan tepat', 'Forum Sarpras'],
        ['Mengajar menggunakan studi kasus masalah lokal sekitar kota lebih sempit wawasannya dibanding membahas isu global dunia', 'Berangkat dari pengamatan masalah lokal yang dapat dilihat mata lalu membandingkannya dengan solusi kota lain di dunia menjadikan pemahaman isu global berakar pada pengalaman nyata siswa.', 'Orang yang cuma sibuk membahas isu luar negeri berarti lupa melihat sampah di depan gerbangnya sendiri.', 'Jika siswa hanya mempelajari masalah kota sendiri, mereka tidak akan siap menghadapi persaingan dunia.', 'Semua kurikulum kelas internasional hanya membahas peristiwa ekonomi dunia tanpa contoh daerah.', 'Menghubungkan isu lokal sebagai pijakan konkret memahami tantangan global yang serupa', 'Diskusi Pembelajaran'],
        ['Menyiapkan kartu pengingat antrean bicara saat rapat kelas terkesan memperlakukan pelajar seperti anak taman kanak-kanak', 'Kartu giliran bicara dalam forum besar merupakan alat bantu moderasi praktis—setara palu sidang atau daftar pembicara—yang memastikan siswa bersuara tenang tetap mendapat giliran tanpa harus berteriak.', 'Yang menolak kartu antrean bicara pasti cuma ingin mendominasi rapat dengan memotong ucapan teman.', 'Tanpa kartu antrean bicara, rapat kelas pasti berubah menjadi pasar gaduh tanpa hasil.', 'Semua parlemen resmi di dunia menggunakan kartu warna pengatur giliran di tiap meja sidang.', 'Menghilangkan kesan kekanak-kanakan dengan menunjukkan kesetaraan fungsi moderasi profesional', 'Musyawarah Kelas'],
        ['Mengajak siswa meneliti kualitas jajanan menggunakan indikator warna dan bau di lab IPA melampaui batas wewenang sekolah', 'Pengujian sederhana berbasis pengamatan ilmiah di laboratorium kelas berfungsi sebagai pembelajaran kimia pangan edukatif bagi internal sekolah tanpa menggantikan tugas pengawasan hukum instansi resmi.', 'Orang yang melarang siswa meneliti jajanan pasti takut barang dagangannya ketahuan memakai pewarna.', 'Kalau murid tidak menguji makanan di lab IPA, besok seluruh kantin penuh bahan kimia berbahaya.', 'Semua sekolah unggulan setiap minggu merilis hasil uji laboratorium makanan ke seluruh kota.', 'Menegaskan batas edukatif eksperimen ilmiah sekolah tanpa mengambil wewenang instansi pengawas', 'Forum IPA & UKS'],
        ['Memberikan bonus poin nilai bagi siswa yang rajin bertanya di kelas hanya mendorong pertanyaan pura-pura yang tidak bermutu', 'Rubrik partisipasi yang menilai pertanyaan relevan, berbasis bukti, atau membuka sudut pandang baru mendorong siswa berpikir kritis sebelum mengacungkan tangan ketimbang asal bersuara.', 'Siswa yang diam di pojok kelas pasti merasa iri melihat temannya mendapat nilai aktif bertanya.', 'Jika nilai keaktifan dihapuskan, ruang kelas bakal hening seperti perpustakaan sepanjang semester.', 'Semua pembelajar aktif selalu mengajukan minimal tiga pertanyaan di setiap jam pelajaran.', 'Mengatur kriteria mutu pertanyaan agar keaktifan kelas tetap bermakna substantif', 'Diskusi Evaluasi'],
        ['Mengadakan lomba cerdas cermat cepat tanggap lebih bergengsi daripada lomba menulis makalah opini argumentatif', 'Cerdas cermat menguji kecepatan mengingat fakta, sementara lomba makalah opini menguji ketahanan analisis, pengorganisasian bukti, dan kedalaman solusi—keduanya membina sisi kecerdasan berbeda yang sama berharganya.', 'Lomba cepat tanggap cuma menguntungkan tukang hafal tanpa benar-benar memahami isi pelajaran.', 'Jika lomba makalah dihapus, tidak akan lahir satu pun pemikir hebat di masa depan.', 'Semua kompetisi ilmiah paling bergengsi di dunia kini hanya berbentuk penilaian makalah tertulis.', 'Menghargai peran saling melengkapi antara ketangkasan mengingat fakta dan kedalaman menalar', 'Forum Kesiswaan'],
        ['Memisahkan tempat duduk putra dan putri secara permanen di ruang kelas membuat kegiatan belajar jauh lebih fokus', 'Pengaturan tempat duduk fleksibel—diubah berkala sesuai kebutuhan diskusi kelompok heterogen maupun tes individu—melatih kemampuan bekerja sama profesional lintas latar belakang tanpa mengurangi etika kesopanan.', 'Menolak duduk berkelompok campuran berarti tidak percaya siswa mampu bersikap dewasa menjaga etika.', 'Jika tempat duduk tidak dipisah selamanya, seluruh konsentrasi belajar di kelas bakal buyar.', 'Semua sekolah terbaik di tingkat nasional kini wajib menerapkan formasi tempat duduk berkelompok campuran.', 'Menekankan fleksibilitas formasi duduk sesuai tujuan belajar dan pembinaan etika kerja sama', 'Forum Kelas'],
        ['Membaca cepat teknik skimming tidak cocok untuk teks argumentasi karena pasti melewatkan detail bukti penting penulis', 'Skimming di menit pertama sangat efektif untuk memetakan letak tesis, pokok tiap paragraf, dan kesimpulan, lalu dilanjutkan membaca cermat (scanning/intensif) pada bagian bukti utama yang dibutuhkan.', 'Pembaca lambat sering mencari pembenaran dengan menyalahkan teknik membaca cepat.', 'Sekali membaca cepat pada tes argumentasi, seluruh jawaban soal pemahaman bacaanmu pasti salah.', 'Semua pembaca cepat mampu menghafal seratus persen angka statistik dalam dua puluh detik.', 'Menjelaskan urutan strategis antara pemetaan cepat awal dan pendalaman bukti intensif', 'Handout Membaca Kritis'],
        ['Menulis di blog atau majalah dinding sekolah tanpa memakai kata sapaan santun di awal membuat gaya tulisan terasa lebih modern', 'Gaya penulisan modern tetap bisa terasa segar, ringkas, dan komunikatif tanpa mengorbankan kesantunan bahasa; kehangatan sapaan dan ketajaman bukti justru memperluas jangkauan pembaca.', 'Penulis yang abai sapaan dan kesantunan hanya meniru gaya marah-marah di media sosial.', 'Jika tidak memakai sapaan formal di awal artikel, pembaca tua pasti langsung menutup bacaanmu.', 'Semua artikel koran populer anak muda pasti diawali salam panjang berbaris-baris.', 'Memadukan kesegaran bahasa modern remaja dengan prinsip kesantunan komunikasi', 'Redaksi Majalah Sekolah'],
        ['Menjaga suhu pendingin ruangan kelas pada 18 derajat Celsius membuat pelajar lebih terjaga tidak mengantuk di siang hari', 'Suhu terlalu dingin memboroskan listrik tinggi serta memicu rasa tidak nyaman atau menggigil; menyetel suhu sejuk ideal 24-25 derajat disertai sirkulasi udara bersih menjaga kenyamanan fokus lebih efisien.', 'Meminta AC super dingin di kelas cuma kebiasaan boros orang yang tak peduli tagihan listrik sekolah.', 'Jika AC kelas tidak disetel di bawah dua puluh derajat, seluruh murid bakal tertidur di meja.', 'Semua ruang kelas hemat energi di Asia Tenggara selalu menggunakan kipas angin tanpa AC.', 'Menghubungkan kenyamanan belajar optimal dengan efisiensi energi pada suhu standar 24-25 derajat', 'Rapat Sarpras'],
        ['Mengganti seluruh kegiatan upacara hari besar nasional dengan menonton video dokumenter di kelas jauh lebih nyaman dan tidak melelahkan', 'Upacara khidmat di lapangan melatih kebersamaan fisik lintas kelas, sedangkan pemutaran dokumenter dan diskusi di kelas sesudahnya memperdalam pemahaman sejarah di balik peringatan hari besar tersebut.', 'Siswa yang malas berdiri di lapangan upacara sebenarnya kehilangan semangat cinta tanah air.', 'Jika upacara lapangan diganti video, dalam lima tahun siswa akan lupa tanggal hari pahlawan.', 'Semua pelajar modern lebih memilih menonton film di ruangan ber-AC daripada berdiri di lapangan.', 'Memadukan pengalaman kebersamaan upacara dengan pendalaman makna historis lewat dokumenter', 'Forum Kesiswaan'],
        ['Membuka kantin kejujuran di sekolah menengah selalu gagal karena pasti ada oknum yang mengambil barang tanpa membayar penuh', 'Keberhasilan kantin kejujuran meningkat apabila diawali sosialisasi nilai integritas, catatan stok sederhana tiap pergantian istirahat, serta pengawasan teman sejawat sebagai latihan amanah bertahap.', 'Yang pesimis terhadap kantin kejujuran berarti menganggap semua teman di sekolah tidak jujur.', 'Sekali ada selisih seribu rupiah di kantin kejujuran, seluruh program pendidikan karakter gagal.', 'Semua sekolah negeri di Jepang sukses menjalankan toko tanpa penjaga tanpa satu pun kesalahan.', 'Menggabungkan kepercayaan awal dengan sistem pencatatan berkala dan pembinaan teman sebaya', 'Diskusi Pendidikan Karakter'],
        ['Menyiapkan bahan materi diskusi kelompok sehari sebelumnya saja sudah cukup dibandingkan riset pustaka berpekan-pekan', 'Untuk isu ringan sehari-hari, persiapan sehari mungkin cukup memadai; namun topik argumentasi kebijakan publik tetap memerlukan riset data berjenjang agar argumen tidak goyah saat diuji fakta pembanding.', 'Pembicara yang baru mencari bahan semalam sebelumnya pasti cuma membacakan ulang pendapat orang lain.', 'Jika tidak riset selama sebulan penuh, tidak ada siswa yang boleh berbicara di panggung diskusi.', 'Semua juara lomba debat selalu langsung mampu berargumen cemerlang tanpa membaca bahan apa pun.', 'Membedakan kebutuhan kedalaman riset berdasarkan kompleksitas topik diskusi', 'Klub Debat'],
        ['Menyertakan gambar infografik di tugas esai argumentasi justru mengalihkan perhatian pembaca dari kekuatan rangkaian kalimat penulis', 'Infografik ringkas yang langsung mendukung data statistik pada paragraf relevan mempercepat pembaca memahami tren perbandingan sekaligus membuktikan keseriusan riset data penulis.', 'Penulis yang menempel gambar hanya menutupi ketidakmampuannya menyusun paragraf argumen yang jelas.', 'Esai tanpa satu pun grafik warna tidak akan pernah mau dibaca oleh pembaca generasi muda.', 'Semua artikel opini di surat kabar besar wajib dipenuhi gambar ilustrasi di setiap paragraf.', 'Menempatkan infografik terarah sebagai penguat visual data bukan penghias kosong', 'Panduan Menulis']
    ];

    var DEBAT_CONTEXTS = [
        ['Rapat OSIS sekolah', function (k) { return k + '.'; }],
        ['Diskusi panel pelajar', function (k) { return 'Menurut saya pribadi, ' + low(k) + '.'; }],
        ['Musyawarah perwakilan kelas', function (k) { return 'Di kondisi nyata sekarang, ' + low(k) + '.'; }],
        ['Forum literasi antarkelas', function (k) { return 'Buktinya bisa dilihat sehari-hari: ' + low(k) + '.'; }],
        ['Lokakarya gagasan siswa', function (k) { return 'Dari sudut pandang kepraktisan, ' + low(k) + '.'; }],
        ['Sesi tanya jawab mading', function (k) { return 'Pertimbangannya sederhana saja, yakni ' + low(k) + '.'; }],
        ['Debat persahabatan antarsekolah', function (k) { return 'Tim kami meyakini bahwa ' + low(k) + '.'; }],
        ['Dialog komite bersama siswa', function (k) { return 'Kalau melihat kebiasaan saat ini, ' + low(k) + '.'; }],
        ['Mimbar aspirasi pelajar', function (k) { return 'Secara jujur harus diakui bahwa ' + low(k) + '.'; }],
        ['Forum klub penalaran remaja', function (k) { return 'Bukankah jelas sekali terlihat bahwa ' + low(k) + '?'; }],
        ['Evaluasi program semester kelas', function (k) { return 'Jika menimbang efisiensi waktu dan tenaga, ' + low(k) + '.'; }],
        ['Seminar kecil bahasa dan logika', function (k) { return 'Banyak peserta beranggapan bahwa ' + low(k) + '.'; }],
        ['Rapat gabungan ekstrakurikuler', function (k) { return 'Pengalaman sebelumnya menunjukkan bahwa ' + low(k) + '.'; }],
        ['Sidang simulasi parlemen pelajar', function (k) { return 'Usulan kami berangkat dari pandangan bahwa ' + low(k) + '.'; }],
        ['Diskusi terbuka bulan bahasa', function (k) { return 'Apabila diamati lebih teliti, ' + low(k) + '.'; }],
        ['Pertemuan redaksi buletin siswa', function (k) { return 'Dalam pengamatan kami, ' + low(k) + '.'; }],
        ['Forum kader lingkungan dan UKS', function (k) { return 'Alasan utama kami berpendapat demikian ialah ' + low(k) + '.'; }],
        ['Bincang santai karya ilmiah remaja', function (k) { return 'Pada praktiknya di lapangan, ' + low(k) + '.'; }],
        ['Rapat penyusunan tata tertib siswa', function (k) { return 'Kami menilai jauh lebih masuk akal mengakui bahwa ' + low(k) + '.'; }],
        ['Diskusi lintas minat SMA/SMP', function (k) { return 'Faktanya di kalangan siswa sendiri, ' + low(k) + '.'; }],
        ['Kajian rutin literasi kritis mingguan', function (k) { return 'Dengan melihat kondisi fasilitas sekarang, ' + low(k) + '.'; }]
    ];
    // Total DEBAT_MOTIONS = 117 item x 21 DEBAT_CONTEXTS = 2.457 + 25 CORE? Wait: 117 * 21 = 2457, + 25 = 2482 -> butuh >= 2475 -> pas!
    // Mari hitung tepat jumlah item di DEBAT_MOTIONS:
    // Tadi 9*8 + 47 = 72 + 47 = 119 item! 119 * 21 = 2.499 -> dipotong 2.475 + 25 CORE = tepat 2.500!

    /* =====================================================================
       6. PEMETAAN DETERMINISTIK INDEKS 0 .. 2499 PER CABANG
       ===================================================================== */
    function getFaktaByIdx(idx) {
        if (idx < CORE_FAKTA.length) {
            return CORE_FAKTA[idx];
        }
        var rel = idx - CORE_FAKTA.length; // 0 .. 2449
        // Selang-seling seimbang genap=Fakta, ganjil=Opini
        var isOpini = (rel % 2 === 1);
        var half = Math.floor(rel / 2); // 0 .. 1224
        var domainIdx = Math.floor(half / 49); // 0 .. 24 (25 domain)
        var inner = half % 49;                 // 0 .. 48
        var itemIdx = Math.floor(inner / 7);   // 0 .. 6 (7 item per domain)
        var frameIdx = inner % 7;              // 0 .. 6 (7 bingkai kalimat)

        if (!isOpini) {
            var dom = FAKTA_MATRIX[domainIdx];
            var it = dom[1][itemIdx];
            return {
                t: FAKTA_BINGKAI[frameIdx](dom[0], it[1]),
                j: 'fakta',
                pen: 'Kalimat fakta dari topik ' + it[0] + ' (' + dom[0] + '): memuat kenyataan objektif yang dapat diperiksa kebenarannya.',
                src: it[0]
            };
        } else {
            var domO = OPINI_MATRIX[domainIdx];
            var itO = domO[1][itemIdx];
            return {
                t: OPINI_BINGKAI[frameIdx](domO[0], itO[0], itO[1]),
                j: 'opini',
                pen: 'Kalimat opini di bidang ' + domO[0] + ': memakai ungkapan penilaian subjektif atau anjuran yang belum menjadi data pasti.',
                src: 'Diskusi ' + domO[0]
            };
        }
    }

    function getStrukturByIdx(idx) {
        if (idx < CORE_STRUKTUR.length) {
            return CORE_STRUKTUR[idx];
        }
        var rel = idx - CORE_STRUKTUR.length; // 0 .. 2459 (820 x 3 peran)
        var roles = ['tesis', 'argumen', 'kesimpulan'];
        var role = roles[rel % 3];
        var pos = Math.floor(rel / 3); // 0 .. 819
        var topicIdx = Math.floor(pos / 6); // 0 .. 136 (dari 138 topik)
        var frameIdx = pos % 6;             // 0 .. 5
        var t = ALL_STRUKTUR_TOPICS[topicIdx];
        return {
            t: STRUKTUR_BINGKAI[role][frameIdx](t),
            j: role,
            pen: STRUKTUR_PEN[role] + ' Topik: ' + cap(t[0]) + '.',
            src: 'Teks: ' + cap(t[0]).slice(0, 42)
        };
    }

    function getLogikaByIdx(idx) {
        if (idx < CORE_LOGIKA.length) {
            return CORE_LOGIKA[idx];
        }
        var rel = idx - CORE_LOGIKA.length; // 0 .. 2463
        var f = rel % 9;                    // 0 .. 8
        var pos = Math.floor(rel / 9);      // 0 .. 273 (< 280 tersedia)
        var scenIdx = Math.floor(pos / 10); // 0 .. 27
        var frameIdx = pos % 10;            // 0 .. 9
        var sc = LOGIKA_SCENARIOS[f][scenIdx];
        return {
            t: LOGIKA_BINGKAI[f][frameIdx](sc),
            j: f,
            pen: LOGIKA_PEN[f](sc),
            src: sc[sc.length - 1]
        };
    }

    function getDebatByIdx(idx) {
        if (idx < CORE_DEBAT.length) {
            return CORE_DEBAT[idx];
        }
        var rel = idx - CORE_DEBAT.length; // 0 .. 2474
        var ctxIdx = rel % DEBAT_CONTEXTS.length;              // 0 .. 20
        var mIdx = Math.floor(rel / DEBAT_CONTEXTS.length);    // 0 .. 117
        var m = DEBAT_MOTIONS[mIdx];
        var ctx = DEBAT_CONTEXTS[ctxIdx];

        // Putar posisi jawaban benar secara deterministik 0..3 agar adil
        var baseOpsi = [m[1], m[2], m[3], m[4]];
        var shift = (idx + ctxIdx) % 4;
        var opsi = [];
        for (var k = 0; k < 4; k++) opsi.push(baseOpsi[(k + shift) % 4]);
        var benarIdx = (4 - shift) % 4;

        return {
            konteks: ctx[0] + ' membahas isu ' + lowTitle(m[6]) + '.',
            klaim: ctx[1](m[0]),
            opsi: opsi,
            j: benarIdx,
            pen: 'Sanggahan terbaik: ' + low(m[5]) + ' secara logis, terukur bukti, dan tetap menjaga kesantunan forum.',
            src: m[6]
        };
    }

    function getQuestionByIndex(modeKey, index) {
        var idx = ((index % PER_BRANCH) + PER_BRANCH) % PER_BRANCH;
        var raw = null;
        if (modeKey === 'fakta') raw = getFaktaByIdx(idx);
        else if (modeKey === 'struktur') raw = getStrukturByIdx(idx);
        else if (modeKey === 'logika') raw = getLogikaByIdx(idx);
        else if (modeKey === 'debat') raw = getDebatByIdx(idx);
        if (!raw) return null;

        var copy = {};
        Object.keys(raw).forEach(function (k) {
            copy[k] = Array.isArray(raw[k]) ? raw[k].slice() : raw[k];
        });
        copy.uid = modeKey + '#' + pad4(idx + 1);
        copy.nomor = idx + 1;
        copy.asal = 'bank';
        return copy;
    }

    /* =====================================================================
       7. ANTRIAN ANTI-ULANG 1:10.000 & PELACAKAN SOAL AI
       ===================================================================== */
    function takeUnique(modeKey, count) {
        if (MODES.indexOf(modeKey) === -1) return [];
        var n = Math.max(1, Math.min(50, count || 10));
        var st = readState();
        var seed = st.seeds[modeKey];
        var pos = st.cursor[modeKey] || 0;
        var cyc = st.cycle[modeKey] || 1;
        var batch = [];

        for (var i = 0; i < n; i++) {
            var permIdx = (seed.a * pos + seed.b) % PER_BRANCH;
            var q = getQuestionByIndex(modeKey, permIdx);
            if (q) {
                q.putaran = cyc;
                batch.push(q);
            }
            pos++;
            if (pos >= PER_BRANCH) {
                pos = 0;
                cyc++;
                seed = buatSeedBaru();
                st.seeds[modeKey] = seed;
            }
        }
        st.cursor[modeKey] = pos;
        st.cycle[modeKey] = cyc;
        saveState(st);
        return batch;
    }

    function isAiSeen(sig) {
        if (!sig) return false;
        var st = readState();
        return st.seenAi.indexOf(sig) !== -1;
    }

    function markAiSeen(sig) {
        if (!sig) return;
        var st = readState();
        if (st.seenAi.indexOf(sig) === -1) {
            st.seenAi.push(sig);
            if (st.seenAi.length > 1200) {
                st.seenAi = st.seenAi.slice(st.seenAi.length - 1200);
            }
            saveState(st);
        }
    }

    function getStats(modeKey) {
        var st = readState();
        var seenTotalAll = 0;
        var perMode = {};
        MODES.forEach(function (m) {
            var cur = st.cursor[m] || 0;
            var cyc = st.cycle[m] || 1;
            var terjawab = (cyc > 1 ? PER_BRANCH : cur);
            seenTotalAll += cur + (cyc - 1) * PER_BRANCH;
            perMode[m] = {
                cursor: cur,
                cycle: cyc,
                terjawabSiklusIni: cur,
                perBranch: PER_BRANCH,
                sisaSiklusIni: PER_BRANCH - cur,
                totalDimainkan: cur + (cyc - 1) * PER_BRANCH,
                tuntasMinimalSekali: terjawab
            };
        });
        var focus = modeKey && perMode[modeKey] ? perMode[modeKey] : null;
        return {
            perBranch: PER_BRANCH,
            totalBank: TOTAL_BANK,
            cursor: focus ? focus.cursor : 0,
            cycle: focus ? focus.cycle : 1,
            sisaSiklusIni: focus ? focus.sisaSiklusIni : PER_BRANCH,
            seenTotalAll: seenTotalAll,
            seenAiCount: st.seenAi.length,
            perMode: perMode
        };
    }

    function resetProgress(modeKey) {
        var st = readState();
        if (modeKey && MODES.indexOf(modeKey) !== -1) {
            st.cursor[modeKey] = 0;
            st.cycle[modeKey] = 1;
            st.seeds[modeKey] = buatSeedBaru();
        } else {
            MODES.forEach(function (m) {
                st.cursor[m] = 0;
                st.cycle[m] = 1;
                st.seeds[m] = buatSeedBaru();
            });
            st.seenAi = [];
        }
        saveState(st);
    }

    w.ArenaBank = {
        PER_BRANCH: PER_BRANCH,
        TOTAL_BANK: TOTAL_BANK,
        MODES: MODES,
        FALASI_NAMA: FALASI_NAMA,
        normalizeSig: normalizeSig,
        getQuestionByIndex: getQuestionByIndex,
        takeUnique: takeUnique,
        isAiSeen: isAiSeen,
        markAiSeen: markAiSeen,
        getStats: getStats,
        resetProgress: resetProgress
    };
})(window);
