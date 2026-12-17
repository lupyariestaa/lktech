/**
 * KONTEN PANDUAN PUBLIK per tool (`/tools/panduan/[slug]`).
 *
 * Modul murni tanpa impor runtime agar dapat diuji Node. Konten sengaja unik per
 * tool (bukan template kosong) supaya halaman panduan punya nilai SEO nyata dan
 * tidak menyaingi workspace yang tetap login-gated.
 *
 * Aturan: jangan menulis klaim yang tidak bisa diverifikasi ("100% aman"),
 * angka pengguna fiktif, atau batas yang berbeda dari body tool.
 */

export type ToolGuideFaq = {
  question: string;
  answer: string;
};

export type ToolGuide = {
  slug: string;
  /** Judul H1 panduan (boleh berbeda dari nama tool di registry). */
  title: string;
  intro: string;
  steps: readonly string[];
  useCases: readonly string[];
  faq: readonly ToolGuideFaq[];
};

/** Tanggal editorial konten panduan (dipakai metadata & sitemap). */
export const TOOL_GUIDES_UPDATED = "2026-11-22";

export const TOOL_GUIDES: readonly ToolGuide[] = [
  {
    slug: "color-picker",
    title: "Color Studio: Ambil Warna Gambar, Palet, HEX, RGB, dan HSL",
    intro:
      "Color Studio LKTech membantu Anda memilih warna dari kontrol visual atau gambar lokal, mengekstrak palet representatif, memeriksa kontras teks, membuat gradient, dan menyalin nilai yang siap dipakai di desain maupun kode. Semua perhitungan berjalan di browser Anda.",
    steps: [
      "Buka Color Studio dari ruang tools LKTech.",
      "Pilih warna lewat kontrol visual, preset, atau tempel kode HEX; atur alfa bila diperlukan.",
      "Untuk mengambil warna dari referensi, buka menu Dari gambar, pilih gambar lokal, lalu klik titik warna pada preview; pengguna keyboard dapat memakai panah dan Enter/Spasi.",
      "Gunakan palet, pemeriksa kontras, atau pembuat gradient sesuai kebutuhan, lalu salin HEX, RGB, HSL, CSS, atau CSS variables palet.",
    ],
    useCases: [
      "Menyamakan warna komponen dengan warna brand.",
      "Mengambil kode warna dan palet dari referensi visual atau screenshot lokal.",
      "Membuat varian warna dengan tingkat transparansi berbeda.",
      "Menyalin deklarasi CSS untuk langsung ditempel di stylesheet.",
      "Memeriksa apakah kombinasi teks dan latar memenuhi ambang kontras WCAG.",
    ],
    faq: [
      {
        question: "Format warna apa yang bisa dihasilkan Color Studio?",
        answer:
          "Color Studio menampilkan HEX, RGB, HSL, deklarasi CSS background, CSS gradient, serta CSS variables dari palet. Nilai dapat disalin dari workspace.",
      },
      {
        question: "Apakah saya perlu akun untuk memakai Color Studio?",
        answer:
          "Demo warna di halaman /tools bisa dicoba tanpa akun. Untuk workspace penuh, pengambilan warna gambar, dan fitur salin nilai, masuk dengan akun LKTech.",
      },
      {
        question: "Apakah gambar atau warna saya dikirim ke server?",
        answer:
          "Tidak. Nilai warna dan gambar lokal diproses di browser Anda dan tidak dikirim maupun disimpan di server.",
      },
      {
        question: "Bisakah mengatur transparansi warna?",
        answer:
          "Bisa. Atur nilai alfa untuk mendapatkan warna semi-transparan; hasil HEX, RGB, dan HSL akan mengikuti nilai tersebut.",
      },
      {
        question: "Bagaimana cara mengambil warna dari gambar?",
        answer:
          "Pilih gambar dari perangkat Anda pada menu Dari gambar, lalu klik titik yang ingin diambil pada preview. Tool juga membuat palet representatif dari gambar tersebut. Gambar dibaca lokal, maksimal 15 MB, 8 megapiksel, dan sisi 8.192 px.",
      },
    ],
  },
  {
    slug: "image-to-webp",
    title: "Cara Kompres Banyak Gambar ke WebP di Browser Tanpa Unggah",
    intro:
      "Gambar ke WebP mengubah hingga 30 gambar lokal menjadi WebP secara berurutan dengan kontrol kualitas, batas dimensi, rasio output, mode fit, dan latar. Setiap hasil dapat diunduh sendiri-sendiri atau sebagai satu ZIP, tanpa mengunggah gambar ke server mana pun.",
    steps: [
      "Siapkan gambar PNG, JPG, WebP statis, GIF, BMP, atau AVIF maksimal 15 MB per berkas.",
      "Buka tool Gambar ke WebP dan pilih satu atau beberapa berkas dari perangkat Anda.",
      "Atur kualitas, batas dimensi, rasio output, mode fit (contain/cover), dan latar; pengaturan berlaku untuk seluruh antrean.",
      "Proses antrean, periksa status tiap gambar, lalu unduh hasil atau buat ZIP.",
    ],
    useCases: [
      "Memperkecil banyak gambar sekaligus untuk mempercepat halaman website.",
      "Menyiapkan foto produk dengan ukuran berkas lebih ringan.",
      "Mengompres aset blog sebelum diunggah ke CMS.",
      "Mengirim satu ZIP berisi gambar yang sudah dioptimalkan.",
    ],
    faq: [
      {
        question: "Apakah gambar saya diunggah ke server?",
        answer:
          "Tidak. Gambar dibaca dan diubah di browser Anda; tidak ada berkas yang dikirim atau disimpan di server LKTech.",
      },
      {
        question: "Berapa batas ukuran dan jumlah gambar?",
        answer:
          "Setiap berkas maksimal 15 MB dan 8 megapiksel dengan sisi maksimal 8.192 px; maksimal 30 berkas per antrean dan total masukan 100 MB. Signature, tipe berkas, serta dimensi diperiksa sebelum gambar didekode.",
      },
      {
        question: "Bagaimana mengatur kualitas WebP?",
        answer:
          "Gunakan kontrol kualitas untuk memilih nilai antara 0,1 dan 1. Nilai sekitar 0,8 biasanya menjadi titik awal yang seimbang antara ukuran dan ketajaman.",
      },
      {
        question: "Apakah GIF atau WebP animasi didukung?",
        answer:
          "Hanya frame pertama yang diproses. Hasil selalu WebP statis dan diverifikasi signature serta dimensinya sebelum ditawarkan untuk diunduh.",
      },
      {
        question: "Apa bedanya mode contain dan cover?",
        answer:
          "Contain memuat seluruh gambar; ruang kosong pada rasio output diisi warna latar. Cover memenuhi kanvas sehingga tepi gambar yang berlebih dipotong. Pilih rasio Asli bila tidak ingin ada crop atau ruang tambahan.",
      },
      {
        question: "Apakah transparansi gambar dipertahankan?",
        answer:
          "Secara default latar Transparan mempertahankan alpha WebP. Pilih Warna solid untuk mengisi ruang contain atau area transparan sumber dengan warna tertentu.",
      },
    ],
  },
  {
    slug: "image-to-pdf",
    title: "Gabung Gambar Jadi PDF di Browser (Tanpa Unggah)",
    intro:
      "Gambar ke PDF menyusun hingga 20 gambar menjadi satu dokumen PDF dengan urutan yang bisa diseret atau diatur lewat tombol, rotasi per gambar, pilihan 1/2/4 gambar per halaman, ukuran halaman A4/Letter/Legal atau ukuran gambar, orientasi, latar halaman, serta pilihan contain/cover. Pilih beberapa gambar sekaligus untuk diputar atau dihapus, dan tambahkan halaman sampul berisi judul/penulis bila perlu. Ringkasan menampilkan jumlah halaman dan perkiraan kasar ukuran hasil sebelum dibuat. Seluruh proses berjalan lokal di browser.",
    steps: [
      "Pilih hingga 20 gambar dari perangkat Anda.",
      "Susun urutan dengan menyeret kartu atau tombol naik/turun; centang beberapa gambar untuk memutar atau menghapusnya sekaligus.",
      "Pilih ukuran halaman A4, Letter, Legal, atau sesuaikan dengan gambar; atur jumlah gambar per halaman, orientasi, tepi, mode contain/cover, dan warna latar.",
      "Periksa jumlah halaman/perkiraan ukuran, isi judul/penulis, aktifkan nomor halaman dan/atau halaman sampul bila perlu, lalu buat dan unduh PDF.",
    ],
    useCases: [
      "Menggabungkan foto tugas atau dokumen menjadi satu PDF.",
      "Menyusun lampiran gambar untuk pendaftaran atau administrasi.",
      "Membuat portofolio sederhana dari beberapa gambar.",
      "Mengirim kumpulan gambar dalam satu berkas yang rapi.",
    ],
    faq: [
      {
        question: "Berapa jumlah gambar yang bisa digabung?",
        answer:
          "Satu proses mendukung hingga 20 gambar, dengan ukuran maksimal 15 MB, 8 megapiksel, dan sisi 8.192 px per gambar.",
      },
      {
        question: "Format gambar apa yang didukung?",
        answer:
          "Tool menerima PNG, JPG, WebP, GIF, BMP, dan AVIF. Signature, tipe berkas, dan dimensi diperiksa sebelum gambar didekode di browser.",
      },
      {
        question: "Apakah saya bisa mengatur ukuran halaman PDF?",
        answer:
          "Bisa. Pilih A4, Letter, Legal, atau opsi sesuaikan dengan ukuran gambar. Untuk halaman berukuran tetap, orientasi Potret, Lanskap, atau Otomatis (mengikuti rasio gambar) dapat dipilih. Margin dapat diatur untuk opsi halaman berukuran tetap.",
      },
      {
        question: "Apakah bisa menaruh beberapa gambar dalam satu halaman?",
        answer:
          "Bisa untuk halaman berukuran tetap: pilih 2 atau 4 gambar per halaman. Dua gambar disusun vertikal pada halaman potret dan horizontal pada halaman lanskap; empat gambar memakai grid 2×2 dengan jarak antar sel. Mode contain/cover berlaku pada tiap sel. Opsi ini tidak tersedia saat halaman mengikuti ukuran gambar; pada orientasi otomatis, orientasi halaman mengikuti gambar pertama di halaman tersebut.",
      },
      {
        question: "Bagaimana mengubah urutan atau mengelola banyak gambar?",
        answer:
          "Seret kartu gambar ke posisi baru, atau gunakan tombol naik/turun sebagai alternatif keyboard. Centang beberapa gambar (atau Pilih semua) lalu putar 90° atau hapus sekaligus; perubahan urutan, rotasi, atau daftar gambar langsung membatalkan hasil PDF sebelumnya.",
      },
      {
        question: "Apakah bisa menambahkan halaman sampul?",
        answer:
          "Bisa. Aktifkan Halaman sampul untuk menambahkan satu halaman judul di depan gambar, memakai judul dan penulis yang Anda isi (atau \"Dokumen\" bila judul kosong). Sampul mengikuti ukuran halaman dan orientasi tetap yang dipilih; pada orientasi otomatis atau ukuran gambar, sampul memakai A4 potret. Sampul tidak diberi nomor halaman.",
      },
      {
        question: "Bagaimana mengatur rotasi dan crop gambar?",
        answer:
          "Gunakan tombol putar pada tiap gambar untuk memutar 90°. Mode Contain memuat seluruh gambar dan mengisi ruang kosong dengan warna latar; mode Cover memenuhi area sel dan memotong tepi yang berlebih. Saat memakai 2/4 gambar per halaman, pengaturan ini berlaku pada tiap sel. Mode Cover tidak tersedia saat halaman mengikuti ukuran gambar.",
      },
      {
        question: "Apa yang terjadi pada gambar transparan?",
        answer:
          "Gambar transparan ditempatkan di atas warna latar halaman yang Anda pilih (default putih), sehingga tampilannya konsisten saat PDF dibuka di pembaca mana pun.",
      },
      {
        question: "Apakah ukuran PDF bisa diperkirakan sebelum dibuat?",
        answer:
          "Ringkasan di dekat tombol Buat PDF menampilkan jumlah halaman pasti dan rentang perkiraan kasar ukuran hasil berdasarkan ukuran berkas input serta jumlah halaman. Ukuran pasti baru muncul setelah PDF selesai dibuat karena kompresi bergantung pada isi piksel; angka perkiraan bisa berbeda.",
      },
      {
        question: "Apakah gambar atau PDF dikirim ke server?",
        answer:
          "Tidak. Gambar diproses dan PDF dibuat di browser Anda; judul/penulis hanya ditulis ke dokumen yang Anda unduh. Tidak ada berkas yang diunggah atau disimpan di server.",
      },
    ],
  },
  {
    slug: "text-formatter",
    title: "Formatter JSON & Teks Online yang Berjalan Lokal",
    intro:
      "Formatter Teks merapikan JSON dengan indentasi pilihan, memadatkannya menjadi satu baris, membersihkan teks biasa—termasuk akhir baris LF/CRLF, hapus baris duplikat, dan pakai hasil sebagai masukan—memvalidasi CSV (dengan pratinjau tabel terbatas), merapikan daftar URL tanpa fetch, serta encode/decode Base64 UTF-8 dengan batas byte ketat. Base64 bukan enkripsi. Isi teks tidak dikirim ke server.",
    steps: [
      "Tempel teks, JSON, CSV, daftar URL, atau Base64 ke area input.",
      "Pilih mode: JSON (rapikan/minify), teks, CSV, daftar URL, encode Base64, atau decode Base64.",
      "Atur opsi khusus mode: indentasi/urutkan kunci untuk JSON; akhir baris dan hapus duplikat untuk teks; delimiter dan akhir baris untuk CSV; normalisasi URL untuk daftar URL.",
      "Jalankan pemrosesan, tinjau hasil/pratinjau, lalu salin, unduh, atau pakai hasil sebagai masukan.",
    ],
    useCases: [
      "Membaca respons API JSON yang masih satu baris.",
      "Merapikan konfigurasi JSON sebelum disimpan ke repositori.",
      "Membersihkan teks hasil salin-tempel dari spasi berlebih dan baris duplikat.",
      "Menyiapkan file teks atau CSV berakhiran CRLF untuk sistem Windows.",
      "Memeriksa dan menormalkan CSV hasil ekspor sebelum diimpor ke aplikasi lain.",
      "Membersihkan daftar tautan dari spasi, duplikat, dan format host/protokol yang tidak konsisten.",
      "Mengodekan teks UTF-8 ke Base64 standar atau mendekode Base64 kembali ke teks yang bisa dibaca.",
    ],
    faq: [
      {
        question: "Apakah teks saya diunggah ke server?",
        answer:
          "Tidak. Teks diproses di browser Anda dan tidak dikirim atau disimpan di server LKTech.",
      },
      {
        question: "Berapa batas panjang teks?",
        answer:
          "Input dibatasi 2 juta karakter per proses agar browser tetap responsif. Batas ini ditampilkan di tool.",
      },
      {
        question: "Apakah tool memvalidasi JSON?",
        answer:
          "Ya. Mode JSON akan menampilkan pesan kesalahan dengan lokasi baris/kolom bila input bukan JSON yang valid, tanpa menggemakan isi teks dan tanpa mengirimnya ke mana pun.",
      },
      {
        question: "Bisakah membersihkan teks dan mengubah akhir baris?",
        answer:
          "Bisa. Mode Rapikan teks membuang spasi di ujung baris dan merapikan baris kosong. Anda dapat memilih akhir baris LF (Unix) atau CRLF (Windows) serta menghapus baris duplikat dengan mempertahankan kemunculan pertama.",
      },
      {
        question: "Apakah hasil bisa dijadikan masukan lagi?",
        answer:
          "Ya. Tombol Pakai hasil sebagai masukan mengganti draf masukan dengan hasil saat ini, meminta konfirmasi lebih dulu bila draf berbeda agar tidak hilang.",
      },
      {
        question: "Bisakah mengubah JSON menjadi satu baris?",
        answer:
          "Bisa. Gunakan mode minify untuk menghasilkan JSON tanpa indentasi dan baris baru.",
      },
      {
        question: "Bagaimana mode CSV bekerja?",
        answer:
          "Parser memvalidasi delimiter (otomatis, koma, titik koma, atau tab) dan kutip ganda sesuai CSV. Isi sel tidak diubah; hanya gaya kutip, BOM di awal, dan akhir baris LF/CRLF yang dinormalisasi. Pratinjau tabel dibatasi 20 baris × 10 kolom, sedangkan berkas unduhan memuat seluruh data.",
      },
      {
        question: "Apakah daftar URL di-fetch atau dicek ke internet?",
        answer:
          "Tidak. Mode daftar URL hanya memeriksa sintaks http/https secara lokal, membuang baris kosong, menghapus duplikat, dan opsional menormalkan host/protokol. Tidak ada permintaan jaringan yang dibuat.",
      },
      {
        question: "Apakah Base64 di sini aman untuk rahasia?",
        answer:
          "Base64 adalah encoding, bukan enkripsi. Tool ini mengodekan teks UTF-8 ke Base64 standar dan mendekodenya kembali secara lokal di browser dengan validasi alfabet/padding serta batas 1.500.000 byte. Spasi dan baris baru pada masukan decode diabaikan.",
      },
    ],
  },
  {
    slug: "webp-to-image",
    title: "Ubah Banyak WebP ke PNG, JPG, GIF, BMP, atau AVIF",
    intro:
      "WebP ke Gambar mengubah hingga 20 WebP statis lokal ke format yang Anda pilih secara berurutan, dengan opsi rasio output, mode fit, dan warna latar. Setiap hasil diverifikasi signature sebelum ditawarkan untuk diunduh. File diproses lokal di browser; WebP animasi tetap ditolak agar frame tidak hilang diam-diam.",
    steps: [
      "Pilih hingga 20 berkas WebP statis, masing-masing maksimal 15 MB dan 8 megapiksel.",
      "Pilih format keluaran: PNG, JPG, GIF, BMP, atau AVIF. Format berlaku untuk seluruh antrean.",
      "Atur kualitas JPG/AVIF, rasio output, mode fit, dan latar bila diperlukan.",
      "Proses antrean; setiap hasil diverifikasi dan tersedia untuk diunduh satu per satu atau sebagai ZIP.",
    ],
    useCases: [
      "Mengonversi banyak WebP ke PNG sekaligus untuk mempertahankan transparansi.",
      "Menyiapkan salinan JPG dari koleksi WebP untuk aplikasi yang belum mendukungnya.",
      "Membuat GIF statis dari WebP untuk platform yang memerlukan GIF.",
      "Menghasilkan AVIF dari WebP untuk pengujian kompatibilitas codec.",
    ],
    faq: [
      {
        question: "Apakah gambar saya diunggah ke server?",
        answer:
          "Tidak. Pembacaan, decode, dan konversi berlangsung lokal di browser Anda. Berkas tidak dikirim atau disimpan di server LKTech.",
      },
      {
        question: "Bisakah mengubah WebP animasi?",
        answer:
          "Tidak. Tool menolak WebP animasi dengan pesan jelas agar frame tambahan tidak hilang tanpa pemberitahuan. Ini berlaku untuk setiap item dalam antrean.",
      },
      {
        question: "Apa yang terjadi pada transparansi?",
        answer:
          "PNG, GIF, dan AVIF dapat mempertahankan alpha bila latar Transparan dipilih. JPG dan BMP selalu meratakan area transparan; warna latarnya dapat diubah lewat opsi Warna solid (default putih).",
      },
      {
        question: "Bisakah memotong gambar ke rasio tertentu?",
        answer:
          "Bisa. Pilih rasio output 1:1, 4:3, 3:4, 16:9, atau 9:16 lalu tentukan mode fit. Contain memuat seluruh gambar dan mengisi ruang kosong dengan latar; cover memenuhi kanvas dan memotong tepi yang berlebih. Rasio Asli tidak melakukan crop.",
      },
      {
        question: "Berapa batas file, jumlah, dan dimensi?",
        answer:
          "Hingga 20 WebP, masing-masing maksimal 15 MB dan 8 megapiksel; total masukan 80 MB. Gambar yang melampaui batas ditolak sebelum masuk antrean.",
      },
      {
        question: "Mengapa AVIF pertama kali bisa lebih lama?",
        answer:
          "Encoder AVIF lokal perlu dimuat saat pertama kali digunakan. Ini hanya terjadi sekali; setelah dimuat, item berikutnya dalam antrean langsung diproses.",
      },
    ],
  },
  {
    slug: "pdf-to-image",
    title: "Ubah PDF Jadi Gambar PNG/JPG di Browser",
    intro:
      "PDF ke Gambar merender halaman PDF menjadi PNG atau JPG di browser. Pilih halaman dari pratinjau visual, gunakan pilihan semua/ganjil/genap/rentang, atur resolusi, lalu unduh per halaman atau sebagai ZIP. Setiap hasil diperiksa MIME, signature, dan dimensinya sebelum ditawarkan. PDF tidak diunggah ke server.",
    steps: [
      "Pilih berkas PDF dengan ukuran maksimal 25 MB.",
      "Pilih halaman lewat kartu pratinjau, atau gunakan semua, ganjil, genap, maupun rentang.",
      "Tentukan format PNG/JPG dan preset resolusi web, standar, atau cetak.",
      "Render halaman dipilih; unduh masing-masing hasil atau buat ZIP lokal setelah hasil selesai.",
    ],
    useCases: [
      "Mengambil pratinjau halaman PDF untuk dokumentasi.",
      "Mengubah halaman tertentu menjadi gambar untuk presentasi.",
      "Membuat gambar dari materi PDF tanpa aplikasi tambahan.",
      "Menyiapkan thumbnail halaman PDF untuk keperluan web.",
    ],
    faq: [
      {
        question: "Berapa batas PDF yang bisa diproses?",
        answer:
          "Ukuran berkas maksimal 25 MB dan maksimal 30 halaman per proses. Untuk PDF yang lebih panjang, gunakan rentang halaman secara bertahap.",
      },
      {
        question: "Resolusi apa yang tersedia?",
        answer:
          "Tersedia preset web 72 dpi (1×), standar 108 dpi (1,5×), cetak ringan 144 dpi (2×), dan cetak 216 dpi (3×). Resolusi lebih tinggi menghasilkan gambar lebih tajam dengan ukuran berkas lebih besar. Sisi terpanjang hasil tetap dibatasi 4.096 piksel.",
      },
      {
        question: "Apakah PDF saya diunggah?",
        answer:
          "Tidak. PDF dibaca dan dirender di browser Anda menggunakan pdf.js; tidak ada berkas yang dikirim atau disimpan di server.",
      },
      {
        question: "Apakah semua halaman langsung diunduh?",
        answer:
          "Tidak. Hasil ditampilkan per halaman agar Anda dapat mengunduh yang dibutuhkan, mengulangi halaman gagal, atau membuat satu ZIP dari seluruh hasil yang sudah terverifikasi. Ini menghindari pemblokiran unduhan massal oleh browser.",
      },
      {
        question: "Bagaimana memilih halaman?",
        answer:
          "Klik kartu pratinjau untuk memilih halaman satu per satu. Tombol cepat memilih semua pratinjau, halaman ganjil, atau halaman genap. Input rentang menerima bentuk seperti 1-3,5 atau 8-; maksimal 30 halaman untuk satu proses.",
      },
    ],
  },
];

/** Cari panduan berdasarkan slug (case-insensitive). */
export function getToolGuide(slug: string): ToolGuide | null {
  const key = slug.trim().toLowerCase();
  return TOOL_GUIDES.find((guide) => guide.slug === key) ?? null;
}

/** Daftar slug panduan (untuk `generateStaticParams` & sitemap). */
export function toolGuideSlugs(): string[] {
  return TOOL_GUIDES.map((guide) => guide.slug);
}
