/**
 * Konten prioritas SEO lokal: "Jasa Pembuatan Website Tasikmalaya".
 *
 * Hanya berlaku untuk pasangan layanan `pembuatan-website` × kota
 * `tasikmalaya`; halaman kota lain tetap memakai data generik `locations.ts`.
 * Modul ini sengaja bebas impor runtime agar mudah diuji dengan Node.
 *
 * Prinsip kejujuran:
 * - Hanya memakai fakta yang tersedia di repo (lokasi Padakembang, layanan,
 *   paket, alur kerja, estimasi durasi, kebijakan domain/hosting).
 * - Tanpa klaim klien, angka statistik, sertifikasi, atau jaminan peringkat.
 */

/** Tanggal konten prioritas diperbarui (YYYY-MM-DD) — dipakai sitemap & dokumen. */
export const LOCAL_SEO_UPDATED = "2026-12-30";

export type PriorityFaq = { question: string; answer: string };

export type PriorityLocalPage = {
  serviceSlug: string;
  locationSlug: string;
  path: string;
  /** Title halaman; template root menambahkan ` | LKTech`. */
  metaTitle: string;
  metaDescription: string;
  /** Potongan H1 agar kata terakhir bisa diberi aksen visual. */
  h1Prefix: string;
  h1Highlight: string;
  /** Teks H1 utuh (harus sama dengan gabungan prefix + highlight). */
  h1: string;
  eyebrow: string;
  heroDescription: string;
  /** Tanggal konten diperbarui (YYYY-MM-DD) untuk sitemap. */
  updatedAt: string;
  intro: { heading: string; paragraphs: string[] };
  needs: {
    heading: string;
    intro: string;
    items: { title: string; description: string }[];
  };
  websiteTypes: {
    heading: string;
    intro: string;
    items: { title: string; description: string }[];
  };
  reasons: { heading: string; intro: string; items: string[] };
  process: {
    heading: string;
    intro: string;
    steps: { title: string; description: string }[];
  };
  packages: {
    heading: string;
    intro: string;
    detail: string;
    note: string;
  };
  coverage: {
    heading: string;
    paragraphs: string[];
    points: string[];
  };
  faqs: PriorityFaq[];
};

