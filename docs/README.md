# Dokumentasi Pengembangan LKTech

Folder ini berisi dokumentasi pengembangan (development docs) untuk proyek
LKTech — bukan dokumentasi user-facing. Semua catatan teknis, rencana, alur
implementasi, dan status task ditulis di sini agar rapi & mudah dilacak.

## Konvensi penamaan

```
docs/
  README.md                         # indeks ini
  YYYY-MM-DD-<slug-fitur>.md        # satu dokumen per task/fitur besar
```

Contoh: `2026-02-14-auth-split-dan-produk.md`

## Isi yang disarankan per dokumen

- **Ringkasan** — apa yang dikerjakan & mengapa.
- **Tujuan / Scope** — batasan jelas (in-scope & out-of-scope).
- **Keputusan desain** — pilihan arsitektur + alasan (dan alternatif yang ditolak).
- **Alur implementasi** — langkah/tahapan teknis.
- **Daftar file** — file baru/diubah beserta perannya.
- **Status task** — checklist progres (Done / In Progress / Todo).
- **Catatan operasional** — env, migrasi data, langkah manual, dll.

## Daftar dokumen

### Dokumen task / fitur (berdasarkan tanggal)

| Tanggal    | Dokumen                                                                 | Status      |
| ---------- | ----------------------------------------------------------------------- | ----------- |
| 2027-01-02 | [Verifikasi Produksi & Audit Performa Beranda](2027-01-02-verifikasi-produksi-audit-performa.md) | ✅ Audit selesai; rekomendasi optimasi P0–P2 belum dikerjakan |
| 2027-01-02 | [Skeleton Loading Beranda (Animated Skeleton `/`)](2027-01-02-skeleton-loading-beranda.md) | ✅ Selesai (kode + gate lokal); QA manual lintas perangkat terbuka |
| 2027-01-01 | [Polish Layar Loading Root (Brand Loading Screen)](2027-01-01-polish-loading-screen.md) | ✅ Selesai (kode + gate lokal); QA manual lintas perangkat terbuka |
| 2027-01-01 | [Perbaikan Responsif & Profesional Bottom Nav Mobile](2027-01-01-perbaikan-responsif-bottom-nav.md) | ✅ Selesai (kode + gate lokal); QA manual lintas perangkat terbuka |
| 2026-12-31 | [Polish Navbar Publik & Bottom Nav Mobile](2026-12-31-polish-navbar-dan-bottom-nav.md) | ✅ Selesai (kode + gate lokal); QA manual lintas perangkat terbuka |
| 2026-12-30 | [Upgrade CTA Kontak Responsif & Navigasi Bawah Mobile (GSAP)](2026-12-30-upgrade-cta-dan-nav-bottom.md) | ✅ Selesai (kode + gate lokal); QA manual lintas perangkat terbuka |
| 2026-12-30 | [Upgrade Navbar — Responsif, Drawer Mobile & Aksesibilitas](2026-12-30-upgrade-navbar-responsif.md) | ✅ Selesai (kode + gate lokal); QA manual lintas perangkat terbuka |
| 2026-12-30 | [Upgrade SEO Halaman "Jasa Pembuatan Website Tasikmalaya"](2026-12-30-upgrade-seo-jasa-pembuatan-website-tasikmalaya.md) | ✅ Selesai (kode + gate lokal); tugas owner M8–M9 terbuka |
| 2026-11-15 | [Dashboard Ruang LKTech Tools — Rencana Produk, UX & Eksekusi](2026-11-15-upgrade-dashboard-ruang-tools.md) | ✅ Diimplementasikan (T1–T7); lint/tsc/test 102/build 217/E2E 18 hijau; QA visual 360–1440 lolos; belum commit |
| 2026-11-14 | [Upgrade Landing LKTech Tools — Rencana Produk, UX & Eksekusi](2026-11-14-upgrade-landing-lktech-tools.md) | ✅ Diimplementasikan (Paket A+B+C); QA manual tersisa |
| 2026-11-01 | [LKTech Tools — Product & Technical Development Plan](2026-11-01-lktech-tools-space.md) | ✅ MVP (F1–F3) + F2d/F2e (5 tool) + F5 (landing `/tools` & ruang `/tools/ruang`); F4 (berbayar) di luar cakupan |
| 2026-02-14 | [Auth split (admin/user) + Sistem Produk](2026-02-14-auth-split-dan-produk.md) | Selesai |
| 2026-10-02 | [Rencana Upgrade Sistem Media (M1–M6)](2026-10-02-media-system-upgrade.md) | Selesai |
| 2026-10-02 | [Upgrade Sidebar Dashboard Admin (audit UI/UX + task flow)](2026-10-02-sidebar-dashboard-upgrade.md) | Selesai |
| 2026-10-02 | [Modul Admin Orders/Pesanan (audit + task flow)](2026-10-02-orders-admin-module.md) | Selesai |
| 2026-10-02 | [Revisi Sistem Produk (galeri, lightbox, ratio 16:9, kanvas paket, alur pilih paket)](2026-10-02-revisi-sistem-produk.md) | Selesai |
| 2026-10-02 | [Prompt Generate Image Cover Produk (6 prompt)](2026-10-02-prompt-image-cover-produk.md) | Referensi |
| 2026-10-02 | [Upgrade Sistem Portfolio (audit + task flow)](2026-10-02-upgrade-sistem-portfolio.md) | Selesai |
| 2026-10-02 | [Prompt Ekstraksi Data Portofolio (untuk agent project klien)](2026-10-02-prompt-ekstraksi-data-portofolio.md) | Referensi |
| 2026-10-02 | [Upgrade Sistem Layanan (landing bergantian + detail hardcoded)](2026-10-02-upgrade-sistem-layanan.md) | Selesai |
| 2026-10-03 | [Peningkatan Blog — SEO & Discovery (kategori, tag, RSS, JSON-LD)](2026-10-03-peningkatan-blog-seo-discovery.md) | Selesai |
| 2026-10-03 | [Halaman Harga / Paket Publik (`/harga`)](2026-10-03-halaman-harga-publik.md) | Selesai |
| 2026-10-05 | [Portal Akun Pengguna — Perluasan (profil, favorit, alamat, pesan lagi)](2026-10-05-portal-akun-pengguna.md) | Selesai |
| 2026-10-05 | [Modul Pengguna & Nomor WhatsApp (profil WA + "Kelola User" dashboard)](2026-10-05-modul-pengguna-dan-whatsapp.md) | Selesai |
| 2026-10-05 | [Email Transaksional ke Pembeli (konfirmasi pesanan & update status)](2026-10-05-email-transaksional-pembeli.md) | Selesai |
| 2026-10-05 | [Kupon / Diskon — Modul Promo (admin + penerapan di keranjang & checkout)](2026-10-05-kupon-diskon.md) | Selesai |
| 2026-10-05 | [Dashboard Analitik Penjualan (grafik omzet, tren pesanan, produk terlaris)](2026-10-05-analitik-penjualan.md) | Selesai |
| 2026-10-05 | [Audit & Rencana Peningkatan: Email Transaksional, Kupon, Analitik](2026-10-05-audit-email-kupon-analitik.md) | Selesai (R0–R7) |
| 2026-10-06 | [🚀 Roadmap Pengembangan (Konsep & Arah Lanjutan)](2026-10-06-roadmap-pengembangan.md) | 📝 Rencana |
| 2026-10-06 | [Fase Detail — Konversi & Closing (Mayar.id, bundling, urgency, abandoned checkout)](2026-10-06-fase-konversi-closing.md) | ✅ P0–P6 selesai (kode) |
| 2026-10-06 | [Setup Pembayaran Online & Unduhan (Mayar.id) — Panduan Operasional](2026-10-06-setup-pembayaran-mayar.md) | 🔧 Setup (aktif) |
| 2026-10-05 | [Ulasan & Rating Produk (verified purchase + moderasi + JSON-LD)](2026-10-05-ulasan-rating-produk.md) | ✅ Selesai (R0–R6) |
| 2026-10-05 | [Operasional & Kualitas Teknis (Tema 4: audit log, rate-limit, env, CI, visual)](2026-10-05-operasional-tema4.md) | ✅ Selesai (O1–O5) |
| 2026-10-05 | [Laporan Otomatis & CRM Mini (Tema 3 lanjutan)](2026-10-05-laporan-crm-mini.md) | ✅ Selesai (L1–L6) |
| 2026-10-05 | [Retensi & Engagement (Tema 2: loyalitas/poin, newsletter, alert wishlist, WA)](2026-10-05-retensi-tema2.md) | ✅ Selesai (R1–R5) |
| 2026-10-06 | [Task — Upgrade Halaman Beranda / Landing Page (H0–H8)](2026-10-06-task-upgrade-beranda.md) | ✅ Selesai (kode) |
| 2026-10-06 | [Upgrade Halaman Beranda — Dokumen Fase & Eksekusi (H0–H8)](2026-10-06-upgrade-beranda.md) | ✅ Selesai (kode) |
| 2026-10-09 | [Upgrade Sistem Blog (B0–B8: editor, media, dashboard, UI publik, SEO)](2026-10-09-upgrade-blog.md) | Selesai (kode) |
| 2026-10-10 | [Hapus Total Sistem Testimoni (analisis dampak + task)](2026-10-10-task-hapus-sistem-testimoni.md) | ✅ Selesai (kode) |
| 2026-10-11 | [Hapus Total Sistem Poin / Loyalitas (analisis dampak + task)](2026-10-11-task-hapus-sistem-poin.md) | ✅ Selesai (kode) |
| 2026-10-11 | [Audit & QA Sistem Pesanan (temuan gap: keamanan, bug, performa, UX, kualitas)](2026-10-11-audit-sistem-pesanan.md) | ✅ Batch 1–4 selesai (build hijau) |
| 2026-10-11 | [Rekomendasi Upgrade Dashboard "Kelola Pesanan"](2026-10-11-rekomendasi-upgrade-dashboard-pesanan.md) | 📝 Rekomendasi (approved) |
| 2026-10-11 | [Task Eksekusi — Upgrade Dashboard "Kelola Pesanan" (fase O0–O8)](2026-10-11-task-upgrade-dashboard-pesanan.md) | ✅ Selesai (O0–O8, kode) |
| 2026-10-11 | [Perbaikan Menu "Kelola Pesanan" — Audit & Remediasi Gap (G1–G23)](2026-10-11-perbaikan-menu-pesanan.md) | ✅ Selesai (kode) |
| 2026-10-11 | [Perbaikan Sistem Newsletter & Broadcast — Remediasi P0 (unsubscribe rusak)](2026-10-11-perbaikan-newsletter-broadcast.md) | ✅ Selesai (P0, kode) |
| 2026-10-11 | [Perbaikan Sistem Newsletter & Broadcast — P1/P2/P3 (UI daftar, pratinjau, riwayat, dll)](2026-10-11-perbaikan-newsletter-broadcast-p1.md) | ✅ Selesai (P1–P3, kode) |
| 2026-10-11 | [Perbaikan & Upgrade Sistem Kupon (K0–K6)](2026-10-11-task-perbaikan-kupon.md) | ✅ Selesai (kode) |
| 2026-10-11 | [Upgrade Sistem Kupon — Rencana Optimalisasi (C0–C9)](2026-10-11-upgrade-sistem-kupon.md) | ✅ Selesai (kode) |
| 2026-10-11 | [Upgrade UI/UX Dialog Kupon (Proper)](2026-10-11-upgrade-ui-dialog-kupon.md) | ✅ Selesai (kode) |
| 2026-10-11 | [Sistem Pengaturan (Settings) Super Proper & Terintegrasi (S0–S9)](2026-10-11-perencanaan-pengaturan.md) | ✅ Selesai (kode) |
| 2026-10-11 | [Catatan Gap — Polish Sistem Pengaturan (Audit)](2026-10-11-polish-pengaturan-gap.md) | 🚧 P0–P3 selesai (kode); P4 (QA) tersisa |
| 2026-10-12 | [SEO & Konten Mesin (Perencanaan & Fase S0–S7)](2026-10-12-seo-konten-mesin.md) | ✅ Selesai (S0–S7, kode) |
| 2026-10-13 | [PWA — Installable, Cache Ringan, Offline Fallback (Tema 3.5)](2026-10-13-pwa.md) | ✅ Selesai (kode; Web Push ditunda) |
| 2026-10-14 | [Halaman Tentang Kami (`/tentang`)](2026-10-14-halaman-tentang-kami.md) | ✅ Selesai (kode) |
| 2026-10-14 | [Upgrade Navbar — Menu Bertingkat (Dropdown & Akordeon)](2026-10-14-upgrade-navbar-bertingkat.md) | ✅ Selesai (kode) |
| 2026-10-14 | [Perbaikan Build Gagal — `/admin` Ter-prerender + Query Firestore Tanpa Pengaman](2026-10-14-perbaikan-build-admin-prerender.md) | ✅ Selesai (kode) |
| 2026-10-14 | [Optimasi Cache Firestore — Hemat Kuota Baca (unstable_cache + revalidateTag)](2026-10-14-optimasi-cache-firestore.md) | ✅ Selesai (kode) |
| 2026-10-15 | [Blueprint — Upgrade UI/UX Halaman Beranda (Storytelling Scroll + Premium Minimalis)](2026-10-15-blueprint-upgrade-homepage-uiux.md) | ✅ Selesai — F0–F8 + F6 (kode + QA, 2026-10-20) |
| 2026-10-21 | [Audit Dashboard Admin — otorisasi, integritas data, UX, performa, a11y, ops](2026-10-21-audit-dashboard-admin.md) | 🛠️ ADM-10/14/20/24/25 ✅ kode; ADM-15/16/17 🟡 parsial; ADM-21/22 perbaikan kode; ADM-23 perlu uji browser; P1 masih punya CSP/kuota; staging/produksi + popup Google belum |

### Dokumen pendukung (referensi & setup)

| Dokumen | Isi |
| ------- | --- |
| [ADMIN-SETUP.md](ADMIN-SETUP.md) | Panduan mengaktifkan dashboard admin (Firebase Auth + Firestore) |
| [tech-stack.md](tech-stack.md) | Pilihan teknologi & arsitektur proyek |
| [identitas-perusahaan.md](identitas-perusahaan.md) | Profil & identitas resmi LKTech (branding, kontak) |
| [SETUP-LOGO-TEKNOLOGI.md](SETUP-LOGO-TEKNOLOGI.md) | Cara memasang logo teknologi di section marquee |
| [PORTOFOLIO-DATA.md](PORTOFOLIO-DATA.md) | Data proyek portofolio (contoh) |

> Rencana kerja aktif & task yang belum selesai: lihat [`TASK-SELANJUTNYA.md`](../TASK-SELANJUTNYA.md) di root proyek — mulai dari blok **"STATUS & PETA SEKARANG"** di bagian atasnya (kondisi live, fase roadmap, NEXT TASK, konvensi kerja).