export const PRIORITY_LOCAL_PAGES: readonly PriorityLocalPage[] = [
  {
    serviceSlug: "pembuatan-website",
    locationSlug: "tasikmalaya",
    path: "/layanan/pembuatan-website/tasikmalaya",
    metaTitle: "Jasa Pembuatan Website Tasikmalaya",
    metaDescription:
      "Jasa pembuatan website Tasikmalaya untuk UMKM, sekolah, dan bisnis lokal. Berbasis di Padakembang, bisa diskusi tatap muka. Konsultasi gratis.",
    h1Prefix: "Jasa Pembuatan Website",
    h1Highlight: "Tasikmalaya",
    h1: "Jasa Pembuatan Website Tasikmalaya",
    eyebrow: "Pembuatan Website · Tasikmalaya",
    heroDescription:
      "LKTech membantu UMKM, sekolah, dan bisnis di Tasikmalaya memiliki website yang cepat, rapi, dan mudah dikelola — dikerjakan dari Padakembang, Tasikmalaya.",
    updatedAt: LOCAL_SEO_UPDATED,
    intro: {
      heading: "Jasa Pembuatan Website Tasikmalaya untuk Bisnis Lokal",
      paragraphs: [
        "LKTech adalah jasa pembuatan website Tasikmalaya yang berbasis di Padakembang, Kabupaten Tasikmalaya. Kami membantu UMKM, sekolah, dan bisnis lokal memiliki website yang cepat, rapi, dan mudah dikelola — bukan sekadar halaman statis yang jarang diperbarui.",
        "Karena dikerjakan dari Tasikmalaya, komunikasi terasa lebih dekat. Diskusi awal bisa lewat WhatsApp atau tatap muka dengan janji temu di area Tasikmalaya. Untuk bisnis di luar Tasikmalaya yang membutuhkan layanan remote, proses tetap bisa berjalan online.",
        "Setiap website dimulai dari tujuan yang jelas: menyampaikan informasi dengan benar, membangun kepercayaan calon pelanggan, dan memudahkan mereka menghubungi bisnis Anda. Kami tidak memulai dari template asal jadi, melainkan dari kebutuhan dan alur kerja usaha Anda.",
      ],
    },
    needs: {
      heading: "Website seperti apa yang dibutuhkan bisnis di Tasikmalaya?",
      intro:
        "Kebutuhan tiap usaha berbeda. Berikut gambaran umum yang sering relevan untuk bisnis di Tasikmalaya — kami bantu sesuaikan dengan kondisi dan prioritas Anda.",
      items: [
        {
          title: "UMKM kerajinan & fashion",
          description:
            "Website katalog membantu calon pembeli melihat produk, bahan, ukuran, dan cara pesan tanpa harus bertanya satu per satu. Cocok untuk brand lokal yang ingin terlihat lebih profesional saat menawarkan produk ke luar daerah.",
        },
        {
          title: "Kuliner & oleh-oleh",
          description:
            "Tampilkan menu atau produk andalan, cerita usaha, lokasi, jam buka, dan tautan pemesanan. Pengunjung jadi lebih mudah memutuskan sebelum datang atau memesan.",
        },
        {
          title: "Pendidikan & kursus",
          description:
            "Sekolah, yayasan, bimbel, dan kursus bisa memakai website untuk profil lembaga, program, jadwal, galeri kegiatan, informasi pendaftaran, dan pengumuman resmi.",
        },
        {
          title: "Pertanian & agribisnis",
          description:
            "Profil usaha, katalog hasil panen atau produk olahan, serta informasi kontak memudahkan pembeli dan mitra mengenal usaha Anda.",
        },
        {
          title: "Jasa & profesional lokal",
          description:
            "Konsultan, praktisi, komunitas, atau penyedia jasa lain bisa memakai landing page dan halaman layanan untuk menjelaskan keahlian, paket, dan cara menghubungi.",
        },
      ],
    },
    websiteTypes: {
      heading: "Layanan pembuatan website di Tasikmalaya",
      intro:
        "Jenis website disesuaikan dengan tujuan bisnis. Anda bisa mulai dari kebutuhan paling mendesak, lalu mengembangkannya bertahap.",
      items: [
        {
          title: "Landing Page",
          description:
            "Satu halaman yang fokus pada satu tujuan, misalnya promosi produk, pendaftaran acara, atau pengenalan layanan. Cocok untuk kampanye yang perlu CTA jelas.",
        },
        {
          title: "Company Profile",
          description:
            "Profil usaha yang memuat tentang perusahaan, layanan, keunggulan, dan kontak. Membantu calon klien menilai kredibilitas sebelum berdiskusi.",
        },
        {
          title: "Toko Online & Katalog",
          description:
            "Etalase produk dengan katalog, keranjang, dan alur pemesanan. Bisa dimulai dari katalog yang terhubung ke WhatsApp, lalu dikembangkan bertahap.",
        },
        {
          title: "Website Sekolah & Instansi",
          description:
            "Informasi lembaga, berita, agenda, galeri, dan halaman pendaftaran agar orang tua, siswa, atau masyarakat mendapat sumber informasi resmi.",
        },
        {
          title: "Web App & Dashboard",
          description:
            "Sistem berbasis web dengan panel admin, manajemen data, autentikasi, dan integrasi API untuk kebutuhan operasional yang lebih khusus.",
        },
        {
          title: "Blog & Media Online",
          description:
            "Portal artikel dengan kategori, pencarian, dan pengelolaan konten mandiri agar bisnis bisa membagikan informasi dan ilmu secara rutin.",
        },
      ],
    },
    reasons: {
      heading: "Kenapa memilih LKTech di Tasikmalaya?",
      intro:
        "Fokus kami sederhana: hasil yang jelas, komunikasi yang terbuka, dan website yang bisa Anda rawat setelah selesai.",
      items: [
        "Berbasis di Padakembang, Kabupaten Tasikmalaya. Pertemuan tatap muka bisa dijadwalkan di area Tasikmalaya sesuai kesepakatan.",
        "Komunikasi langsung lewat WhatsApp pada jam kerja dengan zona waktu yang sama, WIB.",
        "Ruang lingkup, estimasi waktu, dan biaya dibahas sejak awal. Domain dan hosting dibantu pengurusannya dan dibayarkan langsung ke penyedia tanpa markup.",
        "Struktur website rapi, responsif, dan ramah SEO. Anda juga dibantu memahami cara memperbarui konten lewat panel admin atau CMS.",
        "Tidak ada janji peringkat instan. Optimasi SEO dilakukan dengan praktik wajar: struktur semantik, metadata, kecepatan, dan konten yang bermanfaat.",
      ],
    },
    process: {
      heading: "Alur pembuatan website dari Tasikmalaya",
      intro:
        "Proses pengerjaan dibuat bertahap supaya Anda tahu posisi pekerjaan dan bisa memberi masukan sebelum tahap berikutnya.",
      steps: [
        {
          title: "Discovery & Brief",
          description:
            "Kami mempelajari tujuan bisnis, target pengunjung, dan referensi yang Anda sukai. Diskusi bisa lewat WhatsApp atau tatap muka di area Tasikmalaya sesuai kesepakatan.",
        },
        {
          title: "Wireframe & Desain UI",
          description:
            "Struktur halaman dan arah visual disusun lalu dikirim untuk persetujuan sebelum masuk ke pengembangan.",
        },
        {
          title: "Pengembangan",
          description:
            "Website dibangun responsif, diuji di berbagai ukuran layar, dan dilengkapi integrasi WhatsApp serta fitur yang disepakati.",
        },
        {
          title: "Launch & Dukungan",
          description:
            "Website dionlinekan, Anda menerima panduan pengelolaan, dan tersedia opsi pendampingan atau maintenance.",
        },
      ],
    },
    packages: {
      heading: "Paket & estimasi biaya website di Tasikmalaya",
      intro:
        "Pilihan paket disesuaikan dengan kebutuhan. Paket Basic cocok untuk UMKM atau personal yang baru mulai dengan landing page atau profil 1–5 halaman. Paket Profesional untuk bisnis yang berkembang dan membutuhkan desain custom, halaman lebih lengkap, serta optimasi SEO. Paket Custom untuk e-commerce, sistem khusus, integrasi pembayaran atau API, dan kebutuhan panel admin.",
      detail:
        "Estimasi pengerjaan: landing page umumnya 1–2 minggu, website profil 2–4 minggu, dan e-commerce atau web app 4–8 minggu tergantung kompleksitas. Harga pastinya mengikuti ruang lingkup; lihat daftar paket dan halaman harga untuk gambaran.",
      note:
        "Biaya domain dan hosting dibayarkan langsung ke penyedia, tanpa markup dari kami.",
    },
    coverage: {
      heading: "Melayani Tasikmalaya Kota & Kabupaten",
      paragraphs: [
        "Kami berbasis di Padakembang, Kabupaten Tasikmalaya. Untuk klien di Kota Tasikmalaya maupun kabupaten, pertemuan tatap muka dapat dijadwalkan di area Tasikmalaya sesuai kesepakatan.",
        "Proyek dari luar Tasikmalaya tetap bisa dikerjakan secara remote melalui WhatsApp, email, dan pertemuan online. Tidak perlu datang ke kantor untuk memulai konsultasi.",
      ],
      points: [
        "Konsultasi awal gratis lewat WhatsApp atau halaman kontak.",
        "Diskusi kebutuhan bisa online atau tatap muka dengan janji temu di area Tasikmalaya.",
        "Respons pada jam kerja, zona waktu WIB.",
        "Serah terima mencakup panduan penggunaan dan akses yang disepakati.",
      ],
    },
    faqs: [
      {
        question: "Berapa biaya jasa pembuatan website di Tasikmalaya?",
        answer:
          "Biaya tergantung ruang lingkup: jumlah halaman, desain, fitur, dan integrasi. Ada paket Basic, Profesional, dan Custom; lihat halaman Harga untuk gambaran, lalu konsultasikan kebutuhan Anda untuk mendapatkan estimasi.",
      },
      {
        question: "Apakah bisa konsultasi atau ketemuan langsung di Tasikmalaya?",
        answer:
          "Bisa. Kami berbasis di Padakembang, Kabupaten Tasikmalaya. Pertemuan tatap muka dapat dijadwalkan di area Tasikmalaya sesuai kesepakatan; diskusi awal juga bisa lewat WhatsApp.",
      },
      {
        question: "Berapa lama pengerjaan website?",
        answer:
          "Landing page umumnya 1–2 minggu, website profil 2–4 minggu, sedangkan e-commerce atau web app bisa 4–8 minggu tergantung kompleksitas dan kejelasan materi.",
      },
      {
        question: "Apakah melayani seluruh Tasikmalaya?",
        answer:
          "Ya, kami melayani kebutuhan website untuk bisnis di Kota Tasikmalaya dan Kabupaten Tasikmalaya. Untuk luar kota, pengerjaan bisa dilakukan secara remote.",
      },
      {
        question: "Apakah domain dan hosting termasuk?",
        answer:
          "Kami membantu proses pembelian dan konfigurasi domain serta hosting. Biaya domain dan hosting dibayarkan langsung ke penyedia, tanpa markup dari kami.",
      },
      {
        question: "Apakah saya bisa mengubah konten sendiri?",
        answer:
          "Bisa. Untuk paket yang membutuhkan, kami menyediakan panel admin atau CMS sederhana beserta panduan singkat penggunaannya.",
      },
      {
        question: "Apakah website ramah SEO?",
        answer:
          "Website dibangun dengan struktur semantik, metadata, sitemap, dan optimasi kecepatan. Optimasi ini membantu pengunjung dan mesin pencari memahami konten, tetapi tidak menjamin posisi tertentu di Google.",
      },
      {
        question: "Apakah website bisa dikembangkan nanti?",
        answer:
          "Bisa. Struktur dibuat modular sehingga halaman, fitur, atau integrasi baru dapat ditambahkan seiring pertumbuhan bisnis.",
      },
      {
        question: "Apakah tersedia maintenance?",
        answer:
          "Tersedia opsi pendampingan atau maintenance setelah website online, sesuai kebutuhan dan kesepakatan. Paket Custom mencakup maintenance dan pendampingan.",
      },
      {
        question: "Bagaimana cara memulai?",
        answer:
          "Hubungi kami lewat WhatsApp atau halaman Kontak. Ceritakan kebutuhan bisnis Anda; kami bantu tentukan ruang lingkup, paket, dan langkah berikutnya.",
      },
    ],
  },
];

/** Ambil konten prioritas untuk pasangan layanan × kota tertentu. */
export function getPriorityLocalPage(
  serviceSlug: string,
  locationSlug: string,
): PriorityLocalPage | undefined {
  return PRIORITY_LOCAL_PAGES.find(
    (p) => p.serviceSlug === serviceSlug && p.locationSlug === locationSlug,
  );
}

/** `true` bila pasangan layanan × kota memiliki konten prioritas. */
export function isPriorityLocalPage(
  serviceSlug: string,
  locationSlug: string,
): boolean {
  return Boolean(getPriorityLocalPage(serviceSlug, locationSlug));
}

/**
 * Label tautan internal layanan → kota. Halaman prioritas memakai kata kunci
 * utama; halaman kota lain mempertahankan pola lama.
 */
export function getServiceCityLinkLabel(
  serviceSlug: string,
  locationSlug: string,
  serviceTitle: string,
  locationName: string,
): string {
  return (
    getPriorityLocalPage(serviceSlug, locationSlug)?.h1 ??
    `${serviceTitle} di ${locationName}`
  );
}
