# Task Selanjutnya — LKTech Website

> Dokumentasi ini mencatat pekerjaan yang **belum terselesaikan** & rencana lanjutan.
> Terakhir diperbarui: sesi **Verifikasi Produksi & Audit Performa Beranda** (2027-01-02); sebelumnya sesi **Skeleton Loading Beranda (Animated Skeleton `/`)** (2027-01-02), **Polish Layar Loading Root (Brand Loading Screen)** (2027-01-01), **Perbaikan Responsif & Profesional Bottom Nav Mobile** (2027-01-01), **Polish Navbar Publik & Bottom Nav Mobile** (2026-12-31), **Upgrade CTA Kontak Responsif & Navigasi Bawah Mobile (GSAP)** (2026-12-30), **Upgrade Navbar — Responsif, Drawer Mobile & Aksesibilitas** (2026-12-30), **Upgrade SEO halaman "Jasa Pembuatan Website Tasikmalaya"** (2026-12-30), dan **Upgrade UI login User & Admin** (2026-12-23).
>
> 🧭 **Tindak lanjut audit SEO (AUD-02…AUD-10) ✅ SELESAI (kode, 2026-10-26):** commit `6f5f7ea` — observabilitas memakai `logEvent` terstruktur, panel **Status & observabilitas**, validasi parameter GA4 di logika murni, fallback `defaultGa4Range`, satu keputusan status GA4, `pruneSeoAudits()` lewat `after()`, `.env.example` bersih, dan gating `SEO_DISABLED_FEATURES` di server. Tes `test:seo-ops` (5) + `test:seo-endpoints` (9); unit 799/799; build & tsc hijau.
>
> 📊 **Section Statistik S1–S4 ✅ SELESAI (kode, 2026-10-26):** commit `4fa882e` — `docs/2026-10-26-planning-pengembangan-section-statistik.md` — integritas `verified`, validasi & editor, presentasi a11y, dan **S4 angka turunan objektif** (proyek/layanan/kota) dengan tombol sinkron **manual**; "Klien Puas" tetap manual. Tes `test:stats` (18).
>
> 🗺️ **Arah pengembangan jangka menengah–panjang:** lihat **[`docs/2026-10-06-roadmap-pengembangan.md`](docs/2026-10-06-roadmap-pengembangan.md)** (peta tema: Konversi & Closing · Retensi · Kepercayaan & Skala · Operasional). Rekomendasi utama: **Pembayaran online (P0)** → **Ulasan & rating (P0)** → Retensi.
>
> 🔎 **Inisiatif SEO & Konten Mesin ✅ SELESAI (S0–S7, 2026-10-12):** **[`docs/2026-10-12-seo-konten-mesin.md`](docs/2026-10-12-seo-konten-mesin.md)** — sinyal teknis, structured data (FAQ/Breadcrumb/ItemList/LocalBusiness/SearchAction/Review), hub kategori/tag, programmatic SEO (40 halaman kota), panel Search Console. **Kode tuntas; langkah manual pemilik (verifikasi GSC + submit sitemap) ✅ SELESAI 2026-10-14 (lihat M1).**
>
> 💳 **Fase detail Konversi & Closing:** **[`docs/2026-10-06-fase-konversi-closing.md`](docs/2026-10-06-fase-konversi-closing.md)** — gateway **Mayar.id** (Headless API V2), fulfillment dua jalur (INSTAN download / JASA konfirmasi), bundling, urgency, abandoned checkout. **FASE P0–P6 selesai (kode; uji sandbox P0/P1 terverifikasi).**
> 🛠️ **Setup pembayaran & unduhan (langkah manual):** **[`docs/2026-10-06-setup-pembayaran-mayar.md`](docs/2026-10-06-setup-pembayaran-mayar.md)**.
>
> ⏰ **Cron otomatis ✅ AKTIF (2026-10-13):** 5 endpoint `/api/cron/*` kini dijadwalkan
> via **GitHub Actions** (`.github/workflows/cron.yml`, repo publik = gratis), bukan Vercel
> Cron (butuh plan Pro). `CRON_SECRET` terpasang di Vercel (Production) **dan** GitHub repo
> secret. Sekaligus memperbaiki bug: `wishlist-alerts` gagal 500 (`stock: undefined`).
> Lihat §"SESI INI — Cron Otomatis (A1)".
>
> 📱 **PWA ✅ SELESAI (kode, 2026-10-13):** `docs/2026-10-13-pwa.md` — manifest
> (`app/manifest.ts`), service worker vanilla (`public/sw.js`), halaman `/offline`,
> ikon installable. **Web Push ditunda** (butuh kunci VAPID).
>
> 📊 **Agregasi Harian Analitik ✅ SELESAI (kode, 2026-10-13):** `docs/2026-10-13-analytics-daily.md` — koleksi `analytics_daily/{yyyy-mm-dd}` + cron `/api/cron/analytics-daily` (tiap jam) + jalur baca cepat (fallback otomatis ke LIVE). Kill-switch `ANALYTICS_DAILY=off`.
>
> 🧪 **E2E Playwright ✅ SELESAI (kode + CI, 2026-10-13):** `docs/2026-10-13-e2e-playwright.md` — 16 smoke test halaman publik + aset/endpoint kunci, jalan di CI setelah build.
>
> 🔐 **Anti-enumeration kupon ✅ (KP-M4, 2026-10-13):** rate-limit per-IP + tolak cepat kode non-wajar + observability (kode disamarkan) di `/api/coupons/validate`.
>
> 📄 **Halaman Tentang Kami ✅ SELESAI (kode, 2026-10-14):** `docs/2026-10-14-halaman-tentang-kami.md` — rute `/tentang` (cerita, misi/visi, nilai, teknologi, statistik, CTA), konten statis `ABOUT` di `content.ts`, integrasi nav + sitemap + smoke E2E, JSON-LD `AboutPage`.
>
> 🧭 **Upgrade Navbar Bertingkat ✅ SELESAI (kode, 2026-10-14):** `docs/2026-10-14-upgrade-navbar-bertingkat.md` — menu terpusat `src/lib/nav.ts` (murni), dropdown desktop (hover + keyboard) & akordeon mobile, `NAV_LINKS` dihapus, bug "Semua Layanan" ganda diperbaiki, `layout.tsx` `/tentang` ditambahkan (sebelumnya tanpa navbar/footer). Test `test:nav-menu` (6) + E2E `e2e/nav.spec.ts`.
>
> 🚑 **Perbaikan Build Gagal ✅ SELESAI (kode, 2026-10-14):** `docs/2026-10-14-perbaikan-build-admin-prerender.md` — deploy gagal karena (1) `/admin` ikut di-prerender saat build → `force-dynamic` di layout dashboard, dan (2) `getSalesAnalytics()` membaca Firestore tanpa `try/catch` → kini fail-safe (`buildEmptyAnalytics`). Build kini sukses meski kuota Firestore habis.
>
> 🧊 **Optimasi Cache Firestore ✅ SELESAI (kode, 2026-10-14):** `docs/2026-10-14-optimasi-cache-firestore.md` — hemat kuota baca: `unstable_cache` untuk pembaca publik (`settings`/`content`/`articles`/`products`/`projects`/`promos`) + invalidasi `revalidateTag` di tiap mutasi admin; cache TTL singkat untuk analitik. Reader admin tetap segar (`read*`).
>
> 🎨 **Upgrade UI/UX Beranda (storytelling scroll + premium minimalis) ✅ SELESAI (kode + QA, 2026-10-20):** [`docs/2026-10-15-blueprint-upgrade-homepage-uiux.md`](docs/2026-10-15-blueprint-upgrade-homepage-uiux.md) — **F0–F8 + F6 selesai**: fondasi util, hero upgrade, ritme/jahitan antar-section, **F3 pinned storytelling** (alur kerja di-pin), **F4 bento grid layanan**, dan **F5 scene 3D/WebGL lazy** di hero (tablet+). **F7 (revisi):** elemen 3D kini jadi fokus kolom kanan hero (terpusat); mockup dipindah ke section **Pratinjau** (browser saja) — mobile hero murni teks. **F7.1:** inti 3D dibuat "hidup & interaktif" — reaksi kursor (tilt/parallax/lampu partikel), reaksi scroll, **drag-to-spin**, entrance, konstelasi+satelit+starfield, dan **bloom sinematik** (`@react-three/postprocessing`). **F7.2:** scene 3D tak lagi **terpotong kotak** — komposisi di-fit ke frame, halo di-bias ke dalam, plus soft-fade tepi 2 lapis (shader partikel + `mask-image`) tanpa mengubah `overflow-hidden`/layout. **F7.3:** kolom kiri hero di-upgrade — kicker chip uppercase, judul **mask-reveal** (transform-only, tetap satu `<h1>`), paragraf ber-penekanan, CTA **magnetic + shine**, trust bar **count-up**, dan parallax scroll **berlapis** per blok; teks/kalimat **tidak diubah**. Ikut memperbaiki **bug pre-existing**: intro loader tidak pernah unmount pada reduced-motion (blokir klik & kunci scroll). **F7.4:** judul & sub-judul hero kini **berputar 3 varian** dengan **animasi ketik** (judul diketik per karakter → sub fade-in → jeda 3 dtk → hapus → varian berikutnya); posisi CTA/trust bar **tidak bergeser** (nol CLS, diuji), render pertama tetap varian `#1` utuh untuk SSR/SEO, dan `prefers-reduced-motion` statis. **F7.5:** section **Pratinjau** tidak lagi carousel satu kartu — gambarnya kini **band melengkung ala silinder** (8 pita/tile, loop murni CSS `transform`, full-bleed, tile besar `tileHeight` 52% + sudut 4px, tanpa WebGL/dep baru), gambar berganti hanya saat tile membungkus di luar layar, `prefers-reduced-motion` menampilkan band **beku & utuh** di busurnya, dan gambar dioptimalkan Cloudinary (`f_auto,q_auto,w_900`) — **6 MB → 372 KB** dengan preload tertunda (IntersectionObserver + `loading="lazy"`), teks section **rata tengah**. Audit 390/768/1440/1920: overflow-x 0, CLS ≈ 0, semua tile ter-paint, seam antar tile tetap garis tipis di semua fase animasi. **F7.6:** elemen 3D hero kini **tidak ikut dimuat/menyala sebelum intro loader selesai** (gerbang intro per-mount di `intro-gate.tsx`) — audit menemukan panggung fallback **kosong ±6 detik** (fallback di-unmount saat hidrasi, canvas 3D baru muncul belakangan) + init 3D berebut main thread dengan animasi pembuka. Kini fallback CSS tampil terus sampai frame pertama 3D lalu **cross-fade 700 ms**, probe WebGL melepas konteksnya (konteks hidup 3 → 2), `antialias:false`, bola inti 96² → 64², entrance diperhalus. Verifikasi: nol kejadian GL sebelum intro selesai, `canvas opacity 1`, mobile 390 tanpa canvas, reduced-motion tanpa GL, soft-nav beranda→halaman lain→beranda = nol GL selama intro diputar ulang; chunk `three` tetap terpisah (1.001 KB) & tak ada di 19 `<script>` HTML awal. **F7.7:** keluhan "**dua elemen 3D berbeda** saat refresh vs setelah loading" ternyata bukan soal bentuk fallback, tapi soal **waktu**: render pertama scene memblokir main thread ±4 dtk, dan jam three.js (R3F `clock.getDelta()`) terus berjalan di belakangnya → frame pertama yang *benar-benar tampil* sudah di `t ≈ 4 s` (`uIntro ≈ 1`: bola bergelombang + partikel) sementara fallback masih halus. Perbaikan: **frame beku** — selama cross-fade belum tuntas kanvas ber-`frameloop="never"` dan digambar manual via `advance(0)` (di mode itu R3F memaksa `delta` & `elapsedTime` = 0 → semua `useFrame` membaca kondisi frame-0), lalu saat `play` (= fallback CSS dilepas) jam R3F di-reset → entrance mulai dari nol tepat di momen handoff; `CoreFallback` ikut disetel ulang ke frame-0 (gradien = profil render `uIntro=0`, cincin = proyeksi eksak torus + perspektif). QA screencast: fase beku **1,83 mean / 0,28 % piksel > 24** (sebelumnya 4,05–6,9 / 4–14 %) dan konstan, lalu naik bertahap tanpa lompatan begitu scene "bangun". Berikutnya **F6 polish/QA** (Lighthouse/CWV, a11y, lintas browser). Konten beranda tidak dipangkas; `/tentang` tak berubah.
>
> 🎬 **F7.8 selesai (kode, permintaan pemilik):** elemen 3D hero kini **tidak tampil selama menunggu** — panggung dibiarkan kosong (bukan bola CSS yang nongol duluan), lalu bola 3D **muncul dengan animasi** (fade + membesar ±0,9 dtk) begitu frame pertamanya siap; `play` menyala **tepat di momen itu** sehingga entrance-nya mulai dari nol (bola mulus → bergelombang, partikel mengumpul, cincin/satelit memuai). Fallback CSS turun pangkat jadi **jaring pengaman** — hanya untuk reduced-motion / WebGL tak tersedia / 3D tak siap dalam 4 dtk — dan selalu fade-in (tidak pernah "pop"). QA: opacity kanvas 0 → 0,59 → 0,84 → 0,96 → 1,000 + scale 0,94 → 1 (5+ keadaan antara, ±0,75 dtk); panggung kosong terbukti dari stage `children=0`, kanvas `opacity 0 / scale 0,94` sampai frame pertama, dan plato piksel stage 253,5–255 (diff ≤ 0,25); scene hidup setelah tampil (diff screenshot 7,28) dan reduced-motion hanya menampilkan fallback (tanpa kanvas). Gate tsc/eslint/unit(593)/build hijau.
>
> 🧩 **F8 selesai (kode, permintaan pemilik):** strip **"Teknologi yang kami gunakan"** dipindah dari bawah Pratinjau ke **antara Layanan Kami & Portofolio**, dan marquee-nya kini **dua baris** — baris atas bergerak ke **kiri** (30 dtk, urutan asli), baris bawah ke **kanan** (36 dtk, urutan dibalik, `animate-marquee-reverse`), dengan satu mask kiri/kanan; baris kedua `aria-hidden` agar screen reader tetap membaca daftar sekali, hover pause per baris. QA: urutan DOM `#layanan → #teknologi → #portofolio` (desktop & mobile), 40 kartu/baris, tx baris 1 −143,8 px/s vs baris 2 +119,8 px/s, tanpa overflow horizontal; tangkapan layar desktop & mobile diperiksa. Gate tsc/eslint/unit(593)/build hijau.
> 🧪 **F6 selesai (polish & QA, 2026-10-20):** **F6.1** cover produk **16:9** (tidak lagi terpotong) + `imageSizes` per grid + fallback `onError`; kontras nomor proses & tautan footer lolos AA; target sentuh footer **28 px**. **F6.2** tombol **Jeda/Mainkan** untuk marquee teknologi & band Pratinjau (WCAG 2.2.2), disembunyikan saat reduced-motion. **F6.3** intro beranda **sekali per sesi tab** (`sessionStorage`) — reload tidak lagi menunggu 2,13 dtk; entrance hero/navbar dimulai saat `introDone`, bukan delay yang bisa basi. **F6.4** GA4 ditunda ke `lazyOnload`; QA: tsc/eslint/unit(593)/build(161)/E2E(22) hijau, axe **0 violation** (desktop+mobile), Firefox desktop+mobile lolos, tanpa overflow; Lighthouse produksi A11y/BP **100**, SEO **100**, CLS **0**; LCP **19,1 → 16,1 dtk** & TBT **13,4 → 11,3 dtk** setelah F6 — masih didominasi hidrasi app (PSI API 429; WebKit belum terpasang karena timeout unduhan). Optimasi bundle/hidrasi menjadi kandidat berikutnya.
>
> 🛡️ **Audit Dashboard Admin — code-only (2026-10-21/24):** **[`docs/2026-10-21-audit-dashboard-admin.md`](docs/2026-10-21-audit-dashboard-admin.md)**. ADM-10/14/20/24/25 selesai kode; ADM-15/16/17 sebagian; ADM-21/22 diperbaiki di kode; ADM-23 perlu uji browser. P1 sisa: enforce CSP dan kuota backup. Verifikasi: unit 646/646, targeted 18/18, build 161/161, lint, TypeScript ✅. Homepage F0–F8 + F6 tak berubah. Tiada push.
>
> 📋 **Tugas Manual Pemilik (pelacak hidup):** **[`TUGAS-MANUAL.md`](TUGAS-MANUAL.md)** — M1 GSC sitemap ✅ · M2 Mayar produksi · M3 domain+Resend · M4 env opsional · M5 backfill agregat ✅ · M6 Firestore rules. Centang saat beres.
>
> 🎯 **TASK AKTIF (2026-10-27):** tidak ada pekerjaan kode tertunda dari SEO/statistik (sudah push: `6f5f7ea`, `4fa882e`). **Increment aman P1 + `EM-P2` sudah di-push (`fdaaae5`, `6b1a515`):** pengumpul laporan CSP (`/api/csp-report`) + angka batas backup eksplisit (`EXPORT_CAP`/`assessExportLimits`) + **webhook Resend fail-safe** (`/api/webhooks/resend`). **`EM-P3` pratinjau template email pembeli selesai kode (2026-10-26).** **`KP-P2` kupon lanjutan selesai kode (2026-10-26):** diskon bundel atas `eligibleSubtotal` (item yang memenuhi syarat saja) + validasi form. **`ADM-28` race slug produk/proyek selesai kode (2026-10-27):** create atomik `create()` → 409 `slug_taken`. **`ADM-18` broadcast email selesai kode (2026-10-27):** cursor batch anti-duplikat + tombol “lanjutkan batch”. **`ADM-26` matrix otorisasi route admin selesai kode (2026-10-27):** sweep statis 43 route (setiap handler wajib guard) + matrix role/re-auth (`test:admin-authz`). **`ADM-11` optimistic concurrency selesai kode (2026-10-27):** field `version` + `expectedVersion` (transaksi Firestore) untuk settings/content/produk/proyek → 409 `version_conflict`. **Sisa P1:** verifikasi staging/produksi + popup Google (CSP penuh enforced + nonce per request sudah selesai; lihat entri 2026-12-23). **Sisa owner:** M7 (aktifkan webhook Resend), uji browser S4/SEO, pratinjau email EM-P3, uji kupon bundel, uji broadcast batch, uji konflik ADM-11 (dua tab admin), tugas di [`TUGAS-MANUAL.md`](TUGAS-MANUAL.md). Homepage F0–F8 + F6 jangan diubah.
> 🧰 **LKTech Tools — MVP selesai (kode, 2026-11-01):** **[`docs/2026-11-01-lktech-tools-space.md`](docs/2026-11-01-lktech-tools-space.md)** §14–§15 — katalog login-gated `/tools` + workspace `/tools/[slug]` (Color Picker, Gambar ke WebP, Gambar ke PDF). Semua diproses **lokal di browser** (tanpa endpoint/unggahan/riwayat); `pdf-lib@1.17.1` di-load **lazily**. Gate hijau: tsc, eslint, unit **1082**, build. Guard halaman bersifat **UI** (`UserGuard`, sama seperti `/akun`) — didokumentasikan jujur. **F4 (model berbayar) di luar cakupan.** Disarankan uji manual di browser (drag & drop, WebP, PDF) sebelum rilis. **Perluasan 2026-11-02:** Formatter Teks & PDF ke Gambar selesai → registry **5 tool tersedia** (lihat blok “SESI INI” di bawah).
> 🗂️ **LKTech Tools — dashboard ruang ✅ SELESAI KODE (2026-11-15):** **[`docs/2026-11-15-upgrade-dashboard-ruang-tools.md`](docs/2026-11-15-upgrade-dashboard-ruang-tools.md)** — `/tools/ruang` + `/tools/[slug]` kini satu shell dashboard (sidebar kiri persisten: tool aktif, favorit, sering dibuka, semua tool; drawer mobile), data frekuensi lokal `lktech.tools.usage.v1` (hanya slug/jumlah/waktu), `ToolRail` dihapus. URL/auth/`noindex` tidak berubah. **Gate:** lint/tsc bersih, 102 test Tools, build 217/217, E2E publik 18/18, QA visual 360–1440 + drawer/hapus data lolos. **Belum commit/push** — menunggu review.
> 🧭 **LKTech Tools — upgrade landing ✅ SELESAI (kode, 2026-11-15):** **[`docs/2026-11-14-upgrade-landing-lktech-tools.md`](docs/2026-11-14-upgrade-landing-lktech-tools.md)** — Paket **A+B+C** (hero product-led, intent tiles, demo mini, bukti privasi, katalog/ruang/workspace terpadu, plus panduan publik `/tools/panduan/[slug]`). Gate: lint, tsc, 82 test Tools, build 217/217, E2E publik 18/18. **Sisa QA manual:** Lighthouse, keyboard/screen reader lintas browser, screenshot responsif, verifikasi analytics preview, smoke 5 tool.
> 🎨 **LKTech Tools — Color Studio ✅ SELESAI (kode + gate, 2026-11-22):** **[`docs/2026-11-22-planning-upgrade-lktech-tools.md`](docs/2026-11-22-planning-upgrade-lktech-tools.md)** — Color Picker (slug `/tools/color-picker` tetap) menjadi **Color Studio**: ambil warna + palet dari gambar lokal, pemeriksa kontras WCAG 2.x, variasi tint/shade, gradient CSS, ekspor CSS variables; seluruhnya lokal tanpa upload. Katalog, panduan publik, metadata, dan E2E diperbarui. **Gate:** tsc/eslint bersih, color 14/14, registry 18/18, halaman 16/16, E2E auth **16/16**. Suite E2E kini login sekali per suite via `storageState`. **Berikutnya:** fondasi antrean/ZIP + batch WebP.
> 🖼️ **LKTech Tools — Batch WebP + fondasi ZIP ✅ SELESAI (kode, 2026-11-22):** **Gambar ke WebP** kini memproses hingga **30 gambar lokal** secara berurutan (15 MB/berkas, total 100 MB), dengan preset, kualitas, batas dimensi, status/hasil per item, ulangi item gagal, hentikan antrean, reset, unduhan per item, dan **ZIP lokal**. ZIP memakai penulis ZIP32 *store* internal tanpa dependensi baru, CRC32 + nama UTF-8 + penolakan path/duplikat; batas ZIP 100 MB. Setiap hasil wajib lolos MIME `image/webp`, signature RIFF/WEBP, non-animasi, dan dimensi target. **Gate:** tsc/eslint bersih; build 89/89; batch 8/8; ZIP 4/4; registry 18/18; halaman 16/16; E2E auth **17/17**. **Sisa:** preflight dimensi input, crop contain/cover, latar solid, thumbnail, uji low-memory, lalu batch WebP→Gambar.
> 🖼️ **LKTech Tools — Batch WebP ke Gambar ✅ SELESAI (kode + gate, 2026-11-22):** **WebP ke Gambar** kini memproses hingga **20 WebP statis lokal** secara berurutan (15 MB/berkas, total 80 MB) ke PNG/JPG/GIF/BMP/AVIF. Ada format global, kualitas JPG/AVIF, status/hasil per item, ulangi item gagal, hentikan antrean, reset aman, unduhan per item, dan **ZIP lokal**. Input animasi/malformed ditolak; output wajib lolos MIME + magic signature target sebelum ditawarkan. Alpha JPG/BMP diberi matte putih; GIF statis berpallet 256 warna; AVIF lazy-load lokal. **Gate:** tsc/eslint bersih; registry 18/18; halaman 16/16; webp conversion 6/6; E2E auth **17/17**. **Sisa:** preflight dimensi/piksel sebelum decode, crop/resize/background lanjutan, thumbnail, uji codec lintas-browser dan low-memory, lalu batch PDF/teks.
> 🛡️ **LKTech Tools — Preflight header gambar ✅ SELESAI (kode, 2026-11-22):** sebelum browser mendekode piksel, Gambar→WebP, WebP→Gambar, Gambar→PDF, dan Color Studio kini membaca maksimal **256 KiB** header lokal untuk memeriksa signature, MIME, serta dimensi PNG/JPEG/GIF/BMP/WebP/AVIF. Header malformed/tidak cocok, sisi di atas **8.192 px**, atau lebih dari **8 megapiksel** ditolak sebelum `createImageBitmap`/`<img>` mengalokasikan piksel. Ini mengurangi risiko dekompresi-bomb tanpa mengunggah berkas. **Gate:** regression test parser header + batas input; tsc/eslint dan test image terkait. **Sisa:** crop/resize/background, thumbnail, QA codec lintas-browser dan low-memory, lalu batch PDF/teks.
> ✂️ **LKTech Tools — Rasio output, crop, latar & thumbnail ✅ SELESAI (kode, 2026-12-12):** **Gambar→WebP** dan **WebP→Gambar** kini punya rasio output (Asli, 1:1, 4:3, 3:4, 16:9, 9:16), mode fit **contain/cover**, dan latar **Transparan** atau warna solid (hex tervalidasi). Kotak rasio dipilih dari area terbesar yang muat di dimensi sumber (tanpa upscale); contain mengisi ruang kosong, cover memotong tepi. Latar Transparan mempertahankan alpha WebP/PNG/GIF/AVIF; JPG/BMP selalu diratakan dan warna solid menggantikan putih. Mengubah pengaturan output otomatis mencabut hasil lama. Antrean kedua tool menampilkan **thumbnail lokal** dengan fallback ikon, dan object URL dicabut saat item dihapus/reset/unmount. **Gate:** tsc/eslint bersih; image 17/17, webp-conversion 7/7, header 4/4, registry 18/18, halaman 16/16; **E2E auth 19/19** dengan verifikasi piksel contain/latar, crop cover, dan thumbnail antrean. `NoFallbackError` ditriase sebagai log internal Next.js (bukan error aplikasi). **Sisa:** pengaturan lebar/tinggi per sumbu, QA codec lintas-browser + low-memory, lalu batch PDF/teks.
> 📄 **LKTech Tools — PDF Composer ✅ SELESAI KODE (2026-12-12):** **Gambar ke PDF** kini mendukung **rotasi 90° per gambar**, ukuran halaman **A4/Letter/Legal/ukuran gambar**, orientasi **potret/lanskap/otomatis**, tepi halaman, **warna latar halaman** (hex tervalidasi), mode **contain/cover** (cover memotong tepi area konten), metadata opsional **judul/penulis**, **nomor halaman** untuk halaman berukuran tetap, serta ringkasan jumlah halaman + total input. Pipeline merasterisasi rotasi/crop secara lokal, meratakan JPEG ke warna latar, dan memverifikasi signature **`%PDF-`** sebelum hasil ditawarkan. **Gate:** tsc/eslint bersih; image **22/22**, registry 18/18, halaman 16/16, pdf 8/8; **E2E auth 20/20** — test PDF memuat hasil, memeriksa halaman Legal lanskap 1008×612, metadata, dimensi gambar tertanam 320×640 (rotasi 90°), lalu 320×188 (cover). **Sisa saat itu:** drag reorder, multi-select, beberapa gambar per halaman, cover page, estimasi ukuran keluaran, QA lintas browser.
> 🧩 **LKTech Tools — PDF Composer fase 2: susun ulang & kelola batch ✅ SELESAI KODE (2026-12-12):** **Gambar ke PDF** kini mendukung **drag-and-drop reorder** (dengan fallback tombol naik/turun), **pilih semua/multi-select** untuk putar 90° atau hapus sekaligus, dan **halaman sampul** opsional berisi judul/penulis. Sampul mengikuti ukuran/orientasi tetap yang dipilih, memakai A4 potret untuk mode ukuran gambar/orientasi otomatis, tidak diberi nomor, tetapi dihitung dalam total halaman; nomor halaman konten menyesuaikan offset sampul. Kartu antrean dirapikan menjadi dua baris di layar kecil agar metadata tetap terlihat. Panduan publik, registry, dan roadmap diperbarui. **Gate:** tsc/eslint bersih; image **23/23**, registry 18/18, halaman 16/16, pdf 8/8; **E2E auth 21/21** — PDF 2/2 mencakup urutan visual vs urutan gambar di PDF akhir, multi-select putar/hapus, dan sampul 2 halaman. **Sisa PDF Composer:** beberapa gambar per halaman dan estimasi ukuran keluaran; lalu PDF Render Studio.
> 🧱 **LKTech Tools — PDF Composer fase 3: 1/2/4 gambar per halaman + estimasi ukuran ✅ SELESAI KODE (2026-12-12):** **Gambar ke PDF** kini bisa menaruh **1/2/4 gambar berurutan per halaman** dengan grid yang mengikuti orientasi (2 gambar vertikal di potret, horizontal di lanskap; 4 gambar 2×2) plus jarak antar sel 12 pt. Setiap sel memakai rotasi/contain/cover sendiri; halaman mengikuti gambar pertama di kelompoknya, dan saat orientasi `auto` gambar pertama di-decode agar orientasi/EXIF benar. Mode ukuran-gambar menonaktifkan dan mereset opsi multi-gambar. Ringkasan kini menampilkan **jumlah halaman pasti** (termasuk sampul) dan **rentang perkiraan kasar** ukuran keluaran dari ukuran berkas input, dengan catatan jelas bahwa ukuran pasti muncul setelah generate. Nomor halaman dihitung per halaman (bukan per gambar) dan tetap menghormati offset sampul. **Gate:** tsc/eslint bersih; image **27/27**, registry 18/18, halaman 16/16, pdf 8/8; **E2E auth 22/22** — PDF 3/3 mencakup 3 gambar → 2 halaman dengan 2 gambar/halaman, 1 halaman saat 4/halaman, urutan gambar tertanam, dan penonaktifan multi-gambar pada mode fit. **Berikutnya:** PDF Render Studio (pemilihan halaman, pratinjau, resolusi, ZIP).
> 🖼️ **LKTech Tools — PDF Render Studio ✅ SELESAI KODE (2026-12-17):** **PDF ke Gambar** kini menjadi workspace render lokal: pratinjau halaman, klik pilih satuan, semua/bersihkan, ganjil/genap, atau rentang; PNG/JPG dan preset resolusi web/standar/cetak; render **berurutan** dengan pembatas 30 halaman; status/ukuran/dimensi per hasil, hentikan aman, ulangi halaman gagal, unduhan individual, dan ZIP lokal. Setiap hasil wajib lolos MIME + magic signature + dimensi header sebelum unduhan/ZIP. Object URL, `PDFPageProxy`, dan kanvas dibersihkan per pekerjaan agar halaman lain tidak hidup bersamaan di memori. **Berikutnya:** Text & Data Formatter, lalu QA lintas browser dan perangkat low-memory.
> 🔤 **LKTech Tools — Text & Data Formatter P0 (JSON & Teks) ✅ SELESAI KODE (2026-12-17):** **Formatter Teks** kini melengkapi modul Teks: pilihan akhir baris **LF/CRLF**, **hapus baris duplikat** (mempertahankan kemunculan pertama), **ringkasan perubahan** jumlah karakter/baris, serta tombol **Pakai hasil sebagai masukan** dengan konfirmasi bila draf berbeda. Mode JSON tetap memakai indentasi 2/4/tab dan urutkan kunci; error JSON kini berupa lokasi baris/kolom yang aman tanpa menggemukan isi masukan. Panduan publik, registry, dan roadmap diperbarui. **Berikutnya:** mode CSV & URL list (P1), Base64 (P2), lalu QA lintas browser.
> 📑 **LKTech Tools — Text & Data Formatter P1 (CSV & daftar URL) ✅ SELESAI KODE (2026-12-17):** **Formatter Teks** menambah mode **Rapikan CSV** dengan deteksi delimiter otomatis (koma/titik koma/tab), validasi kutip dan baris baru dalam sel, pesan lokasi error, serialisasi ulang kanonik + LF/CRLF, pratinjau tabel terbatas 20×10, dan ekspor `hasil.csv` (`text/csv`). Mode **Rapikan daftar URL** melakukan trim, validasi sintaks http/https per baris, deduplikasi berurutan, normalisasi host/protokol opsional, dan ekspor `.txt` tanpa fetch. Unit test teks **21/21**; panduan, registry, dan roadmap diperbarui. **Berikutnya:** Base64 (P2), lalu commit/gate.
> 🔐 **LKTech Tools — Text & Data Formatter P2 (Base64) ✅ SELESAI KODE (2026-12-17):** **Formatter Teks** menambah mode **Encode Base64** dan **Decode Base64** untuk teks UTF-8 standar: decode ketat memvalidasi alfabet, padding/bit kanonik, dan byte UTF-8, mengabaikan spasi/baris baru, serta menampilkan meta byte masukan/keluaran. Batas 1.500.000 byte ditampilkan dan input kosong ditolak jelas; Base64 dinyatakan bukan enkripsi. Unit test teks **24/24**; E2E auth **26/26**; panduan, registry, dan roadmap diperbarui. **Berikutnya:** QA lintas browser dan perangkat low-memory.
> ⬆️ **LKTech Tools — Upgrade `firebase-tools@16.0.1` + Java 25 ✅ SELESAI (2026-12-19):** JDK **25.0.5.1** (Microsoft Build of OpenJDK) dipasang user-local dan disetel sebagai `JAVA_HOME` user. `firebase-tools` dinaikkan `^15.40.0` → `^16.0.1`; advisory `tar` high hilang, sisa **7 moderate dev-only** via rantai `glob`/`minimatch` `firebase-tools` (tidak ada high/critical; `npm audit --omit=dev` tetap **0**). Ditambahkan `scripts/run-firebase-emulators.mjs` (prioritaskan `$JAVA_HOME/bin` untuk `npm run test:e2e:auth`) dan dukungan opsional `E2E_CHANNEL` di `playwright.auth.config.ts`. **Gate:** emulator Auth+Firestore + seed lulus dengan `firebase-tools@16.0.1`/Java 25; E2E auth **26/26** lulus; unit **1228/1228**; tsc/ESLint/build lulus. **Sisa:** QA Firefox/Safari/iOS/Android nyata, screen reader/zoom 200%, enforce CSP penuh, dan pantau rilis `firebase-tools` untuk advisory dev-only `glob`/`minimatch`.
> 🛡️ **LKTech Tools — Hardening Fase 6 ✅ SELESAI KODE + QA PARSIAL (2026-12-18):** [`docs/2026-12-18-audit-hardening-lktech-tools.md`](docs/2026-12-18-audit-hardening-lktech-tools.md). `npm audit --omit=dev` kini **0 kerentanan** (sebelumnya 19, 3 critical) setelah `next@16.5.3`, `zod@4.6.7`, `@sentry/nextjs@11.28.0`, `firebase-admin@14.7.0`, override `@grpc/grpc-js@^1.14.7`; `firebase` tetap `^12.19.0` (13 butuh Node ≥24.12). Sisa **14 advisory dev-only** (`tar` high + 13 moderate) melalui `firebase-tools@15.40.0`; `firebase-tools@16.0.1` dicoba tetapi menuntut Java 25 (lokal Java 21), jadi dikembalikan ke `15.40.0`. Review privasi: tanpa `fetch`/XHR/sendBeacon/FormData di tools; storage hanya slug/statistik; CSP tetap report-only dengan `worker-src 'self' blob:` + `'wasm-unsafe-eval'` untuk WASM pdf.js/AVIF (tanpa `'unsafe-eval'`, ada regression test). **Gate:** tsc, ESLint penuh, unit **1228/1228**, targeted **73/73**, build lulus; E2E Auth Emulator **26/26** lulus di Chrome, Edge (`msedge`), dan Chrome constrained-heap 512 MB. **Sisa:** QA Firefox/Safari/iOS/Android nyata, screen reader/zoom 200%, enforce CSP penuh, upgrade `firebase-tools` saat Java 25 tersedia.
> ♿ **LKTech Tools — Hardening Fase 6: A11y, keyboard/ARIA, reduced motion, reflow 320/640 CSS px ✅ SELESAI (kode + QA, 2026-12-20):** [`docs/2026-12-18-audit-hardening-lktech-tools.md`](docs/2026-12-18-audit-hardening-lktech-tools.md). `ToolsShell` menghapus skip link duplikat dan memakai `main#konten`; halaman publik `/tools` + panduan memakai `tabIndex={-1}`. Tab demo memakai roving tabindex + Arrow/Home/End + panel ARIA `hidden`; rentang PDF Render Studio dipecah dari `<label>` bersarang; focus ring solid `ring-primary`, kontras placeholder/teks/badge dinaikkan; backdrop drawer `aria-hidden`; loading `UserGuard` `role="status"` + `aria-live="polite"`; delay animasi/transisi reduced-motion dinolkan. Regresi: `e2e/helpers/a11y.ts` + `e2e/tools-accessibility.spec.ts` (skip link, tab keyboard/ARIA, reduced motion, reflow 320/640 pada rute publik) dan 2 test workspace 320px + label PDF di `e2e/auth/tools-dashboard.spec.ts`; `scripts/tools-pages.test.ts` menambah assertion statis. **Gate:** unit **1229/1229**, `test:tools-pages` **17/17**, E2E publik Chrome **35/35** (a11y publik 4/4 di Chrome & Edge), E2E auth Chrome **28/28**, tsc/ESLint lulus. **Sisa:** Firefox/Safari/iOS/Android nyata, screen reader nyata/zoom 200% manual, enforce CSP penuh, advisory dev-only `firebase-tools`.
>
> **LKTech Tools — CSP penuh enforced + zod jitless ✅ SELESAI (kode + QA, 2026-12-20):** [`docs/2026-12-18-audit-hardening-lktech-tools.md`](docs/2026-12-18-audit-hardening-lktech-tools.md). `next.config.ts` kini mengirim `Content-Security-Policy` penuh enforced di produksi (header report-only dihapus) dengan `frame-src https://www.google.com` untuk peta `/kontak`, `'wasm-unsafe-eval'` untuk WASM pdf.js/AVIF tanpa `'unsafe-eval'`, `worker-src 'self' blob:`, dan `report-uri /api/csp-report`. Origin loopback Firebase Emulator (`http://127.0.0.1:9099`, `http://127.0.0.1:8080`, `ws://127.0.0.1:8080`) hanya disisipkan saat build memakai `NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR=1`; build produksi normal tidak membawa origin loopback. `src/lib/lead-schema.ts` memanggil `z.config({ jitless: true })` sebelum schema agar prefetch chunk Kontak tidak memicu probe `Function("")`. Nonce/hash inline belum dipakai karena inline Flight script Next, JSON-LD, dan inline style React menuntut dynamic rendering untuk semua rute statis/ISR; `'unsafe-inline'` script/style adalah kompromi terdokumentasi. Regresi: `scripts/csp-report.test.ts`, `e2e/security-headers.spec.ts` (header build normal + nol `securitypolicyviolation` di 6 rute publik), dan 1 test CSP emulator di `e2e/auth/tools-dashboard.spec.ts`. **Gate:** `test:csp` **6/6**, unit **1229/1229**, E2E publik Chrome **36/36**, E2E auth Chrome **29/29**, tsc/ESLint/build lulus. **Verifikasi produksi 2026-12-21:** CSP enforced live di `https://lktech.vercel.app`, 11 rute publik/auth tanpa `securitypolicyviolation`/request gagal, peta `/kontak` + popup login Google + WASM/blob worker/module worker pdf.js/AVIF lolos; eksekusi tool terautentikasi tetap perlu smoke manual pemilik setelah login. **Sisa:** nonce/hash CSP inline (opsional, butuh dynamic rendering), QA Firefox/Safari/iOS/Android nyata, screen reader nyata/zoom 200% manual, advisory dev-only `firebase-tools`.
> 🔐 **LKTech Tools — CSP nonce per request + cache dashboard Upstash Redis ✅ SELESAI (kode + gate lokal, 2026-12-23):** [`docs/2026-12-23-csp-nonce-dan-cache-dashboard.md`](docs/2026-12-23-csp-nonce-dan-cache-dashboard.md). `src/lib/csp.ts` + `src/proxy.ts` membuat nonce 128-bit unik per request halaman (matcher mengecualikan `/api`, `/_next/*`, dan aset berekstensi), mengirim `x-nonce` + CSP di header request (dibaca Next untuk auto-nonce script framework) dan response; `script-src` kini `'self' 'nonce-…' 'strict-dynamic' 'wasm-unsafe-eval'` tanpa `'unsafe-inline'`/`'unsafe-eval'`, `style-src` tetap `'unsafe-inline'` (atribut style React/framer-motion), header CSP statis `next.config.ts` dihapus. Nonce diteruskan ke `StructuredData`, GA `<Script>`, `JsonLdScript` (async, baca nonce sendiri), dan JSON-LD langsung di halaman blog/promo/portofolio; semua rute dirender dinamis (data publik tetap `unstable_cache`). Cache dashboard (`sales-analytics`, `orders:summary`, `orders:attention`, `coupons:stats`, `admin-users:summary`) dipindah ke `src/lib/server-cache.ts`: Upstash Redis REST via `fetch` `/pipeline` tanpa dependensi baru, validasi host `*.upstash.io` HTTPS tanpa userinfo, timeout 1,5 dtk + circuit breaker 30 dtk + fallback memori, dedupe `inflight` + generation guard, namespace `lktech:cache:v1:*` dengan index set (clear tanpa `FLUSHDB`), invalidasi async di-`await` (order/coupon/backup), `GET/POST /api/admin/settings/cache` status + clear + audit, UI Settings > Lanjutan menampilkan mode cache. Regresi baru: `scripts/server-cache.test.ts` **7/7**, `test:csp` **7/7**, `test:cache-wiring` **4/4**, `test:admin-p1` **9/9**, `test:admin-dynamic` **2/2**, unit **1237/1237**, tsc/lint lulus, build lulus (220 halaman, semua rute app dinamis), E2E publik Chrome **37/37** (termasuk CSP nonce 3/3), E2E auth emulator Chrome **29/29** (termasuk CSP emulator ber-nonce + nol violation). **Sisa:** verifikasi runtime produksi nonce/Upstash setelah deploy, smoke manual tombol Bersihkan cache, pantau TTFB/LCP akibat dynamic rendering, QA Firefox/Safari/iOS/Android nyata, screen reader/zoom 200%, advisory dev-only `firebase-tools`.
> 🔬 **Verifikasi Produksi & Audit Performa Beranda ✅ SELESAI (audit, 2027-01-02):** [`docs/2027-01-02-verifikasi-produksi-audit-performa.md`](docs/2027-01-02-verifikasi-produksi-audit-performa.md). Deploy Vercel `cea1565` sukses; produksi `/` memuat fallback skeleton, `/tentang` tanpa skeleton landing + loading root tetap ada; E2E terarah produksi **5/5** (skeleton 2/2 + header/CSP/nonce/nol violation 3/3). **Baseline Lighthouse:** mobile performa **37** (LCP 11,1 dtk · TBT 3.410 ms · CLS 0 · TTFB 30 ms), desktop **55** (LCP 2,4 dtk · TBT 630 ms · CLS 0,022); A11y/BP/SEO **100** keduanya. Bottleneck utama: delay render elemen hero (intro gate + entrance framer-motion + animasi ketik), chunk framer-motion 105 KiB transfer/bootup 2,6 dtk mobile, Firebase Auth SDK + iframe/gapi ikut termuat lewat `AuthProvider` root, GA4 `gtag` 164 KiB/729 ms, dan gambar Cloudinary `w_900` (±341 KiB savings). **Rekomendasi P0:** buat teks hero LCP ter-paint tanpa menunggu intro/opacity gate + kurangi framer-motion di bundel kritis; **P1:** tunda Firebase Auth & GA4 ke idle/interaksi; **P2:** responsive image `srcset/sizes` + lazy. Belum ada perubahan kode optimasi.
> 💀 **Skeleton Loading Beranda (Animated Skeleton `/`) ✅ SELESAI (kode + gate lokal, 2027-01-02):** [`docs/2027-01-02-skeleton-loading-beranda.md`](docs/2027-01-02-skeleton-loading-beranda.md). Homepage dipindah ke route group `src/app/(landing)/` dengan `loading.tsx` khusus `/` (URL, metadata, `revalidate = 300`, `IntroGate`/`IntroLoader` tetap); rute publik lain tetap memakai loading root brand. `LandingSkeleton` (Server Component CSS murni, 14 blok section) memakai `.lk-skeleton`/`.lk-skeleton-dark` + `lk-skeleton-shimmer` 1.8 dtk, `role="status"` + `aria-live="polite"` + `aria-busy="true"`, dan berhenti statis saat `prefers-reduced-motion`. QA Chrome 320–1920 tanpa overflow (0) + reduced motion; navigasi client-side `/tentang`→`/` dan streaming awal menampilkan skeleton lalu konten. Test baru `scripts/landing-skeleton.test.ts` (+3) dan `e2e/landing-skeleton.spec.ts` (+2). **Gate:** lint ✅ · tsc ✅ · unit **1270/1270** ✅ · build 220 halaman ✅ · E2E publik Chrome penuh **79/79** ✅.
> ✨ **Polish Layar Loading Root (Brand Loading Screen) ✅ SELESAI (kode + gate lokal, 2027-01-01):** [`docs/2027-01-01-polish-loading-screen.md`](docs/2027-01-01-polish-loading-screen.md). Loading boundary publik (`src/app/loading.tsx`) diganti dari spinner polos + blok 60vh menjadi overlay penuh `fixed inset-0 z-[200] bg-surface` bernuansa brand: mark LKTech SVG inline, glow/grid halus, wordmark Space Grotesk, progress bar indeterminate gradien brand (`lk-loader-progress`, 1.4 dtk, delay -450ms) yang berhenti di posisi terlihat saat `prefers-reduced-motion`, serta status aksesibel `role="status"` + `aria-live="polite"` “Memuat halaman…”. Tanpa JS/dependensi baru (tetap Server Component). QA Chrome 320×700/390×844/768×1024/1440×900 tanpa overflow + reduced motion. Test baru `scripts/loading-screen.test.ts` (+2). **Gate:** lint ✅ · tsc ✅ · unit **1267/1267** ✅ · build 220 halaman ✅ · E2E publik Chrome penuh **77/77** ✅.
> 📱 **Perbaikan Responsif & Profesional Bottom Nav Mobile ✅ SELESAI (kode + gate lokal, 2027-01-01):** [`docs/2027-01-01-perbaikan-responsif-bottom-nav.md`](docs/2027-01-01-perbaikan-responsif-bottom-nav.md). Bottom nav dirombak menjadi grid 5 kolom sama lebar dengan slot ikon 44px seragam: kelima label sejajar satu baseline (sebaran 0px), label "Aksi Cepat" tidak lagi menumpuk tombol tengah, dock terpusat maks 448px (320–639px tanpa ellipsis/overflow), padding kompak di viewport pendek, umpan balik tekan `active:scale-95` + `touch-manipulation`. Sheet Aksi Cepat dibatasi `max-h-[min(88dvh,44rem)]` dengan konten terpusat `max-w-md`. Test E2E bottom nav **12** (+1 test responsif 320–639px).
> ✨ **Polish Navbar Publik & Bottom Nav Mobile ✅ SELESAI (kode + gate lokal, 2026-12-31):** [`docs/2026-12-31-polish-navbar-dan-bottom-nav.md`](docs/2026-12-31-polish-navbar-dan-bottom-nav.md). Navbar desktop: link pill, dropdown `w-[21rem]` scrollable `max-h-[min(65dvh,27rem)]`, logo hit target ≥44px, tombol ikon konsisten, badge keranjang ring putih, entrance langsung tampil di halaman non-intro. Drawer mobile dipindah keluar `<header>` menjadi panel melayang `rounded-3xl` dengan backdrop sibling (header tetap ±69px, backdrop selalu terklik di layar pendek); fokus awal ke panel, logo/aksi top bar + `main`/footer/bottom nav/skip link `inert` lewat `inertOtherBodyChildren`, scroll lock mengompensasi scrollbar body+header, isi drawer dipoles. Bottom nav: bar premium (`rounded-[1.9rem]`, ring/shadow, label 11px, ikon active pill+ring), tombol Aksi Cepat gradient + ring + animasi Zap, bottom sheet `aria-describedby`, kartu sejajar per baris + badge keranjang + divider WA, drag-down-to-close GSAP (threshold `min(120px, 22%)`, revert di bawah ambang, reduced motion durasi 0), latar `inert`; offset body `6rem` & CTA Tools `5.5rem`. Top bar mobile menampilkan kembali tombol akun saat bottom nav dimatikan. **Test:** E2E nav **23**, bottom nav **11** (ditambah 7 test regresi). **Gate:** ✅ lint, tsc, unit **1265/1265**, build, E2E Chrome **76/76** (target 37/37), QA visual Chrome 320–1920px; lihat dokumen.
> 🪄 **Upgrade CTA Kontak Responsif & Navigasi Bawah Mobile (GSAP) ✅ SELESAI (kode + gate lokal, 2026-12-30):** [`docs/2026-12-30-upgrade-cta-dan-nav-bottom.md`](docs/2026-12-30-upgrade-cta-dan-nav-bottom.md). CTA `CtaContact` mobile <640px kini full-bleed 100% tanpa badge "Siap Memulai?", tombol stacked full-width, heading 26px; `sm+` tetap kartu rounded — berlaku di semua halaman pemakai. Navigasi bawah mobile khusus <640px (Beranda · Layanan | Aksi Cepat | Produk · Saya), default tampil bersama top bar, bisa dimatikan lewat switch drawer (`localStorage`); Aksi Cepat membuka bottom sheet berisi 6 tautan cepat + WhatsApp; Saya → `/akun`/`/admin`/`/masuk`; top bar + bottom nav sembunyi saat scroll ke bawah dan muncul saat scroll ke atas (GSAP); reduced motion & a11y (Esc, backdrop, focus trap, inert, scroll lock) dijaga; CTA lengket `/tools` terangkat di atas bottom nav. Dependensi baru `gsap`. **Gate:** lint/tsc lulus, unit **1265/1265** (termasuk `test:mobile-nav` 6/6), build lulus, E2E CTA+bottom nav **11/11**, E2E publik Chrome **69/69**. **Sisa:** QA manual lintas perangkat/browser, screen reader/zoom 200%.
> 🧭 **Upgrade Navbar — Responsif, Drawer Mobile & Aksesibilitas ✅ SELESAI (kode + gate lokal, 2026-12-30):** [`docs/2026-12-30-upgrade-navbar-responsif.md`](docs/2026-12-30-upgrade-navbar-responsif.md). Nav penuh kini `xl` (≥1280px), logo `shrink-0`, CTA "Konsultasi" tampil mulai 640px, drawer mobile scrollable + backdrop + scroll lock + focus trap, panel/akordeon tertutup `inert`/`aria-hidden`, active state + `aria-current` diperbaiki (FAQ tidak lagi menandai Harga di `/` atau `/kontak`), reduced motion dihormati, dropdown desktop dengan Esc/`aria-controls`. Tanpa dependensi baru; homepage F0–F9 tidak berubah selain navbar. **Gate:** lint/tsc lulus, unit **1259/1259** (termasuk `test:nav-menu` 13/13), build lulus, E2E navbar Chrome **19/19**, E2E publik Chrome **58/58**. **Sisa:** QA manual lintas perangkat/browser, screen reader/zoom 200%.
> 🔍 **SEO Lokal — "Jasa Pembuatan Website Tasikmalaya" ✅ SELESAI (kode + gate lokal, 2026-12-30):** [`docs/2026-12-30-upgrade-seo-jasa-pembuatan-website-tasikmalaya.md`](docs/2026-12-30-upgrade-seo-jasa-pembuatan-website-tasikmalaya.md). Upgrade halaman existing `/layanan/pembuatan-website/tasikmalaya` (URL tetap): konten lokal khusus ±1.000+ kata + 10 FAQ, title/H1 exact `Jasa Pembuatan Website Tasikmalaya`, meta description unik, `Service` lokal (`@id`, provider `#organization`, `areaServed` Kota Tasikmalaya, `hasOfferCatalog`) + `FAQPage` sinkron, perbaikan alamat `ProfessionalService` (`Padakembang` / `Jawa Barat`), sitemap prioritas 0.8 + tanggal konten, internal link exact dari `/layanan/pembuatan-website`, `/tentang`, `/kontak`, dan penerusan GA4 event bersih tanpa PII (allowlist, guard). Halaman kota lain & homepage tidak berubah. **Tugas owner baru: M8 (Google Business Profile) + M9 (NAP/citations/backlink) di [`TUGAS-MANUAL.md`](TUGAS-MANUAL.md).** Gate: lint/tsc lulus, unit **1252/1252**, build lulus (220 halaman), E2E publik Chrome **44/44**.
>
> 🎨 **Upgrade UI Login User (`/masuk`) & Admin (`/admin/login`) ✅ SELESAI (kode + gate lokal, 2026-12-23):** [`docs/2026-12-23-upgrade-ui-login-user-admin.md`](docs/2026-12-23-upgrade-ui-login-user-admin.md). Shell split-screen bersama `AuthShell` + panel media `AuthMediaPanel` (video lokal 8,5 MB hanya dimuat desktop ≥1024px, motion normal, non-hemat-data, tertunda 350 ms, tombol jeda/putar; poster WebP ±51 KB sebagai fallback di mobile/reduced-motion/hemat data/gagal; klaim fiktif ISO/SLA/250+ klien diganti fakta repo). `/masuk` tetap Google-only + info Google + checkbox `Pertahankan sesi masuk` (persistensi Firebase local/session nyata lewat `setAuthPersistence`) + tautan admin; `/admin/login` email/password + eye toggle + reset via `sendPasswordResetEmail` (pesan generik anti-enumerasi) + checkbox + Google + catatan `ADMIN_EMAILS`; alur Google popup/gate admin/RBAC/cookie tidak berubah. Aset dipindah ke `public/login/*`; referensi ke `docs/assets/`; `login-steps-carousel.tsx` dihapus. Regresi E2E baru `e2e/login.spec.ts` (5 test desktop/mobile 390/reduced-motion/320px) + `/admin/login` di sweep CSP. **Gate:** unit **1237/1237**, tsc/lint lulus, build lulus (220 halaman), E2E publik Chrome **42/42**, E2E auth emulator Chrome **29/29** (dijalankan dengan build emulator terpisah + `E2E_AUTH_BASE_URL` karena `webServer` auth timeout 600 dtk). **Sisa:** QA visual Firefox/Safari/iOS/Android nyata, screen reader/zoom 200%, advisory dev-only `firebase-tools`; video bisa dikompres ulang (<2 MB) tanpa ubah kode bila perlu.
> ✅ **SEO & Konten Mesin — FASE S7 (QA & rilis) SELESAI (2026-10-12):** gate penuh hijau (32 suite / **561 test** · build **125 halaman**); audit QA (canonical/robots/sitemap/JSON-LD/noindex/internal linking) bersih; temuan QA **near-duplicate halaman kota diperbaiki** (`serviceCityIntro` + `SERVICE_ANGLES` — paragraf pembuka unik per layanan×kota). Rilis commit+push. Lihat §13.
> ✅ **SEO & Konten Mesin — FASE S6 SELESAI (2026-10-12):** GA4 opsional + panel **Search Console** (`/admin/seo`), fail-safe. Test `test:search-console` (9). Lihat §11.
> ✅ **SEO & Konten Mesin — FASE S5 SELESAI (2026-10-12):** programmatic SEO `/layanan/[slug]/[kota]` — 40 halaman konten unik (anti-doorway). Test `test:locations`. Lihat §10.
> ✅ **SEO & Konten Mesin — FASE S4 SELESAI (2026-10-12):** hub `/blog/kategori` & `/blog/tag`; internal linking dua arah. Lihat §9.
> ✅ **SEO & Konten Mesin — FASE S3 SELESAI (2026-10-12):** `LocalBusiness` lengkap; `SearchAction`; Product review/priceValidUntil/sku; BlogPosting author Person. Lihat §8.
> ✅ **SEO & Konten Mesin — FASE S2 SELESAI (2026-10-12):** `structured-data-pure.ts` + `JsonLdScript`; FAQPage; BreadcrumbList; ItemList. Lihat §7.
> ✅ **SEO & Konten Mesin — FASE S1 SELESAI (2026-10-12):** canonical/noindex/ISR/sitemap/RSS. Lihat §6.
> **Sistem Pengaturan Super Proper & Terintegrasi ✅ SELESAI (S0–S9) + Polish P0–P3 ✅** — lihat [`docs/2026-10-11-perencanaan-pengaturan.md`](docs/2026-10-11-perencanaan-pengaturan.md).
> **Perbaikan & Upgrade Sistem Kupon (K0–K6) ✅ SELESAI (2026-10-11)** — audit 14 gap + remediasi. Lihat [`docs/2026-10-11-task-perbaikan-kupon.md`](docs/2026-10-11-task-perbaikan-kupon.md).
> **Upgrade Dashboard "Kelola Pesanan" (`/admin/orders`) ✅ SELESAI (fase O0–O8, 2026-10-11)** — lihat [`docs/2026-10-11-task-upgrade-dashboard-pesanan.md`](docs/2026-10-11-task-upgrade-dashboard-pesanan.md) §8 (hasil) & [`docs/2026-10-11-rekomendasi-upgrade-dashboard-pesanan.md`](docs/2026-10-11-rekomendasi-upgrade-dashboard-pesanan.md).
> 🩹 **Perbaikan menu pesanan ✅ SELESAI (G1–G23, 2026-10-11):** audit menemukan bug kritis (filter "butuh perhatian" tak berfungsi; hapus tunggal hilang) + 21 gap lain → semuanya diperbaiki. Lihat [`docs/2026-10-11-perbaikan-menu-pesanan.md`](docs/2026-10-11-perbaikan-menu-pesanan.md).
> 📧 **Perbaikan Newsletter & Broadcast ✅ SELESAI (P0, 2026-10-11):** tautan unsubscribe (newsletter & cart) rusak total karena mismatch HMAC → diperbaiki. Lihat [`docs/2026-10-11-perbaikan-newsletter-broadcast.md`](docs/2026-10-11-perbaikan-newsletter-broadcast.md).
> 📧 **Newsletter & Broadcast P1–P3 ✅ SELESAI (2026-10-11):** UI daftar pelanggan + ekspor, pratinjau/kirim-uji/estimasi penerima, riwayat broadcast, segmen akurat dari orders, header List-Unsubscribe. Lihat [`docs/2026-10-11-perbaikan-newsletter-broadcast-p1.md`](docs/2026-10-11-perbaikan-newsletter-broadcast-p1.md).
> 📄 **Audit sistem pesanan (pradasar):** **[`docs/2026-10-11-audit-sistem-pesanan.md`](docs/2026-10-11-audit-sistem-pesanan.md)** — ✅ Batch 1–4 selesai.
> ✅ **Upgrade Beranda (H0–H8):** `docs/2026-10-06-task-upgrade-beranda.md` + `docs/2026-10-06-upgrade-beranda.md`. **SELESAI.**

---

## 🔬 SESI INI — Verifikasi Produksi & Audit Performa Beranda — SELESAI (audit, 2027-01-02)

**Status: ✅ audit selesai (verifikasi produksi lulus; rekomendasi optimasi belum dikerjakan).** Dokumen:
[`docs/2027-01-02-verifikasi-produksi-audit-performa.md`](docs/2027-01-02-verifikasi-produksi-audit-performa.md).

- **Deploy produksi:** `cea1565` — Vercel status `success`; `/` HTTP 200 + CSP nonce unik; HTML awal memuat `data-landing-skeleton`; `/tentang` tanpa skeleton landing dan tetap memuat loading root brand.
- **E2E terarah produksi:** **5/5** (`landing-skeleton` 2/2 + `security-headers`/CSP 3/3, termasuk nol `securitypolicyviolation` di 7 rute publik).
- **Lighthouse baseline (Chrome 159):**
  - Mobile: Performance **37** · LCP **11,1 dtk** · TBT **3.410 ms** · CLS **0** · TTI 11,3 dtk · TTFB 30 ms · 2.094 KiB · unused JS 184 KiB.
  - Desktop: Performance **55** · LCP **2,4 dtk** · TBT **630 ms** · CLS **0,022** · TTI 2,4 dtk · TTFB 30 ms · 1.994 KiB · unused JS 116 KiB.
  - A11y/BP/SEO **100** di mobile & desktop.
- **Temuan utama:** elemen hero (paragraf mobile / H1 desktop) tertunda oleh intro gate + entrance framer-motion + animasi ketik; chunk framer-motion `7081` 105 KiB transfer/bootup 2.645 ms mobile; `AuthProvider` root menarik Firebase Auth SDK + `auth/iframe.js` 94 KiB + gapi ke beranda publik; GA4 `gtag` 164 KiB/729 ms + 2 long task; gambar Cloudinary `w_900` ±341 KiB savings (mobile).
- **Rekomendasi:** P0 hero LCP paint langsung + kurangi framer-motion di bundel kritis; P1 tunda Firebase Auth & GA4 ke idle/interaksi; P2 `srcset`/`sizes` + lazy gambar. Belum ada perubahan kode aplikasi.

---

## ✨ SESI SEBELUMNYA — Skeleton Loading Beranda (Animated Skeleton `/`) — SELESAI (kode + gate lokal, 2027-01-02)

**Status: ✅ selesai (kode + seluruh gate lokal lulus).** Dokumen:
[`docs/2027-01-02-skeleton-loading-beranda.md`](docs/2027-01-02-skeleton-loading-beranda.md).

- **Keputusan scope:** homepage dipindah ke route group `src/app/(landing)/page.tsx` + `src/app/(landing)/loading.tsx`, URL tetap `/`; root `src/app/loading.tsx` tetap untuk rute lain.
- **Skeleton:** `src/components/landing-skeleton.tsx` — Server Component CSS murni, meniru 14 blok section beranda (navbar → footer), blok `aria-hidden` + status sr-only “Memuat halaman beranda LKTech…”.
- **Animasi:** `.lk-skeleton`/`.lk-skeleton-dark` dengan keyframes `lk-skeleton-shimmer` (1.8 dtk, gradien bergeser); `prefers-reduced-motion` mematikan animasi & gradien, menyisakan warna dasar statis.
- **QA ukur Chrome produksi lokal:** 320×700, 390×844, 768×1024, 1440×900, 1920×1080 — lebar dokumen = viewport (overflow X 0), 12 section + footer, 324 light bone + 19 dark bone; reduced motion `animation: none`, `background-image: none`; client-side nav `/tentang` → `/` menampilkan skeleton lalu `#beranda`.
- **Test:** `scripts/landing-skeleton.test.ts` (+3 unit statis); `e2e/landing-skeleton.spec.ts` (+2 E2E Chrome: throttle `/` + scope `/tentang`).
- **Gate:** lint ✅ · tsc ✅ · unit **1270/1270** ✅ · build 220 halaman ✅ · E2E publik Chrome penuh **79/79** ✅.

---

## 🎨 SESI SEBELUMNYA — Polish Layar Loading Root (Brand Loading Screen) — SELESAI (kode + gate lokal, 2027-01-01)

**Status: ✅ selesai (kode + seluruh gate lokal lulus).** Dokumen:
[`docs/2027-01-01-polish-loading-screen.md`](docs/2027-01-01-polish-loading-screen.md).

- **Akar masalah dari screenshot produksi:** `src/app/loading.tsx` hanya spinner polos `animate-spin` + “Memuat…” di atas blok `min-h-[60vh] bg-surface`, sehingga 40% bawah layar putih kosong dan tidak ada identitas brand.
- **Perbaikan:** overlay penuh `fixed inset-0 z-[200] bg-surface` dengan latar glow/grid brand dan orb blur; mark LKTech SVG inline (vektor sama dengan logo resmi, tanpa permintaan jaringan/JS); wordmark `LKTech` Space Grotesk; track progres `h-1` + bar gradien `primary-dark → primary → primary-light` beranimasi `lk-loader-progress` 1.4 dtk; teks “Memuat halaman…” di `role="status"` `aria-live="polite"` `aria-atomic="true"`; dekorasi/logo `aria-hidden`.
- **Reduced motion:** aturan global menghentikan animasi (`animation-duration: 0.001ms`), bar tetap terlihat di posisi dasar (lebar 112px di dalam track, `barX=0`).
- **QA ukur Chrome produksi lokal:** 320×700, 390×844, 768×1024, 1440×900 — overlay menutup penuh viewport, overflow X 0, mark 80px/96px, track 224/256px.
- **Test:** `scripts/loading-screen.test.ts` (+2 test statis regresi).
- **Gate:** lint ✅ · tsc ✅ · unit **1267/1267** ✅ · build 220 halaman ✅ · E2E publik Chrome penuh **77/77** ✅ (4.4m).

---

## 📱 SESI SEBELUMNYA — Perbaikan Responsif & Profesional Bottom Nav Mobile — SELESAI (kode + gate lokal, 2027-01-01)

**Status: ✅ selesai (kode + seluruh gate lokal lulus).** Dokumen:
[`docs/2027-01-01-perbaikan-responsif-bottom-nav.md`](docs/2027-01-01-perbaikan-responsif-bottom-nav.md).

- **Akar masalah dari screenshot 440×940:** tombol tengah `-mt-6` + label `-mt-0.5` membuat label menumpuk 2px dan menempel tepi bar; label tengah 10px tidak konsisten; kolom tengah lebar tetap membuat jarak tidak seimbang & label terpotong di 320px; baseline label tidak sejajar.
- **Perbaikan bar:** grid 5 kolom sama lebar (`grid-cols-5`), dock `w-full max-w-md` terpusat; semua item memakai slot ikon 44px sehingga kelima label satu garis; tombol Aksi Cepat 44px gradient + halo `ring-primary-50` menyatu di bar; tab aktif pil `bg-primary-50` + ring; umpan balik tekan `active:scale-95`, `touch-manipulation`, `select-none`; bar `rounded-[1.75rem]` + border/blur/shadow berlapis; padding kompak saat `max-height:420px`.
- **Sheet Aksi Cepat:** panel `max-h-[min(88dvh,44rem)]`, konten `mx-auto max-w-md` dengan padding responsif; kartu tetap sejajar per baris; drag/fokus/inert tidak berubah.
- **QA ukur Chrome:** 320/360/390/412/440/480–639/568×320 — sebaran Y label 0px, tanpa truncate/overflow, celah label–tombol 2px, link 69px & tombol 44px; sheet 320×700 & 440×940 muat penuh, 568×320 scrollable 282/497.
- **Test:** E2E `mobile-bottom-nav` 11 → **12**.
- **Gate:** lint ✅ · tsc ✅ · unit 1265/1265 ✅ · build ✅ · E2E target Chrome **38/38** ✅ · E2E publik Chrome penuh ✅ (lihat dokumen).

---

## ✨ SESI SEBELUMNYA — Polish Navbar Publik & Bottom Nav Mobile — SELESAI (kode + gate lokal, 2026-12-31)

**Status: ✅ selesai (kode + seluruh gate lokal lulus).** Dokumen:
[`docs/2026-12-31-polish-navbar-dan-bottom-nav.md`](docs/2026-12-31-polish-navbar-dan-bottom-nav.md).

- **Audit & perbaikan navbar:** link desktop pill (active `bg-primary-50 text-primary`, hover `bg-slate-100/80`), dropdown `w-[21rem]` scrollable `max-h-[min(65dvh,27rem)]`, logo target sentuh ≥44px, tombol ikon konsisten + `active:scale-95`, badge keranjang ring putih, entrance langsung tampil di halaman non-intro.
- **Drawer mobile:** dipindah keluar `<header>` sebagai panel melayang `fixed top-[4.5rem] z-[95] rounded-3xl max-w-xl` dengan backdrop sibling `z-[90]`; header tetap ±69px; fokus awal ke item pertama panel; logo & aksi top bar `inert`; `main`/footer/bottom nav/skip link `inert` via `inertOtherBodyChildren`; scroll lock mengompensasi scrollbar body + header; Esc/backdrop mengembalikan fokus ke hamburger; isi drawer dipoles.
- **Top bar mobile:** tombol akun/admin muncul kembali saat bottom nav dimatikan (<640px).
- **Bottom nav & sheet:** bar lebih premium (`rounded-[1.9rem]`, ring/shadow, label 11px, active icon pill + ring, stroke 2.4/1.9), tombol Aksi Cepat gradient + ring + animasi Zap; sheet `aria-describedby`, kartu sejajar per baris (`h-full min-h-[5.25rem]`), ikon kotak putih ber-ring, badge keranjang, divider sebelum WA; **drag-down-to-close GSAP** via Pointer Events di handle (threshold `min(120px, 22%)`, revert di bawah ambang, durasi 0 saat reduced motion); latar `inert` selama sheet terbuka; offset body `6rem` & CTA Tools `5.5rem`.
- **Test:** E2E `nav` 19 → **23**, `mobile-bottom-nav` 8 → **11** (+7 regresi baru; test lama dipertahankan).
- **Detail tambahan:** submenu akordeon mobile tertutup kini 0px (tanpa celah padding 8px); padding bottom nav di bawah 360px dirapatkan agar label tidak terpotong di 320px.
- **Gate:** ✅ `npm run lint`, `npx tsc --noEmit`, `npm run test:unit` **1265/1265**, `npm run build`, E2E target Chrome **37/37**, E2E publik Chrome penuh **76/76** (69 baseline + 7 baru), QA visual Chrome 320–1920px (tanpa overflow horizontal, drawer/sheet muat & fokus/inert sesuai).

---

## 🪄 SESI INI — Upgrade CTA Kontak Responsif & Navigasi Bawah Mobile (GSAP) — SELESAI (kode + gate lokal, 2026-12-30)

**Status: ✅ SELESAI (kode + gate lokal).** Dokumen:
[`docs/2026-12-30-upgrade-cta-dan-nav-bottom.md`](docs/2026-12-30-upgrade-cta-dan-nav-bottom.md).

- **CTA `CtaContact`:** mobile `<640px` full-bleed 100% tanpa radius/margin samping, padding dalam 20px, section `py-14`; badge "Siap Memulai?" dihapus; heading 26px; tombol stacked full-width tinggi 48px; email `break-words`; `sm+` tetap kartu rounded `2.5rem`; reduced motion dihormati. Otomatis berlaku di semua halaman pemakai (`/`, `/layanan`, `/layanan/[slug]`, `/layanan/[slug]/[kota]`, `/harga`, `/promo`, `/tentang`, `/blog/[slug]`, `/portofolio/[slug]`).
- **Bottom nav mobile (<640px):** floating bar Beranda · Layanan | Aksi Cepat | Produk · Saya; default tampil bersama top bar; switch "Navigasi bawah" di drawer mobile (preferensi `localStorage`, default aktif); `Saya` → `/akun` (user login), `/admin` (admin), `/masuk` (belum login); active state + `aria-current`; target sentuh ≥44px; body padding bawah + offset CTA lengket `/tools`.
- **Aksi Cepat:** bottom sheet GSAP dari bawah berisi 6 tautan cepat (Konsultasi Gratis, Lihat Harga, Promo & Kupon, Keranjang, LKTech Tools, Portofolio) + WhatsApp; Esc/klik backdrop/focus trap/scroll lock/inert/fokus kembali; tutup otomatis saat rute berubah atau layar melebar.
- **Scroll hide/show (GSAP):** di HP, scroll ke bawah menyembunyikan top bar + bottom nav; scroll ke atas sedikit menampilkan lagi; selalu tampil dekat puncak, saat drawer terbuka, atau saat fokus keyboard masuk navigasi.
- **Dependensi:** `gsap` ditambahkan (diminta pemilik untuk animasi navigasi mobile).
- **Test:** unit `scripts/mobile-nav.test.ts` **6 test** (total **1265/1265**); E2E `e2e/cta-contact.spec.ts` **3** + `e2e/mobile-bottom-nav.spec.ts` **8**.
- **Gate:** lint ✅ · tsc ✅ · unit **1265/1265** · build ✅ · E2E CTA+bottom nav **11/11** · E2E publik Chrome **69/69**.
- **Sisa:** QA manual Firefox/Safari/iOS/Android nyata, screen reader nyata, zoom 200%; verifikasi nonce CSP & mode Upstash setelah deploy; advisory dev-only `glob`/`minimatch` via `firebase-tools`.

---

## 🧭 SESI INI — Upgrade Navbar Responsif, Drawer Mobile & Aksesibilitas — SELESAI (kode + gate lokal, 2026-12-30)

**Status: ✅ SELESAI (kode + gate lokal).** Dokumen:
[`docs/2026-12-30-upgrade-navbar-responsif.md`](docs/2026-12-30-upgrade-navbar-responsif.md).

- **Baseline audit/QA Chrome (320–1920px):** logo gepeng di 1024–1094px; drawer mobile tidak dapat di-scroll di 360×640 & landscape 844×390; menu tertutup tetap bisa difokus; FAQ menandai Harga aktif di `/` & `/kontak`; tanpa `aria-current`; Esc/klik luar tidak menutup; body tidak terkunci; reduced motion diabaikan; CTA hilang di tablet; sub-link 36px; dropdown tanpa Esc.
- **Breakpoint & tier:** nav penuh `xl` (≥1280px); `<640px` logo + keranjang + hamburger; `640–1279px` + akun + CTA "Konsultasi" (`h-11`) + hamburger. Logo `shrink-0` lewat prop `onClick` opsional di `Logo`.
- **Drawer mobile:** panel `role="dialog"` + `aria-modal` saat terbuka, `inert` + `aria-hidden` saat tertutup; scroller `max-h-[calc(100dvh-4.25rem)] overflow-y-auto overscroll-contain` + safe-area bawah; backdrop klik-untuk-menutup; body scroll lock + kompensasi scrollbar; Esc + focus trap + fokus kembali ke hamburger; header solid saat terbuka.
- **Aksesibilitas & active state:** `isExactHref`/`isNavChildActive`/`isNavItemActive` di `src/lib/nav.ts`; `matchActive: false` untuk FAQ; `aria-current` (`page`/`true`) desktop & mobile; submenu akordeon tertutup `inert` + `aria-controls`; sub-link `min-h-11`; dropdown desktop `aria-controls` + `id` + `inert` saat tertutup + Esc mengembalikan fokus + child aktif di-highlight; `useReducedMotionPreference` mematikan animasi entrance/drawer.
- **State:** `desktopOpenIdx` & `mobileOpenIdx` dipisah; reset saat `pathname` berubah dan saat breakpoint `min-width: 1280px` berubah.
- **Test:** `scripts/nav-menu.test.ts` 6 → **13**; `e2e/nav.spec.ts` 5 → **19** (desktop, mobile, aktif, inert, Esc/backdrop/scroll lock, responsif 320/1024/1279/1280, drawer 360×640 & 844×390, reduced motion).
- **Gate:** lint ✅ · tsc ✅ · unit **1259/1259** · build ✅ · E2E navbar Chrome **19/19** · E2E publik Chrome **58/58**.
- **Sisa:** QA manual Firefox/Safari/iOS/Android nyata, screen reader nyata, zoom 200%; verifikasi nonce CSP & mode Upstash setelah deploy; advisory dev-only `glob`/`minimatch` via `firebase-tools`.

---

## 🔍 SESI INI — SEO Lokal "Jasa Pembuatan Website Tasikmalaya" — SELESAI (kode + gate lokal, 2026-12-30)

**Status: ✅ SELESAI (kode + gate lokal).** Dokumen:
[`docs/2026-12-30-upgrade-seo-jasa-pembuatan-website-tasikmalaya.md`](docs/2026-12-30-upgrade-seo-jasa-pembuatan-website-tasikmalaya.md).

- **Target:** halaman existing `/layanan/pembuatan-website/tasikmalaya` (tanpa URL baru/redirect). Halaman programmatic kota lain tetap memakai fallback generik.
- **Konten prioritas** (`src/lib/local-seo-tasikmalaya.ts` + `src/components/local-seo/priority-local-sections.tsx`): ±1.000+ kata, 5 segmen bisnis lokal, 6 jenis website, 5 alasan lokal, alur 4 tahap, paket + estimasi durasi jujur, area Kota & Kabupaten Tasikmalaya + remote luar kota, 10 FAQ lokal. Tanpa testimoni/portofolio/angka klien fiktif; tanpa klaim ISO/SLA/99.9%/24-7/250+/nomor 1/jaminan peringkat/Priangan Timur.
- **Metadata & H1:** title `Jasa Pembuatan Website Tasikmalaya` (template `| LKTech`), H1 exact, meta description unik 138 char, canonical tetap, OG title/url.
- **JSON-LD:** `Service` lokal via `buildLocalServiceNode` (`@id`, `provider @id` = `/#organization`, `areaServed` Kota Tasikmalaya, `hasOfferCatalog` dari paket nyata, tanpa review/aggregateRating); `FAQPage` dari 10 FAQ prioritas; `BreadcrumbList` tetap. `ProfessionalService` global diperbaiki via `parseBusinessAddress` → `addressLocality: Padakembang`, `addressRegion: Jawa Barat`.
- **Sitemap:** rute prioritas `lastModified` 2026-12-30 + `priority: 0.8`; rute kota lain tetap 0.6 & tanggal stabil.
- **Internal link:** `/layanan/pembuatan-website`, `/tentang`, `/kontak` menaut dengan anchor exact `Jasa Pembuatan Website Tasikmalaya`; halaman prioritas menaut ke `#paket`, `/harga`, `/kontak`, layanan lain di Tasikmalaya, kota sekitar. Homepage tidak disentuh.
- **GA4:** `trackEvent` tetap ke Vercel; meneruskan `whatsapp_click`, `lead_submitted`, `package_click`, `cta_click` ke `window.gtag` bila ada dengan allowlist & sanitasi PII (`analytics-pure.ts`), guard `try/catch`. Catatan: event sebelum skrip `lazyOnload` siap tidak diteruskan ke GA4.
- **Tugas owner baru:** M8 Google Business Profile + M9 NAP/citations/backlink di `TUGAS-MANUAL.md`; key events GA4 ditandai manual.
- **Gate:** lint & tsc lulus; unit **1252/1252** (termasuk `test:local-seo` 15/15); build lulus (220 halaman); E2E publik Chrome **44/44** (termasuk 2 smoke test baru halaman prioritas & internal link, serta sweep CSP halaman prioritas).

---

## 🧩 SESI INI — Section Teknologi: Seam, Reduced Motion, Data Aman & Admin (F12) — SELESAI (kode, 2026-11-04)

**Status: ✅ SELESAI (kode).** Audit seluruh aspek menemukan gap pada seam loop, reduced-motion yang
memotong konten, jeda offscreen, kontras fallback, dan sumber logo terkelola. Eksekusi prioritas P0/P1
plus sebagian P2. Dokumen: [`docs/2026-10-15-blueprint-upgrade-homepage-uiux.md`](docs/2026-10-15-blueprint-upgrade-homepage-uiux.md) §F12.

- **Loop mulus:** `pr-4` membuat jarak salinan duplikat tepat sama dengan `translateX(-50%)`.
- **Lebih hemat:** animasi pause saat section di luar viewport; hover di salah satu baris menjeda keduanya;
  `will-change` hanya aktif saat marquee berjalan.
- **Reduced-motion:** marquee menjadi grid statis responsif yang menampilkan semua **20 teknologi**.
- **Logo aman/cepat:** guard hanya `/tech/...` lokal, eager + `unoptimized`; fallback wordmark tetap menampilkan
  nama. Inisial placeholder otomatis memilih warna teks kontras; warna invalid jatuh ke warna aman.
- **A11y:** label section menjadi `<h2>`, track list semantik, `MotionToggle` mendapat `aria-pressed` dan
  ring fokus brand; duplikat tetap tersembunyi dari screen reader.
- **Admin/data:** validasi path lokal, warna hex, nama ≤60 saat schema+UI; preview draft; dokumentasi setup
  menggunakan dashboard sebagai jalur utama.
- **Gate:** tsc ✅ · eslint ✅ · unit **1111/1111** · build ✅ · E2E public-pages **16/16**.
  Playwright: seam selisih 0 px, tombol pause membekukan track, hover menyatukan dua baris, reduced-motion
  20/20 item, fallback wordmark & contrast diperiksa.

**Belum dikerjakan:** pecah 80 komponen logo dari client boundary (P2 performa), forced-colors/print,
upload logo dari media library. Komponen `Technologies` juga dipakai `/tentang` dan ikut menerima perbaikan.

---

## 🧩 SESI INI — Section Layanan Kami: Bento 2×2 Lega + Poles Interaksi (F11) — SELESAI (kode, 2026-11-03)

**Status: ✅ SELESAI (kode).** Permintaan pemilik: optimasi section **Layanan Kami** agar lebih rapi,
responsif, dan smooth. Dokumen:
[`docs/2026-10-15-blueprint-upgrade-homepage-uiux.md`](docs/2026-10-15-blueprint-upgrade-homepage-uiux.md) §F11.

- **Akar masalah:** 4 kartu layanan dipaksa sebaris 4 kolom (`lg:col-span-3`) di dalam `max-w-6xl`
  → tiap kartu hanya ±230–253 px, deskripsi patah 3–4 kata per baris.
- **Grid 2×2:** kartu kecil kini `lg:col-span-6` (kartu unggulan tetap selebar penuh) → lebar
  ±478–542 px, teks 1–2 baris rapi, tinggi seragam per baris.
- **Ritme responsif:** `py-20 sm:py-24`; grid `mt-12 sm:mt-14`, `gap-4 sm:gap-5`; padding kartu
  `p-5 sm:p-6` (kecil) & `p-6 sm:p-7 lg:p-8` (unggulan).
- **Hover halus:** transisi hanya `transform`/`box-shadow`/`border-color` (`ease-out`), lift
  `-translate-y-1` + shadow aksen; spotlight kursor dipertahankan.
- **Aksesibilitas:** ring fokus keyboard `focus-visible:ring-2 ring-primary/50 ring-offset-2`.
- **Gate:** `tsc` ✅ · `eslint` ✅ · unit **1107/1107** · `build` ✅ · Playwright produksi: ukuran kartu
  1440 `[1104, 542×4]`, 1024 `[976, 478×4]`, 768 `[720, 350×4]`, 390/360 satu kolom; spotlight hover &
  fokus keyboard berfungsi; reduced-motion menampilkan kartu tanpa animasi awal; screenshot diperiksa.

**Sisa manual (owner):** buka beranda → scroll ke **Layanan Kami**. Di desktop kartu layanan harus
tampil **2×2 lega** (tidak lagi sempit 4 sebaris), teks rapi, dan hover/fokus terasa halus.

---

## 🖼️ SESI INI — Section Pratinjau: Responsif & Smooth (F10) — SELESAI (kode, 2026-11-03)

**Status: ✅ SELESAI (kode).** Permintaan pemilik: optimasi section **Pratinjau** agar lebih rapi,
responsif, dan smooth. Dokumen:
[`docs/2026-10-15-blueprint-upgrade-homepage-uiux.md`](docs/2026-10-15-blueprint-upgrade-homepage-uiux.md) §F10.

- **Skala tile responsif:** `showcase.tsx` memilih `tileHeight` per breakpoint lewat `useMediaQuery`
  (`MEDIA_QUERIES.smUp` baru): **40/45/48/52** pada `<640/≥640/≥768/≥1024`, tinggi panggung
  **230/290/330/400 px** → ±3 tile konsisten di semua lebar (ponsel tak lagi 1–2 tile raksasa).
- **Ritme:** `py-20 sm:py-24`, band `mt-10 sm:mt-14`, toggle `mt-5 sm:mt-6`.
- **Hemat compositor:** animasi band otomatis **dijeda saat di luar viewport** (IntersectionObserver +
  verifikasi rAF). `animation-play-state` kini benar-benar berlaku.
- **Perbaikan bug:** animasi ditulis sebagai **longhand** (bukan shorthand `animation`) — shorthand
  me-reset `animationPlayState` saat React menyetel ulang style. `backface-visibility: hidden` pada pita.
- **Reduced-motion:** band tetap statis; tombol Jeda disembunyikan.
- **Gate:** `tsc` ✅ · `eslint` ✅ · unit **1107/1107** · `build` ✅ · Playwright produksi: paused di luar
  viewport → running saat terlihat; Jeda/Mainkan berfungsi; reduced-motion `animationName: none`;
  screenshot 1440/1024/768/390/360 diperiksa.

**Sisa manual (owner):** buka beranda → scroll ke **Pratinjau**. Di ponsel harus terlihat ±3 tile rapi
(tidak terpotong), animasi halus, tombol **Jeda/Mainkan** bekerja, dan saat section ditinggalkan animasi
berhenti (baterai/CPU lebih hemat).

---

## 🎨 SESI INI — Hero Beranda Teks-Center: Lepas 3D & Efek Kursor (F9) — SELESAI (kode, 2026-11-03)

**Status: ✅ SELESAI (kode).** Permintaan pemilik: header beranda terasa berat karena elemen 3D; hero
dibuat **teks saja, center**, tanpa **efek yang mengikuti kursor**. Dokumen:
[`docs/2026-10-15-blueprint-upgrade-homepage-uiux.md`](docs/2026-10-15-blueprint-upgrade-homepage-uiux.md) §F9.

- **Hero satu kolom teks-center:** `src/components/sections/hero.tsx` ditulis ulang — grid dua kolom diganti
  `mx-auto w-full max-w-4xl px-6 text-center`; CTA & trust bar `justify-center`; sub-judul `mx-auto max-w-2xl`.
- **3D dilepas:** `Hero3D`, panggung kanan, `CoreFallback`, `CORE_GRADIENT`/`CORE_GLOW`/`EDGE_MASK`,
  gerbang `sceneEnabled`/`mountScene`/`sceneReady`/`fallbackOn`/`SAFETY_FALLBACK_MS`.
- **Efek kursor dilepas:** `CursorGlow`, `Magnetic`, pointer `pointerX`/`pointerY`, `cursorEnabled`.
- **Dipertahankan:** mesin tik judul 3 varian, parallax scroll berlapis, shine CTA, trust bar + count-up,
  latar grid/aurora.
- **Pembersihan:** `src/components/sections/hero-3d.tsx` **dihapus**; `three`, `@react-three/fiber`,
  `@react-three/postprocessing`, `postprocessing`, `@types/three` dilepas dari `package.json` + lockfile.
- **Gate:** `tsc` ✅ · `eslint` ✅ · unit **1107/1107** · `build` ✅ (beranda tetap statis; tak ada importer `three` tersisa).

**Sisa manual (owner):** buka beranda — hero harus teks-center tanpa bola 3D, tanpa glow/magnet di
belakang/sekitar kursor; judul tetap berganti (mesin tik) dan CTA tetap bisa diklik.

---

## 🧰 SESI INI — LKTech Tools: Landing Publik + Ruang (`/tools` & `/tools/ruang`) — SELESAI (kode, 2026-11-03)

**Status: ✅ SELESAI (kode).** Permintaan pemilik: LKTech Tools punya **landing page
publik** sendiri sebelum masuk ruang login-gated. Dokumen: [`docs/2026-11-01-lktech-tools-space.md`](docs/2026-11-01-lktech-tools-space.md) §17.

- **Struktur baru:** `/tools` = **landing publik** (hero, daftar 5 tool, cara kerja, privasi, FAQ, CTA) `index, follow` + canonical + JSON-LD (`BreadcrumbList`/`ItemList`/`FAQPage`); `/tools/ruang` = **ruang/katalog** `UserGuard` + `noindex`; `/tools/[slug]` tetap gated + noindex.
- **Navigasi:** `tool-shell` ("Kembali ke ruang tools") & `account-overview` diarahkan ke `/tools/ruang`; menu navbar `Tools` tetap ke landing `/tools`.
- **robots.txt:** hanya sub-path `/tools/` di-disallow; landing `/tools` diizinkan. **sitemap.xml:** `/tools` ditambahkan (0.7).
- **Penjaga regresi:** `scripts/tools-pages.test.ts` (6) — landing tanpa `UserGuard`, ruang/workspace wajib `UserGuard`, robots & sitemap sesuai.
- **Smoke E2E (chromium):** `e2e/public-pages.spec.ts` + `e2e/assets.spec.ts` diperluas — `/tools` publik/indexable, `/tools/ruang` noindex, `robots.txt` `Disallow: /tools/`, sitemap memuat `/tools`, aset pdf.js 200. **22 lulus.**
- **Gate:** `tsc` ✅ · `eslint` ✅ · unit **1107/1107** · `build` ✅ (`/tools` & `/tools/ruang` statis; `/tools/[slug]` SSG) · E2E chromium **22/22**. Uji server produksi: landing `index, follow`; ruang & workspace `noindex`; `robots.txt` `Disallow: /tools/`; sitemap memuat `/tools`.

**Sisa manual (owner):** buka `/tools` tanpa login (halaman pengantar), lalu klik "Masuk ke Tools" — anonim diarahkan ke login dan kembali ke ruang setelah masuk.

---

## 🧰 SESI INI — LKTech Tools: Formatter Teks & PDF ke Gambar (F2d/F2e) — SELESAI (kode, 2026-11-02)

**Status: ✅ SELESAI (kode).** Registry kini **5 tool tersedia**; kelima tool punya
workspace. Dokumen: [`docs/2026-11-01-lktech-tools-space.md`](docs/2026-11-01-lktech-tools-space.md) §16.

- **Formatter Teks (`text-formatter`)** — commit `028636f`: `src/lib/tools/text-pure.ts` +
  `scripts/tools-text.test.ts` (11), komponen `src/components/tools/text-formatter-tool.tsx`.
  Mode rapikan/minify JSON (indentasi 2/4/tab, opsi **urutkan kunci**) & rapikan teks;
  batas input 2 juta karakter; hasil bisa disalin/diunduh.
- **PDF ke Gambar (`pdf-to-image`)** — `src/lib/tools/pdf-tool-pure.ts` +
  `scripts/tools-pdf.test.ts` (8), komponen `src/components/tools/pdf-to-image-tool.tsx`.
  `pdfjs-dist@6.4.299` (**Apache-2.0**) di-load **lazily** (saat berkas PDF dipilih, bukan saat
  halaman dibuka); worker + `cmaps`/`standard_fonts`/
  `wasm`/`iccs` **self-host** di `public/pdfjs/` (`scripts/copy-pdfjs-assets.mjs`, jalan via
  `predev`/`prebuild`; `public/pdfjs/` di-`.gitignore` + diabaikan ESLint). Batas: PDF ≤ **25 MB**,
  ≤ **30 halaman/proses**, skala **0,5–3**, output ≤ **4096 px**; rentang halaman `1-3,5`, `-4`, `8-`;
  pesan khusus untuk PDF berpassword/rusak.
- **Lokal di browser** (tanpa unggahan/endpoint/riwayat); guard halaman tetap **UI**
  (`UserGuard`, sama seperti `/akun`). **F4 (berbayar) tetap di luar cakupan.**
- **Gate:** `tsc` ✅ · `eslint` ✅ · unit **1101/1101** · `build` ✅
  (`/tools/text-formatter` & `/tools/pdf-to-image` ter-prerender; aset `/pdfjs/*` disalin oleh `prebuild`).

**Sisa manual (owner):** uji browser PDF (render, rentang halaman, PDF berpassword) &
Formatter Teks (JSON besar, salin/unduh).

---

## 🧭 SESI INI — Tindak lanjut Audit SEO (AUD-02…AUD-10) — SELESAI (kode, 2026-10-26)

**Status: ✅ SELESAI.** Commit `6f5f7ea` (di-push). 15 berkas, +497/−51. Dokumen rujukan: [`docs/2026-10-25-planning-pengembangan-seo-dashboard.md`](docs/2026-10-25-planning-pengembangan-seo-dashboard.md).

- **AUD-02:** observabilitas provider memakai `logEvent` terstruktur (event `seo.provider_call`), tanpa kunci `event` duplikat di properti.
- **AUD-03:** panel baru **Status & observabilitas** (`src/components/admin/seo-ops-panel.tsx`) yang membaca `/api/admin/seo/observability` (kill switch + metrik per-provider; tanpa data sensitif).
- **AUD-04:** validasi parameter GA4 dipindah ke logika murni `checkGa4QueryParams` + `GA4_QUERY_PARAMS`; route memakainya.
- **AUD-05:** `defaultGa4Range(now)` sebagai fallback aman (hapus non-null assertion `!`).
- **AUD-06:** satu keputusan status GA4 dari kegagalan bagian **wajib**; hapus `countFailures`.
- **AUD-07/08:** `pruneSeoAudits()` terpisah dari `saveSeoAudit` (loop berbatas) & dijadwalkan via `after()` setelah respons.
- **AUD-09:** `.env.example` bersih dari karakter rusak (`U+FFFD` = 0).
- **AUD-10:** halaman `/admin/seo` meresolusi `SEO_DISABLED_FEATURES` di server + `FeatureDisabledNotice` (bukan galat 503).
- **Tes:** `test:seo-ops` (5) + `test:seo-endpoints` (9, baru). Gate: unit **799/799** · `tsc` ✅ · ESLint ✅ · `build` ✅.

**Sisa manual (owner):** uji browser panel observabilitas & kill switch.

---

## 📊 SESI INI — Section Statistik S1–S4 (angka turunan objektif) — SELESAI (kode, 2026-10-26)

**Status: ✅ SELESAI.** Commit `4fa882e` (di-push). 9 berkas, +365/−36. Dokumen: [`docs/2026-10-26-planning-pengembangan-section-statistik.md`](docs/2026-10-26-planning-pengembangan-section-statistik.md) §13.

- **S1–S3** (sebelumnya, commit `8820bea`): penanda `verified` per item, guard nilai, `featured` menggantikan regex label hero, caption `statsAsOf`; validasi & editor (min/max/step, pratinjau, preset sufiks); presentasi a11y (pemisah ribuan `Intl`, grid adaptif, `aria`).
- **S4:** sumber turunan **objektif** saja — jumlah proyek/layanan/kota.
  - `src/lib/stats-pure.ts`: `STAT_SOURCES`, `StatSource`, label/sufiks default, `isStatSource`, `applyDerivedCounts`, validasi `source`.
  - `GET /api/admin/stats/derived` (admin, read-only) → `{ counts, asOf }` dari `getProjects()`, `SERVICES`, `getLocationSlugs()`.
  - Editor: dropdown **"Sumber angka"** per item + tombol **"Sinkronkan angka turunan"** (manual, tanpa penjadwalan). Item manual tidak disentuh; **"Klien Puas"/klaim sosial tetap manual**.
- **Tes:** `test:stats` (**18**). Gate: unit **799/799** · `tsc` ✅ · ESLint ✅ · `build` ✅.

**Sisa manual (owner):** nilai nyata di Firestore produksi, centang "Terverifikasi" di `/admin/content`, uji pembaca layar & layout 3–8 item, `statsAsOf`, dan sinkronisasi angka turunan.

---

## 🛡️ SESI INI — Increment P1 Audit Admin + Webhook Resend (EM-P2) — SELESAI (kode, 2026-10-26)

**Status: ✅ SELESAI (kode).** Gate: unit **822/822** · `test:csp` (6) · `test:resend-webhook` (14) · `test:backup` (28) · `tsc` ✅ · ESLint ✅ · `build` ✅.

**A. Increment aman P1 audit admin (`docs/2026-10-21-audit-dashboard-admin.md`)**
- **ADM-05 (CSP):** kebijakan `Report-Only` kini menunjuk `report-uri /api/csp-report`; endpoint publik `src/app/api/csp-report/route.ts` mengumpulkan pelanggaran nyata (muatan ≤ 32 KB, maks 20 entri, **hanya origin** — path/query/token dibuang) lalu `logEvent("csp_violation")`. Parser murni `src/lib/csp-report-pure.ts`. **Enforce penuh tetap belum dilakukan** (butuh nonce/hash + verifikasi runtime semua origin).
- **ADM-07 (angka batas backup):** batas ekspor menjadi satu sumber `EXPORT_CAP` (5.000/sumber); ekspor mencatat `cap`/`perSourceCounts`/`nearLimitSources` + `logEvent("backup_export")`; route memberi **peringatan dini** saat sumber ≥ 80% batas (belum terpotong). Helper murni `assessExportLimits` (+ `assessExportLimits`/`deliveryStatusFor` tes).

**B. Webhook Resend (`EM-P2`) — kode fail-safe**
- `src/lib/resend-webhook-pure.ts`: verifikasi tanda tangan **Svix** (HMAC-SHA256 via `node:crypto`, tanpa dependensi baru) + klasifikasi event + parser payload.
- `src/app/api/webhooks/resend/route.ts`: **fail-safe** — menolak **503** bila `RESEND_WEBHOOK_SECRET` kosong, **401** bila tanda tangan/stempel waktu tak sah; memproses `email.sent/delivered/delivery_delayed/bounced/complained`; selalu 2xx untuk payload sah (agar tak di-retry).
- `src/lib/email-events.ts`: indeks `email_sends` (**doc id = id Resend**) → mengorelasikan event ke order + menambah riwayat `delivered/bounced` di `orders/{id}/emails`. `sendEmail` menyimpan `id` Resend; badge status email (dialog order) menampilkan `delivered/bounced/…`.
- **Aktivasi butuh pemilik (M7):** isi `RESEND_WEBHOOK_SECRET` + daftarkan URL `https://<domain>/api/webhooks/resend` di dashboard Resend.

**Sisa manual (owner):** M7 (Resend webhook), uji browser S4/SEO, verifikasi staging/produksi + popup Google.

---

## 📧 SESI INI — Pratinjau Template Email Pembeli (`EM-P3`) — SELESAI (kode, 2026-10-26)

**Status: ✅ SELESAI (kode).** Commit `eea1a38`. Gate: `test:email-preview` (**6**) · unit **828/828** · `tsc` ✅ · ESLint ✅ · `build` ✅.

- **Penyusunan dipisah dari pengiriman:** `src/lib/email-order.ts` mengekspor `renderOrderConfirmationEmail`, `renderOrderPaidEmail`, `renderOrderStatusEmail` (mengembalikan `EmailTemplate = { subject, text, html }`), plus `buildSampleOrder()` (pesanan contoh deterministik berisi kupon + item cetak) dan `SAMPLE_DOWNLOAD_LINK`. Fungsi `send*` kini memakai `render*` yang sama (satu sumber kebenaran).
- **Endpoint dry-run `GET /api/admin/email/preview`** (admin-only, `src/app/api/admin/email/preview/route.ts`): **read-only & tidak pernah mengirim** — hanya menyusun template dari **pesanan contoh**, tidak membaca data nyata & tidak memanggil Resend. Query `?template=confirmation|paid|status[&status=...]`. Whitelist via modul murni `src/lib/email-preview-pure.ts`; `Cache-Control: no-store`.
- **UI di halaman Notifikasi** (`settings-notifikasi.tsx`): pemilih template/status, menampilkan subjek + HTML (`dangerouslySetInnerHTML` — aman karena berasal dari pesanan contoh, bukan masukan pengguna) + versi teks `<details>`. Klien `fetchEmailPreview` di `src/lib/admin-settings-api.ts`.
- **Tes:** `scripts/email-preview.test.ts` (`test:email-preview`, 6) — guard murni + wiring (memastikan endpoint tak punya jalur kirim/`fetch(`).

**Sisa manual (owner):** buka Pengaturan → Notifikasi, ganti-ganti template/status, dan pastikan tampilan sesuai harapan.

---

## 🎟️ SESI INI — Kupon Lanjutan: Diskon Bundel `eligibleSubtotal` (`KP-P2`) — SELESAI (kode, 2026-10-26)

**Status: ✅ SELESAI (kode).** Commit `c8964a4`. Menutup backlog `P3-2` ("diskon bundel atas seluruh subtotal"). Gate: `test:bundle` (**20**) · `test:coupon` (42) · unit **839/839** · `tsc` ✅ · ESLint ✅ · `build` ✅.

- **Masalah lama:** kupon bundel (`appliesToSlugs`) memvalidasi syarat keranjang, tetapi **diskon dihitung atas seluruh subtotal keranjang** — pembeli mendapat diskon dari item yang tak relevan.
- **Perbaikan (`eligibleSubtotal`):** `computeEligibleSubtotal(items, appliesToSlugs)` (murni di `coupon-pure.ts`) menjumlahkan subtotal **hanya** item yang slug-nya memenuhi `appliesToSlugs`. `validateCoupon` memakai nilai ini sebagai basis diskon (`null` = tanpa batasan → subtotal penuh, **backward-compatible**). `minSpend` tetap diukur terhadap subtotal keranjang penuh.
- **Penerapan saat checkout:** `checkout.ts` mengirim `items: [{ slug, subtotal }]`; endpoint `/api/coupons/validate` & `/api/coupons/best` menerima `items`; klien (`coupon-api.ts`, `cart-coupon.tsx`, `cart-view.tsx`) menyertakan rincian item. Server tetap **server-authoritative** (klien hanya memberi konteks).
- **Validasi form (`validateCouponForm`):** menambah aturan untuk field bundel — maks 50 slug, slug non-kosong ≤ 200 karakter, tanpa duplikat, `minItems` bilangan bulat ≥ 0; pesan error ditampilkan di form admin.
- **Tes:** `test:bundle` diperluas (9 → **20**) — `computeEligibleSubtotal`, diskon eligible vs full, `minSpend` basis, & validasi form bundel.

**Sisa manual (owner):** buat kupon bundel di `/admin/coupons` (isi slug produk + min item) lalu uji di keranjang — pastikan diskon hanya memberi efek pada item syarat.

---

## 🔐 SESI INI — Optimistic Concurrency `version`/`expectedVersion` (`ADM-11`) — SELESAI (kode, 2026-10-27)

**Status: ✅ SELESAI (kode).** Commit `ad30c0e`. Menutup `ADM-11` (tidak ada optimistic concurrency → dua admin saling menimpa). Gate: `test:optimistic-lock` (**15**) · `test:admin-slug` (**7**) · unit **932/932** · `tsc` ✅ · ESLint ✅ · `build` ✅ (203 halaman).

- **Masalah lama:** settings, content, produk, dan proyek disimpan dengan `set(..., { merge: true })`; form admin memuat data sekali → tab lama dapat menimpa perubahan tab baru tanpa peringatan.
- **Perbaikan:** setiap dokumen menyimpan field `version` (token unik, `newVersionToken()` = `crypto.randomUUID`). Klien mengirim `expectedVersion` (versi yang dimuat terakhir); server menulis dalam **transaksi Firestore** (`writeVersioned`) — baca → cek versi → tulis versi baru — dan menolak bila versi sudah berubah → `VersionConflictError` → HTTP **409** `{ code: "version_conflict", currentVersion }`.
- **Kompatibel mundur:** `expectedVersion` absen/`null` = TANPA pemeriksaan → impor backup, seed, dan pemanggil lama tetap boleh menulis.
- **Server:** `readSiteSettingsDoc()`/`readSiteContentDoc()` + `saveSiteSettings`/`saveSiteContent` ber-versi; `saveProduct`/`saveProject` menerima `opts.expectedVersion`; GET admin mengembalikan `version`. Route `settings/content/products/projects` menangkap `VersionConflictError` → 409.
- **Klien:** `admin-api.ts`/`admin-content-api.ts` mengirim `expectedVersion` & mengembalikan `version`; form settings (kontak/seo/notifikasi/lanjutan), `use-site-content.ts`, dan manager produk/proyek (`editingVersion`) menyimpan versi dari fetch dan mengirim balik saat simpan.
- **Helper murni:** `src/lib/optimistic-lock-pure.ts` (`checkOptimisticVersion`, `readVersion`, `normalizeExpectedVersion`, `newVersionToken`, `VersionConflictError`) + `src/lib/optimistic-lock.ts` (`writeVersioned` via `db.runTransaction`).
- **Tes:** `scripts/optimistic-lock.test.ts` (`test:optimistic-lock`, 15) — logika murni + wiring; `test:admin-slug` diperbarui mengikuti kode baru (tetap menguji intent ADM-28 create atomik + 409).

**Sisa manual (owner):** uji dua-tab admin — buka dokumen yang sama di dua tab, simpan di tab A lalu tab B; tab B harus menerima 409 dan diminta muat ulang (tidak menimpa).

---

## 🧪 SESI SEBELUMNYA — Matrix Otorisasi Route Admin (`ADM-26`) — SELESAI (kode, 2026-10-27)

**Status: ✅ SELESAI (kode).** Commit `47627cf`. Menutup `ADM-26` (tidak ada test otorisasi/matrix route admin). Gate: `test:admin-authz` (**58**) · unit **917/917** · `tsc` ✅ · ESLint ✅ · `build` ✅.

- **Masalah lama:** audit menemukan regresi keamanan paling berbahaya (route admin tanpa guard, aksi sensitif tanpa re-auth) **tidak bisa tertangkap CI**; belum ada matrix route → role.
- **Sweep menyeluruh:** `scripts/admin-authz.test.ts` men-enumerasi **SEMUA** `src/app/api/admin/**/route.ts` (**43 route**) & memverifikasi **setiap** handler HTTP (GET/POST/PUT/PATCH/DELETE) mengimpor `@/lib/admin-guard` dan memanggil guard otorisasi. **Route admin baru tanpa guard → tes GAGAL.**
- **Matrix route → role:** rute OWNER-only diuji per-handler + penjaga anti-downgrade — `backup` (GET/POST `requireFreshOwner`), `backup/snapshots` (GET `requireOwner`, POST `requireFreshOwner`), `backup/snapshots/[jobId]` (GET/POST `requireOwner`), `admins` (POST/DELETE `requireFreshOwner`); handler OWNER **tidak boleh** memakai guard ADMIN biasa.
- **Re-auth matrix:** aksi sensitif wajib guard fresh — broadcast POST, orders POST/DELETE, backup GET/POST, mulai restore, kelola admin.
- **Exception terdokumentasi & ditest tidak-usang:** `DELETE /api/admin/session` (logout) sengaja tanpa guard agar tetap jalan saat token kedaluwarsa; hanya mencabut sesi identitas terverifikasi (`resolveLogoutIdentity`).
- **Tes:** `scripts/admin-authz.test.ts` (`test:admin-authz`, 58). **Tidak menduplikasi** uji yang sudah ada: planImport (`test:backup`), JSON-LD (`test:seo-schema`), CSV injection (`test:csv`), revoke sesi/RBAC (`test:admin-security`).
- **Di luar cakupan (backlog):** E2E ber-kredensial/staging + popup re-auth Google di browser. Increment ini menutup celah "route tanpa guard lolos CI" tanpa infrastruktur E2E.

**Sisa manual (owner):** tidak ada (uji statis otomatis). Opsional: jalankan E2E emulator (`test:admin-auth-e2e`) di lingkungan dengan Firebase Emulator.

---

## 🔒 SESI SEBELUMNYA — Reservasi Slug Atomik Produk/Proyek (`ADM-28`) — SELESAI (kode, 2026-10-27)

**Status: ✅ SELESAI (kode).** Commit `0cfd57d`. Menutup `ADM-28` (race slug produk/proyek). Gate: `test:admin-slug` (**7**) · unit **846/846** · `tsc` ✅ · ESLint ✅ · `build` ✅.

- **Masalah lama:** POST `/api/admin/products` & `/api/admin/projects` membuat/memperbarui dengan `set(..., { merge: true })` tanpa memeriksa ketersediaan slug di jalur create → dua admin/tab yang membuat slug sama bisa saling menimpa.
- **Perbaikan (create vs update):** `saveProduct`/`saveProject` menerima `opts.create`; saat create dipakai `ref.create(payload)` **atomik** Firestore — gagal bila dokumen sudah ada → `SlugTakenError` → route membalas **409** `{ code: "slug_taken" }`. Pembaruan tetap `set(..., { merge: true })` (backward-compatible).
- **Intent dari klien:** `admin-api.ts` mengirim `create: true` bila UI `isNew`; manager produk/proyek meneruskan `{ create: isNew }`. Server tetap otoritatif (hanya mempercayai `create` sebagai niat, bukan izin).
- **Helper murni:** `src/lib/slug-reserve-pure.ts` — `isAlreadyExistsError` (kode `6` / `"already-exists"` / `"ALREADY_EXISTS"`, termasuk lewat `cause`) + kelas `SlugTakenError`. Fallback: verifikasi eksistensi dokumen bila kode error tak dikenali (agar gangguan jaringan tak salah dilaporkan sebagai slug bentrok).
- **Tes:** `scripts/admin-slug.test.ts` (`test:admin-slug`, 7) — logika murni + wiring (create atomik, 409, intent klien).

**Catatan:** `expectedVersion`/optimistic concurrency tetap **di luar cakupan** ADM-28 (dilacak sebagai `ADM-11` — lebih besar & lintas-modul).

**Sisa manual (owner):** buat produk/proyek baru dengan slug yang sudah ada → pastikan server menolak (409) alih-alih menimpa.

---

## 📨 SESI SEBELUMNYA — Broadcast Email: Cursor Batch Anti-Duplikat (`ADM-18`) — SELESAI (kode, 2026-10-27)

**Status: ✅ SELESAI (kode).** Commit `627197a`. Menutup `ADM-18` (broadcast tanpa cursor batch → risiko email ganda). Gate: `test:broadcast-batch` (**13**) · unit **859/859** · `tsc` ✅ · ESLint ✅ · `build` ✅.

- **Masalah lama:** `sendBroadcast` memotong daftar ke 200 penerima sendiri; bila segmen >200, admin harus "kirim ulang ke segmen yang sama" → **penerima yang sudah terkirim menerima lagi** (duplikat + reputasi domain rusak).
- **Perbaikan (cursor batch berbasis email):** segmen dipecah jadi batch ≤ `BROADCAST_MAX_PER_RUN` (200). Batch berikutnya **hanya berisi email `> kursor`**, jadi penerima yang sudah diproses tak pernah dikirim ulang (monoton). Helper murni `src/lib/broadcast-batch-pure.ts` (`nextBroadcastBatch`, `normalizeBroadcastCursor`).
- **Alur:** `resolveSegmentEmails` mengurutkan email naik (kursor stabil) → route memilih jendela via `nextBroadcastBatch` & mengembalikan `cursor`/`done`/`remaining`/`total` → UI menyimpan kursor, memakai **key idempotency baru per batch**, dan menampilkan tombol **“Lanjutkan (sisa N)”** yang tidak mengirim ulang. Jika batch gagal, kursor **tidak** maju → retry memakai key & kursor sama (aman). `email-broadcast` tak lagi memotong daftar sendiri.
- **Kuota & rate-limit:** kuota harian direservasi **per batch** (`chunk.batch.length`); kelanjutan memakai bucket rate-limit terpisah (`broadcast-continue`, limit lebih longgar) karena tiap batch tetap dibatasi kursor + kuota.
- **Tes:** `scripts/broadcast-batch.test.ts` (`test:broadcast-batch`, 13) — logika murni (kursor, lanjutan tanpa tumpang tindih, penerima baru tak dikirim ulang, daftar tak terurut) + wiring.
- **Di luar cakupan (backlog):** queue/background job penuh + status per penerima (retry otomatis server-side). Increment ini menutup risiko utama tanpa infrastruktur queue.

**Sisa manual (owner):** buat segmen >200 penerima di `/admin/broadcast`, kirim, lalu tekan “Lanjutkan” → pastikan penerima batch pertama tidak menerima email kedua kali.

---

## 🛡️ SESI SEBELUMNYA — Audit Dashboard Admin (2026-10-21/24) — P0 + P1B/P1C/P1D SELESAI KODE; ADM-12 ✅; P1E E2E EMULATOR ✅; SISA P1 & P2–P3 TERBUKA

**Status: ✅ Audit selesai; ✅ P0 (ADM-01/02); 🟡 P1A (ADM-06 ✅, ADM-05/07 sebagian); ✅ P1B (ADM-04 revoke logout); ✅ P1C kode (ADM-03/04/08/12 + re-auth); 🟡 P1D kode (ADM-09/13 ✅, ADM-05/07 sebagian); ✅ ADM-12 UI+job restore/worker `6f8bba1`; ✅ P1E E2E auth Firebase Emulator 9/9; ⏳ sisa P1 (CSP/kuota) + staging/produksi + P2–P3.** Dokumen:
[`docs/2026-10-21-audit-dashboard-admin.md`](docs/2026-10-21-audit-dashboard-admin.md).

- **Cakupan:** 33 halaman admin, 36 route API admin, 80 komponen admin; auth/sesi,
  users/orders/leads/audit/content/projects/media/backup/broadcast/settings,
  UX/a11y, performa, test, docs/ops.
- **Baseline (sebelum P0):** build produksi ✅ (161 halaman statis), lint ✅,
  593 unit test ✅, 13 test admin ✅; probe `/admin` → 307,
  `/api/admin/me` → 401; Firestore rules deny-all ✅.
- **Temuan:** 28 gap — **2 kritis** (ADM-01 restore backup melewati OWNER-only;
  ADM-02 stored XSS JSON-LD ulasan), **3 tinggi** (satu role, sesi tak bisa
  dicabut, daftar user full-scan/100 cap), 16 sedang, 7 rendah.
- **Harness (sebelum perbaikan):** `planImport` menerima baris
  `admins/attacker@example.com` (dipaksa aktif) → eskalasi terbukti;
  `JSON.stringify` JSON-LD mempertahankan `</script>` mentah → XSS terbukti.
- **P0 diperbaiki (commit `a36bf53`):** ADM-01 → restore `admins` hanya OWNER
  (403 untuk non-OWNER; `planImport` fail-closed); ADM-02 → serializer JSON-LD
  men-escape `</script>`/U+2028/U+2029 + `maskBuyerName` di API & JSON-LD.
  Gate: `test:backup` 18 ✅ · `test:seo-schema` 20 ✅ · `test:unit` 600 ✅ ·
  lint ✅ · build 161 halaman ✅.
- **P1A diperbaiki (commit `69d35b5`):** **ADM-06 ✅** util CSV bersama
  (`src/lib/csv.ts`) menetralkan formula injection dan dipakai semua ekspor admin;
  **ADM-05 🟡** XFO `DENY`, CSP minimal (`frame-ancestors`/`base-uri`/`object-src`),
  dan HSTS produksi; **ADM-07 🟡** rate-limit broadcast/email test + `testEmail`
  hanya admin aktif. Gate: `test:csv` 3 ✅ · `test:unit` 603 ✅ · lint ✅ ·
  build 161 halaman ✅ · E2E header 1/1 ✅.
- **P1B diperbaiki (commit `f8a7950`):** **ADM-04 🟡** logout admin mencabut
  refresh token (`revokeRefreshTokens`) setelah verifikasi Bearer/cookie,
  sehingga cookie & ID token lama ditolak di semua perangkat; cookie tetap
  dihapus, label UI menjadi “Keluar (semua perangkat)”. Gate:
  `test:admin-session` 1 ✅ · `test:unit` 604 ✅ · lint ✅ · build 161 halaman ✅ ·
  E2E `admin-session` + `security-headers` 2/2 ✅.
- **P1C selesai kode (2026-10-22, `885831c`):** **ADM-03 ✅** model 2 tier `OWNER`/`ADMIN`
  — `/api/admin/me` mengekspos role, menu/palette/pengaturan menyembunyikan
  backup, backup + ekspor PII massal + mutasi admin ditegakkan di server;
  **ADM-04 ✅** absolute timeout 12 jam (`auth_time` + cookie
  `__admin_login` bertanda tangan), idle 60 menit (refresh 5 menit/tick 30
  detik), re-auth Google 10 menit untuk aksi sensitif; **ADM-08 ✅** hapus user
  dinonaktifkan (405), UI hanya blokir; **ADM-12 🟡 saat itu** backup OWNER-only +
  fresh auth + merge-only; ✅ dilanjutkan 2026-10-24 (`6f8bba1`) dengan UI
  snapshot + job restore/worker. Gate:
  `test:admin-security` 10 ✅ · `test:nav` 9 ✅ · `test:admin-session` 1 ✅ ·
  `test:unit` 615 ✅ · lint ✅ · build 161 halaman ✅ · E2E
  `admin-session` + `security-headers` 2/2 ✅.
- **P1D selesai sebagian (2026-10-22, `72bd482`):** **ADM-09 ✅** hapus order
  tunggal/massal memakai satu transaksi Firestore (order + kuota kupon);
  **ADM-13 ✅** audit lead/proyek/konten/media/login/logout/email test + label +
  Sentry saat audit gagal; **ADM-07 🟡** idempotency broadcast + guard kuota
  `BROADCAST_DAILY_QUOTA` (alarm 80%) + rate-limit destruktif per uid + alarm
  batas backup; **ADM-05 🟡** CSP penuh report-only (enforced minimal tetap);
  **ADM-12 🟡** snapshot chunk <700 KiB + manifest + impor `WriteBatch`.
  Gate: `tsc` ✅ · lint ✅ · `test:admin-p1` 9 ✅ · `test:unit` 624 ✅ ·
  build 161 halaman ✅ · E2E `admin-session` + `security-headers` 2/2 ✅.
- **P1E E2E auth emulator ✅ (2026-10-23, `73a8609`; suite kini 9/9):** harness Firebase
  Emulator Auth/Firestore + seed fail-closed `owner/admin/user@lktech.test`;
  `npm run test:e2e:auth` — 401 tanpa token, 403 user biasa, ADMIN +
  OWNER-only 403, OWNER gate 400, cookie `/admin`, absolute timeout, idle
  expiry, logout revoke. Smoke publik mengecualikan `e2e/auth/**` (`5b6af93`).
  Gate saat P1E: `tsc` ✅ · lint ✅ · `test:unit` 630 ✅ · build 150/150 halaman statis ✅ ·
  E2E publik 24/24 ✅ · auth E2E 7/7 ✅.
- **ADM-12 selesai kode (2026-10-24, `6f8bba1`):** UI `/admin/settings/backup`
  menampilkan snapshot + status lengkap/terpotong, restore OWNER-only dengan
  re-auth, job `_backup_restore_jobs` bercheckpoint, lock, progres, pre-snapshot
  termasuk `settings/site`, dan worker cron `/api/cron/backup-restore` tiap 10
  menit (fail-closed `CRON_SECRET`). Restore tetap merge-only. Gate: `tsc` ✅ ·
  lint ✅ · `test:backup` 25 ✅ · `test:unit` 637 ✅ · build bersih 161/161 ✅ ·
  E2E publik 24/24 ✅ · auth E2E **9/9** (termasuk restore nyata produk di
  emulator) ✅.
- **Sisa P1:** enforce CSP setelah nonce/hash + verifikasi origin (ADM-05),
  angka kuota backup provider (ADM-07), dan verifikasi staging/produksi + popup
  re-auth Google. ADM-12 tersisa uji volume produksi/pagination penuh, bukan UI.
- **Belum dijalankan:** E2E admin terhadap project staging/produksi nyata,
  popup re-auth Google di browser, axe/Lighthouse admin, uji volume produksi,
  dan eksploitasi ke Firestore produksi. WebKit masih tertunda. E2E emulator
  **bukan** klaim verifikasi Google/produksi.
- **Berikutnya:** ulangi E2E di staging/produksi + popup Google, lalu tutup
  sisa P1, disusul P2/P3. **Dokumen & status P0/P1A/P1B/P1C/P1D/P1E sudah
  di-commit**; update setiap batch.

---

## ⏰ SESI INI — Optimasi Cache Firestore: Hemat Kuota Baca (`unstable_cache` + `revalidateTag`) — SELESAI (kode)

**Status: ✅ SELESAI.** Dokumen: [`docs/2026-10-14-optimasi-cache-firestore.md`](docs/2026-10-14-optimasi-cache-firestore.md).

Melanjutkan perbaikan build admin. Kuota baca Firestore (Spark: 50K/hari) boros karena pembaca publik dipanggil di SETIAP halaman (root layout) → saat build ≈72 halaman × (`settings`+`content`+koleksi) read.

- **`unstable_cache`** (model lama — proyek TIDAK memakai `cacheComponents`) untuk `getSiteSettings`, `getSiteContent`, `getArticles`, `getProducts`, `getProjects`, `listPublicPromos`.
- **`revalidateTag`** (WAJIB bentuk 2-argumen `{ expire: 0 }` di Next 16) di SEMUA route mutasi admin — `revalidatePath` saja TIDAK membatalkan data cache.
- Reader **mentah** (`readSiteSettings`/`readSiteContent`) untuk route GET admin agar selalu segar.
- Cache memori TTL 120s untuk `getSalesAnalytics` + invalidasi saat order berubah.
- Tag terpusat `src/lib/cache-tags.ts`; guard regresi `test:cache-wiring` (4).

**Gate:** `tsc` ✅ · lint ✅ · `test:cache-wiring` ✅ · `npm run build` ✅ (uji tanpa kredensial → 0 read).

---

## ⏰ SESI SEBELUMNYA — Perbaikan Build Gagal: `/admin` Ter-prerender + Query Firestore Tanpa Pengaman — SELESAI (kode)

**Status: ✅ SELESAI.** Dokumen: [`docs/2026-10-14-perbaikan-build-admin-prerender.md`](docs/2026-10-14-perbaikan-build-admin-prerender.md).

Deploy Vercel gagal (`8 RESOURCE_EXHAUSTED: Quota exceeded` saat build). **Dua akar masalah:**

- **`/admin` ikut di-prerender.** Dashboard auth-gated dicoba dijadikan statis →
  saat build Next menjalankan `BusinessHealth` (server) yang query Firestore.
  Perbaikan: `export const dynamic = "force-dynamic"` di
  `src/app/admin/(dashboard)/layout.tsx` (menutup seluruh area dashboard).
- **`getSalesAnalytics()` satu-satunya pembacaan Firestore TANPA `try/catch`.**
  Modul lain (`settings`, `site-content`, `articles`, `analytics-daily`) semua
  fail-safe. Perbaikan: helper `buildEmptyAnalytics()` + bungkus query `orders`
  dengan `try/catch` → kegagalan Firestore tak lagi menjatuhkan pemanggil.

**Bukti:** `npm run build` kini **sukses meski kuota habis**; `/admin` muncul
sebagai **ƒ Dynamic** (bukan static); tak ada lagi `Error occurred prerendering
page "/admin"`. Gate: `tsc` ✅ · `eslint` ✅.

---

## ⏰ SESI SEBELUMNYA — Upgrade Navbar Bertingkat (Dropdown & Akordeon) — SELESAI (kode)

**Status: ✅ SELESAI.** Dokumen: [`docs/2026-10-14-upgrade-navbar-bertingkat.md`](docs/2026-10-14-upgrade-navbar-bertingkat.md).

Melanjutkan pekerjaan navbar yang **terhenti di sesi sebelumnya** (belum di-commit).

- **Sumber menu terpusat** `src/lib/nav.ts` (murni): `buildNavMenu(isLanding, SERVICES)`
  + `isActiveHref()`. Navbar tak lagi memakai `NAV_LINKS` (dihapus dari `content.ts`).
- **Menu bertingkat:** `Layanan ▾` (dari `SERVICES`) & `Harga ▾` (Paket/Promo/FAQ).
  Baris desktop 9 → 7 item + CTA "Konsultasi".
- **Desktop:** dropdown via hover **& fokus** (keyboard-accessible),
  `aria-haspopup`/`aria-expanded`, panah berputar, rute aktif disorot.
- **Mobile:** akordeon (`grid-rows-[0fr]→[1fr]`) + `aria-expanded`.
- **Bug diperbaiki:** tautan **"Semua Layanan" ganda** di menu mobile (komponen
  menambah sendiri padahal sudah ada di `children`) → kini satu sumber saja.
- **`/tentang` dirapikan:** tambah `src/app/tentang/layout.tsx` (Navbar + Footer) —
  sebelumnya halaman Tentang **tanpa navbar/footer**.
- **Berkas baru:** `src/lib/nav.ts`, `scripts/nav-menu.test.ts` (**6** test),
  `e2e/nav.spec.ts` (smoke dropdown desktop + akordeon mobile), `src/app/tentang/layout.tsx`.
- **Berkas diubah:** `src/components/sections/navbar.tsx`, `src/lib/content.ts`
  (hapus `NAV_LINKS`), `package.json` (`test:nav-menu`), `tsconfig.json`,
  `.github/workflows/ci.yml` (jalankan `test:nav-menu`).
- **Gate:** `tsc` ✅ · `eslint` ✅ · `test:nav-menu` ✅ (6) · `build` (uji pemilik).

**Sisa manual (pemilik):** uji browser desktop (hover/Tab dropdown) & mobile (akordeon).

---

## ⏰ SESI SEBELUMNYA — Cron Otomatis (A1) — AKTIF & TERVERIFIKASI LIVE

**Status: ✅ SELESAI.** 5 endpoint cron yang sebelumnya mati (503) kini berjalan otomatis.

- **Akar masalah:** `CRON_SECRET` tak pernah diisi di Vercel → **semua** endpoint
  `/api/cron/*` fail-closed (503). Fitur yang sudah dibangun (kedaluwarsa order,
  pengingat keranjang, laporan mingguan, alert wishlist, revalidate blog) **diam-diam mati**.
- **Penjadwal:** `.github/workflows/cron.yml` — GitHub Actions (repo **publik** = gratis).
  Vercel Cron bawaan butuh plan Pro → dihindari. Satu workflow, tiap step digerbangi
  `github.event.schedule`; memakai header `Authorization: Bearer` (bukan query token).
  - `expire-orders` tiap jam · `articles` tiap jam (geser 15 mnt) ·
    `cart-reminders` tiap 3 jam · `wishlist-alerts` harian · `weekly-report` Senin 08:00 WIB.
  - Dukungan `workflow_dispatch` (target pilihan) untuk uji manual.
- **Secret:** `CRON_SECRET` diisi di Vercel (Production) **dan** GitHub repo secret
  (`gh secret set CRON_SECRET`). Keduanya harus sama.
- **Bug ditemukan & diperbaiki:** `wishlist-alerts` mengembalikan **500** saat dijalankan —
  `toProductState` menulis `stock: undefined` ke Firestore (ditolak). Kini `stock` hanya
  disertakan bila angka. Test `test:wishlist` 9 → **10**.
- **Bukti live (semua HTTP 200):**
  - `expire-orders` → `{ok:true, scanned:4, expired:4}` (membersihkan 4 order macet).
  - `articles` → `{ok:true, due:0, revalidated:3}`.
  - `cart-reminders` → `{ok:true, scanned:0}`.
  - `wishlist-alerts` → `{ok:true, productsScanned:7}`.
  - `weekly-report` → `{ok:true, email:{ok:true}, revenue:649000}` (email benar-benar terkirim).
  - Workflow GH Actions manual run → **success**.

**Commit:** `36c79c6` (workflow + `.nvmrc`) · `078186e` (fix wishlist).

**Sisa manual (pemilik):** tidak ada — jadwal berjalan otomatis. Simpan salinan
`CRON_SECRET` bila perlu memanggil endpoint manual.

---

## 📱 SESI INI — PWA (Installable, Cache, Offline) — Selesai (kode)

**Status: ✅ SELESAI.** Dokumen: [`docs/2026-10-13-pwa.md`](docs/2026-10-13-pwa.md). Tema 3.5 roadmap.

- **Manifest** `src/app/manifest.ts` — `name`, `short_name`, `start_url: "/"`,
  `display: "standalone"`, `theme_color`, ikon 192/512 + maskable, shortcuts (Produk/Kontak).
- **Service worker vanilla** `public/sw.js` (tanpa dependensi): precache terbatas;
  navigasi **network-first → cache → `/offline`**; aset statik **stale-while-revalidate**;
  **lewati** `/api`, `/admin`, `/unduhan`/`/keranjang`/`/akun`, non-GET.
- **Halaman `/offline`** statik (`noindex`) + tombol "Coba lagi" (klien) + link Produk.
- **Ikon** `public/icons/*` (dari logo) — URL stabil untuk manifest.
- **Registrasi** `src/components/pwa-register.tsx` (mount di root layout; produksi saja).
- **Konfig:** `next.config.ts` (`/sw.js` `no-store` + `Service-Worker-Allowed`),
  `robots.ts` (`disallow: /offline`), layout (`appleWebApp`).
- **Test baru** `test:pwa` (**7**) — versi cache sinkron, bentuk manifest, bypass, dll. Masuk CI.
- **Gate:** `tsc` ✅ · `eslint` ✅ · `test:pwa` ✅ · `build` ✅ (188 halaman; `/manifest.webmanifest` & `/offline` terdaftar).

**Web Push: DITUNDA** (butuh kunci VAPID + backend langganan). SW sudah jadi titik masuknya.

**Sisa manual (pemilik):** DevTools → Application (SW aktif, manifest installable); uji offline (matikan jaringan → `/offline`).

---

**Status: ✅ SELESAI (kode) — INISIATIF SEO & KONTEN MESIN (S0–S7) TUNTAS.** Dokumen: [`docs/2026-10-12-seo-konten-mesin.md`](docs/2026-10-12-seo-konten-mesin.md) §13.

- **Gate penuh:** `tsc` ✅ · `eslint` global ✅ · **32 suite / 561 test** ✅ · `build` ✅ **125 halaman**.
- **Audit QA** pada output build: robots, sitemap, canonical, JSON-LD, noindex, internal
  linking — semua bersih; tak ada halaman yatim.
- **Temuan QA diperbaiki:** halaman kota (5 layanan × 1 kota) semula berbagi
  `localContext` → risiko near-duplicate. Kini **paragraf pembuka unik per
  layanan×kota** via `serviceCityIntro()` + `SERVICE_ANGLES` (teruji).
- **Rilis:** commit + push (Vercel auto-deploy).

**Sisa (LANGKAH MANUAL pemilik):** verifikasi GSC + submit sitemap ✅ (M1, 2026-10-14);
(opsional) env GA4/GSC; pantau 2–4 minggu, validasi Rich Results Test.

**Inisiatif berikutnya (kandidat):** Multi-bahasa, Web Push (VAPID), Webhook Resend, langkah manual pemilik.
**✅ Selesai sesi ini:** agregasi harian analitik (`analytics_daily`), E2E Playwright + CI, anti-enumeration kupon (KP-M4).

---

## ✅ SESI SEBELUMNYA — SEO & Konten Mesin FASE S6 (SELESAI)

**Status: ✅ SELESAI (kode, S6).** Dokumen: [`docs/2026-10-12-seo-konten-mesin.md`](docs/2026-10-12-seo-konten-mesin.md) §11.

Observability & data (fail-safe, opsional).

- **GA4** — komponen `GoogleAnalytics` (aktif hanya bila `NEXT_PUBLIC_GA_ID` diisi).
- **Search Console API** — `src/lib/search-console.ts` (JWT RS256 manual via `node:crypto`,
  tanpa dependensi baru) + endpoint **`/api/admin/seo`**.
- **Panel `/admin/seo`** — rentang 7/28/90 hari, ringkasan klik/impresi/CTR, tabel query &
  halaman teratas. Bila belum dikonfigurasi → **panduan setup** (bukan error).
- **Menu "SEO"** di grup utama admin (dekat Analitik).
- **`.env.example`** — `NEXT_PUBLIC_GA_ID`, `GSC_SERVICE_ACCOUNT`, `GSC_SITE_URL`, dan (fase D6) `GA4_SERVICE_ACCOUNT`, `GA4_PROPERTY_ID`, `GA4_CONVERSION_EVENTS`.
- **Panel GA4 (fase D6)** — `src/lib/ga4.ts` (GA4 Data API read-only, kredensial terpisah) + endpoint
  **`/api/admin/seo/ga4`** + panel di `/admin/seo`. Sumber terpisah dari GSC; maks 3 event konversi;
  hanya agregat tanpa PII. Test `test:ga4` (**14**).
- **Observabilitas + feature flag (fase D7)** — `src/lib/seo-observability*.ts` (metrik per provider
  in-memory: sukses/gagal, kode error, quota, latency; tanpa data sensitif) + endpoint
  **`/api/admin/seo/observability`**; `src/lib/seo-flags*.ts` + env `SEO_DISABLED_FEATURES`
  (kill switch `gsc`/`audit`/`ga4`, default aktif; nonaktif → 503 `seo_feature_disabled`).
  Test `test:seo-ops` (**5**).
- **QA metadata (fase D7)** — `scripts/seo-metadata.test.ts` memeriksa canonical/robots/JSON-LD
  pada sampel rute statis & dinamis memakai aturan audit yang sama. Test `test:seo-metadata` (**20**).
- **Test** `test:search-console` (**9**).

**Verifikasi:** GA4 tak render tanpa env (fail-safe); `/admin/seo` & `/api/admin/seo` terdaftar.

**Gate:** `tsc` ✅ · `eslint` ✅ · semua `test:*` ✅ · `build` ✅ (124 halaman).

**Sisa:** fase **S7** (QA & rilis).

---

## ✅ SESI SEBELUMNYA — SEO & Konten Mesin FASE S5 (SELESAI)

**Status: ✅ SELESAI (kode, S5).** Dokumen: [`docs/2026-10-12-seo-konten-mesin.md`](docs/2026-10-12-seo-konten-mesin.md) §10.

Programmatic SEO — layanan × kota (anti-doorway).

- **Route baru `/layanan/[slug]/[kota]`** — 8 kota terkurasi × 5 layanan = **40 halaman**.
- **Data kota terkurasi `src/lib/locations.ts`** dengan konten UNIK per kota
  (`localContext`, `industries`, `whyLocal`, `localFaqs`) — bukan template ganti nama.
- **Guard kualitas teruji** (`test:locations`): konten wajib terisi & **tak duplikat**;
  `dynamicParams=false` → kombinasi tak dikenal = 404 (tak jadi halaman tipis).
- **SEO**: `generateMetadata` unik, JSON-LD `Service`+`Breadcrumb`+`FAQPage` lokal,
  internal linking (kota↔layanan↔kota sekitar), masuk sitemap (prioritas 0.6).
- **`build` 81 → 124 halaman.**

**Verifikasi nyata:** 40 file HTML kota ter-generate dengan JSON-LD & konten unik.

**Gate:** `tsc` ✅ · `eslint` ✅ · semua `test:*` ✅ · `build` ✅ (124 halaman).

**Sisa:** fase **S6** (GSC/GA4) & **S7** (QA).

---

## ✅ SESI SEBELUMNYA — SEO & Konten Mesin FASE S4 (SELESAI)

**Status: ✅ SELESAI (kode, S4).** Dokumen: [`docs/2026-10-12-seo-konten-mesin.md`](docs/2026-10-12-seo-konten-mesin.md) §9.

Internal linking & hub.

- **Hub baru `/blog/kategori`** (indeks semua kategori + jumlah artikel) & **`/blog/tag`**
  (indeks semua tag + jumlah) — `CollectionPage` + `ItemList` + `BreadcrumbList`, masuk
  sitemap, **Static**.
- **Internal linking dua arah**: `/layanan/[slug]` dapat section **"Artikel terkait"**
  (dari kategori terpetakan); `/blog` menaut ke hub kategori/tag.
- **Fix bug** `CATEGORY_SERVICE["Teknologi"]` (`pengembangan-aplikasi` → `aplikasi-mobile`)
  + helper baru `categoriesForService()`.
- **Test** `test:blog` 174→**175**.

**Verifikasi nyata:** HTML build memuat `CollectionPage`/`ItemList`/`Breadcrumb` (hub) &
"Artikel terkait" (layanan).

**Gate:** `tsc` ✅ · `eslint` ✅ · semua `test:*` ✅ · `build` ✅ (81 halaman).

**Sisa:** fase **S5–S7**.

---

## ✅ SESI SEBELUMNYA — SEO & Konten Mesin FASE S3 (SELESAI)

**Status: ✅ SELESAI (kode, S3).** Dokumen: [`docs/2026-10-12-seo-konten-mesin.md`](docs/2026-10-12-seo-konten-mesin.md) §8.

Structured data lanjutan.

- **`LocalBusiness`/`ProfessionalService`** globe lengkap: `geo`, `openingHoursSpecification`
  (Sen–Jum 09–17, Sab 09–13), `priceRange`, `contactPoint`, `hasMap`, `sameAs` (social).
- **`WebSite` + `SearchAction`** (sitelinks searchbox → `/blog?q=`).
- **`Product`**: `review` (dari ulasan `approved`), `priceValidUntil`, `sku`.
- **`BlogPosting`**: `author` Person + `publisher` logo + `mainEntityOfPage` WebPage.
- **DRY**: koordinat peta dipindah ke `site.ts` (`BUSINESS_GEO`) — dipakai kontak & JSON-LD.
- **Helper murni baru** di `structured-data-pure.ts`: `buildReviewNodes`,
  `buildOpeningHours`, `buildSearchAction`, `buildSameAs`, `priceValidUntil`.
- **Test** `test:seo-schema` 8→**15**.

**Verifikasi nyata:** HTML build memuat `SearchAction`, `OpeningHoursSpecification`,
`GeoCoordinates`, `hasMap`, `priceRange` (global); `priceValidUntil`/`sku`/`Offer` (produk).

**Gate:** `tsc` ✅ · `eslint` ✅ · semua `test:*` ✅ · `build` ✅ (81 halaman).

**Sisa:** fase **S4–S7**.

---

## ✅ SESI SEBELUMNYA — SEO & Konten Mesin FASE S2 (SELESAI)

**Status: ✅ SELESAI (kode, S2).** Dokumen: [`docs/2026-10-12-seo-konten-mesin.md`](docs/2026-10-12-seo-konten-mesin.md) §7.

Structured data: FAQ & Breadcrumb.

- **Modul murni `structured-data-pure.ts`** — `buildFaqPage` / `buildBreadcrumb` /
  `buildItemList` (strip HTML, skip entri kosong, `null` bila tak cukup).
- **Komponen `JsonLdScript`** — render satu/array node JSON-LD.
- **R2 — `FAQPage`** di beranda (`FAQS`), `/harga` (`PRICING_FAQS`), `/layanan` (list),
  `/layanan/[slug]` (`detail.faqs`).
- **R5 — `BreadcrumbList`** di `/layanan`, `/layanan/[slug]`, `/produk`,
  `/produk/[slug]`, `/portofolio`, `/kontak`, `/blog` (sisanya sudah ada).
- **Bonus** — `ItemList` di `/produk` & `/portofolio`; `Product.sku`; `Service`
  `hasOfferCatalog` (dari paket layanan).
- **Test** `test:seo-schema` (**8**).

**Verifikasi nyata:** HTML build memuat `FAQPage` (beranda/harga/layanan) &
`BreadcrumbList`/`OfferCatalog` sesuai halaman.

**Gate:** `tsc` ✅ · `eslint` ✅ · semua `test:*` ✅ · `build` ✅ (81 halaman).

**Sisa:** fase **S3–S7**.

---

## ✅ SESI SEBELUMNYA — SEO & Konten Mesin FASE S1 (SELESAI)

**Status: ✅ SELESAI (kode, S1).** Dokumen: [`docs/2026-10-12-seo-konten-mesin.md`](docs/2026-10-12-seo-konten-mesin.md) §6.

Perbaikan sinyal teknis SEO (dari audit riset):

- **R1 (kritis) — canonical root bocor.** `layout.tsx` tak lagi menetapkan
  `alternates.canonical: "/"` global (yang bocor ke halaman tanpa canonical). Setiap
  halaman publik sudah punya canonical absolut sendiri (diverifikasi).
- **R3 (kritis) — jalur not-found tanpa noindex.** `robots: noindex` ditambah pada
  not-found: layanan/[slug], produk/[slug], blog/[slug], blog/kategori/[category],
  blog/tag/[tag], portofolio/[slug].
- **R4 (kritis) — `/promo` tanpa cache.** `force-dynamic` → `revalidate = 120` (ISR).
  Build: `/promo` kini **Static (2m)**, bukan dynamic.
- **R8 — metadata duplikat** `produk/layout.tsx` dihapus.
- **R10 — `lastModified` sitemap** tak lagi `now`; pakai `SEO_CONTENT_UPDATED` (stabil).
- **R11 — RSS alternate global** di root layout.

**Gate:** `tsc` ✅ · `eslint` ✅ · semua `test:*` ✅ · `build` ✅ (81 halaman).

**Sisa:** fase **S2–S7** (FAQ/Breadcrumb schema → structured data lanjutan → internal
linking/hub → programmatic → GSC/GA4 → QA).

---

## ✅ SESI SEBELUMNYA — Polish Sistem Pengaturan FASE P0–P3 (SELESAI)

**Status: ✅ SELESAI (kode, P0/P1/P2/P3).** Dokumen: [`docs/2026-10-11-polish-pengaturan-gap.md`](docs/2026-10-11-polish-pengaturan-gap.md) §6–§9.

**Fase P3** (konsistensi, a11y, dedup) — sesi ini:
- **G20** — satu sumber sub-menu `SETTINGS_NAV`; `admin-nav.ts` membangun `children` darinya.
- **G21** — deskripsi nav "Keamanan" diluruskan.
- **G22** — label kartu ringkasan = judul halaman.
- **G23** — komponen form bersama **`settings-form-ui.tsx`** (`FormErrorBanner`, `SaveRow`, `fieldClass`, `Field`, `FormSection`).
- **G24** — overview: error state + tombol "Coba lagi" (bukan "memuat…" palsu).
- **G26** — slug tak dikenal → `notFound()`.
- **G27** — a11y: `sr-only`, `aria-label` per layanan, `aria-live`, **focus-trap `ConfirmDialog`**.
- **G28** — tombol uji disabled bila belum terkonfigurasi; cron/download/webhook sbg baris status.
- **G29** — backup dua tahap (pratinjau → dialog konfirmasi; tak bersamaan).
- **G30** — `/maintenance`: metadata dinamis, dimensi `<img>`, label "WIB".

**Fase P2**: G8 banner error + disable Simpan saat gagal load · G9 disable Simpan saat tak dirty · G10 `datetime-local` benar · G11 validasi klien per-field · G12 label sosial · G13 satu sumber status email · G14 target sentuh ≥44px · G25 info sistem nyata.
**Fase P1**: G6 gate admin server-side · G15 sumber tunggal "dibayar" · G16 `clampDays` · G17 `isDbAdmin` default-closed · G18 rate-limit ekspor · G19 validasi domain URL.
**Fase P0**: G1 SEO berdampak · G2/G3 backup aman · G4 batas+snapshot+dry-run · G5 email terverifikasi · G7 maintenance tak basi.

**Test baru/diperluas:** `test:backup` 8→**16**, `test:payment` 5→**8**, `test:seo` **4**, `test:trusted-url` **6**, `test:settings-form` **10**.
**Gate:** `tsc` ✅ · `eslint` ✅ · semua `test:*` ✅ · `build` ✅ (81 halaman).

**Sisa:** fase **P4** (QA & rilis) — uji browser manual, dokumentasi, commit.
**Sisa manual:** uji browser (form validasi, ETA tak bergeser, banner gagal-load, cookie ngawur, metrik bayar, rate-limit ekspor, dialog backup, Tab terperangkap, maintenance dinamis).

---

## 📝 SESI SEBELUMNYA — Audit Polish Sistem Pengaturan (Catatan Gap)

**Status: 📝 CATATAN GAP.** Dokumen: [`docs/2026-10-11-polish-pengaturan-gap.md`](docs/2026-10-11-polish-pengaturan-gap.md).

Audit menyeluruh (UI + backend) atas sistem Pengaturan menemukan **~30 gap**
(7 kritis, 12 sedang, 11 rendah). **Temuan terverifikasi** (baca kode + grep).
7 kritis: G1 SEO tak berpengaruh · G2/G3 restore backup admin berbahaya · G4 restore
destruktif tanpa batas · G5 `email_verified` tak dicek · G6 gate proxy lemah · G7
maintenance basi. Rencana fase **P0–P4** ada di dokumen. (P0 kini selesai ✅.)

---

## ✅ SESI SEBELUMNYA — Sistem Pengaturan Super Proper & Terintegrasi (S0–S9, SELESAI)

**Status: ✅ SELESAI (kode).** Dokumen: [`docs/2026-10-11-perencanaan-pengaturan.md`](docs/2026-10-11-perencanaan-pengaturan.md).

Menu **Pengaturan** di-upgrade dari **satu halaman** → **pusat pengaturan ber-submenu**
(accordion generik di sidebar), 9 halaman (induk ringkasan + 8 anak), semuanya berfungsi
nyata & terintegrasi.

- **S1 — Submenu generik:** `AdminNavItem.children` + logika murni `admin-nav-pure`
  + hook `use-nav-accordion` + `sidebar-accordion-item` (accordion expanded, popover rail,
  auto-buka, a11y); command palette & judul header ikut mencakup anak.
- **S2 — Kerangka:** `SettingsShell` + `settings-nav` + 9 route (`/admin/settings/*`).
- **S3 — Kontak & Identitas + Notifikasi:** migrasi + brand/tagline + uji kirim email.
- **S4 — Keamanan & Akses + Kelola Admin:** koleksi `admins`, `requireAdmin` (env OR DB),
  `requireOwner`, API `/api/admin/admins` + audit; **OWNER `lupyariestaa@gmail.com` abadi**.
- **S5 — Integrasi + Pembayaran:** `/api/admin/integrations` (+ `…/test` **PING** Mayar/
  Cloudinary/Upstash; Resend uji email); metrik Mayar (`/api/admin/payments/metrics`).
- **S6 — SEO + Maintenance + Lanjutan:** meta default & Search Console; **mode pemeliharaan
  + halaman publik `/maintenance`** (via `proxy.ts`); bersihkan cache; info sistem.
- **S7 — Backup & Restore (pilih data):** ekspor/impor per-sumber, validasi murni, audit.
- **S8 — Ringkasan induk** + audit.
- **S9 — QA & rilis.**
- **Test baru:** `test:nav` (8), `test:backup` (8), `test:payment` (5).
- **Gate:** `tsc` ✅ · `eslint` ✅ · semua `test:*` ✅ (**496** test) · `build` ✅.

**Sisa manual:** publish ulang Firestore Rules (koleksi `admins`); uji browser (submenu,
kelola admin, PING integrasi, backup, maintenance).

---

## 📝 SESI SEBELUMNYA — Perencanaan Sistem Pengaturan Super Proper

---

## ✅ SESI SEBELUMNYA — Upgrade UI/UX Form Kupon (Halaman Khusus)

---

## ✅ SESI SEBELUMNYA — Upgrade UI/UX Form Kupon (Halaman Khusus)

**Status: ✅ SELESAI (kode).** Dokumen: [`docs/2026-10-11-upgrade-ui-dialog-kupon.md`](docs/2026-10-11-upgrade-ui-dialog-kupon.md).

Buat/edit kupon kini memakai **halaman khusus** (bukan popup), sesuai permintaan
pemilik — pola seperti halaman form portfolio.

- **Route baru:** `/admin/coupons/new` (buat) & `/admin/coupons/[id]/edit` (edit);
  komponen `coupon-form.tsx` (halaman penuh).
- **UI:** 2 kolom (form + pratinjau live), header berikon, section bergrup
  (Dasar · Diskon & Syarat · Batas & Kuota · Jadwal · Penargetan/Bundel lanjutan),
  editor tier dinamis (`tiered`), opsi lanjutan kolaps, footer ringkasan.
- **Navigasi:** tombol "Buat Kupon" → `/admin/coupons/new`; tombol Edit (kartu &
  halaman detail) → `/admin/coupons/[id]/edit`.
- **Backend:** schema & `toInput` menerima field C1 (`tiered`, kampanye, audience,
  single-use, email khusus, kuota harian, stackable).
- **Gate:** `tsc` ✅ · `eslint` ✅ · semua `test:*` ✅ (**475** test) · `build` ✅
  (route `/admin/coupons/new` & `/admin/coupons/[id]/edit` terdaftar).

**Sisa manual:** uji browser halaman form (semua tipe & opsi lanjutan).

---

## ✅ SESI SEBELUMNYA — Upgrade UI/UX Dialog Kupon (Proper)

---

## ✅ SESI SEBELUMNYA — Upgrade Sistem Kupon: C9 (Refactor, a11y, QA & Rilis)

**Status: ✅ SELESAI (kode) — C0–C9.** Dokumen: [`docs/2026-10-11-upgrade-sistem-kupon.md`](docs/2026-10-11-upgrade-sistem-kupon.md).

**C9 = refactor UI + a11y + QA + rilis (fase terakhir).**

- **Refactor** `coupons-manager.tsx` (**1143 → 297 baris**) → `admin/coupons/*`:
  `coupons-toolbar`, `coupon-card`, `coupon-form-dialog`, `coupon-batch-dialog`,
  `campaign-summary`, `datetime` (helper bersama).
- a11y: aria-label ikon menyertakan kode kupon; input cari ber-`aria-label`;
  target ikon 36px; refresh ber-state.
- QA regresi + dokumentasi + rilis.
- **Gate:** `tsc` ✅ · `eslint` ✅ · semua `test:*` ✅ (**468** test) · `build` ✅.

**Inisiatif Upgrade Sistem Kupon (C0–C9) TUNTAS.** Ringkas: tiered · single-use/
personal · audience · kuota harian · kupon otomatis (best coupon) · generate massal
& duplikat · halaman detail + timeline + riwayat pemakai · analitik (konversi/AOV/
ROI/tren/kampanye) · `/promo` dinamis · filter & analitik kampanye · refactor UI.

**Sisa manual:** publish ulang Firestore Rules + index (`firestore.indexes.json`);
uji browser alur kupon.

---

## 🔄 SESI SEBELUMNYA — Upgrade Sistem Kupon: C8 (Kampanye & Skala)

---

## 🔄 SESI SEBELUMNYA — Upgrade Sistem Kupon: C7 (`/promo` Dinamis)

---

## 🔄 SESI SEBELUMNYA — Upgrade Sistem Kupon: C4 (Generate Massal & Duplikat)

---

## 🔄 SESI SEBELUMNYA — Upgrade Sistem Kupon: C6 (Analitik Kupon)

---

## 🔄 SESI SEBELUMNYA — Upgrade Sistem Kupon: C5 (Halaman Detail)

---

## 🔄 SESI SEBELUMNYA — Upgrade Sistem Kupon: C3 (Kupon Otomatis)

---

## 🔄 SESI SEBELUMNYA — Upgrade Sistem Kupon: C2 (Aturan Server)

---

## 📝 SESI SEBELUMNYA — Upgrade Sistem Kupon: C1 (Fondasi Murni & Tipe)

---

## 📝 SESI SEBELUMNYA — Upgrade Sistem Kupon: C0 (Keputusan Terkunci)

---

## 📝 SESI SEBELUMNYA — Rencana Upgrade Sistem Kupon (C0–C9)

---

## ✅ SESI SEBELUMNYA — Perbaikan & Upgrade Sistem Kupon (K0–K6, SELESAI)

**Status: ✅ SELESAI (kode).** Dokumen: [`docs/2026-10-11-task-perbaikan-kupon.md`](docs/2026-10-11-task-perbaikan-kupon.md).

Audit mandiri sistem kupon menemukan **14 gap** (1 kritis, 4 tinggi, 4 sedang,
4 rendah); **semuanya diperbaiki** dalam fase K1–K6.

- **K1 — logika murni + test:** modul `src/lib/coupon-pure.ts`
  (`computeDiscount`, `validateCoupon`, `checkBundleRules`, `validateCouponForm`,
  `aggregateCouponStats`); `coupon-rules.ts` dihapus.
- **K2 — UX kupon keranjang (K1 kritis):** `couponNotice` khusus (terpisah dari error
  checkout); `CouponSessionError` bedakan sesi hilang vs jaringan; re-validasi cerdas
  (pertahankan bila jaringan, cabut bila sesi hilang/tak valid); logout memicu cek; a11y.
- **K3 — form admin:** `validateCouponForm` murni + error per-field; **`limitPerUser` boleh 0**
  (tanpa batas); `aria-invalid`/`aria-describedby`/`role="alert"`; dialog focus-trap + `data-autofocus`.
- **K4 — preview & statistik:** `/api/coupons/validate` sertakan `userUsageCount`;
  statistik **`activeOrders`** + tooltip + kolom CSV "Order Aktif".
- **K5 — kebersihan:** hapus kode mati `couponValueLabel`; seragamkan **`checkRateLimit`**
  (async/Upstash-ready) di 7 endpoint; normalisasi `couponCode` via `.transform()`.
- **K6 — QA & rilis:** audit akhir (tak ada sisa kode mati; `CouponStat` satu sumber) + dokumentasi.
- **Test baru:** `test:coupon` (**40**), `test:order-schema` (**5**).
- **Gate:** `tsc` ✅ · `eslint` ✅ · semua `test:*` ✅ (**410** test) · `build` ✅.

**Sisa manual:** uji browser alur kupon (keranjang & `/promo`) + dashboard admin.

---

## 📝 SESI SEBELUMNYA — Audit Sistem Kupon → Flow Task

**Status: 📝 RENCANA.** Dokumen: [`docs/2026-10-11-task-perbaikan-kupon.md`](docs/2026-10-11-task-perbaikan-kupon.md).

Audit mandiri sistem kupon (data layer, API, UI admin, keranjang, halaman `/promo`)
menemukan **14 gap** (1 kritis, 4 tinggi, 4 sedang, 4 rendah). **Belum ada kode yang diubah.**

Ringkas temuan:
- **K1 (kritis):** kupon tetap "terpasang" (diskon basi) setelah logout/token hilang
  — re-validasi `catch {}` menelan error (`cart-view.tsx:75-107`).
- **K2 (tinggi):** feedback "kupon dicabut" ditaruh di state `error` checkout global
  → salah tempat & mudah tertimpa (`cart-view.tsx:93-95`).
- **K3 (tinggi):** preview `/api/coupons/validate` tak kirim `userUsageCount` →
  bisa salah utk `limitPerUser` pada user banyak.
- **K4 (tinggi):** validasi form admin minim (hanya kode ≥ 3).
- **K5 (tinggi):** logika inti (`computeDiscount`/`validateCoupon`) **tak teruji**.
- **K6–K9 (sedang):** `limitPerUser` tak bisa 0; a11y keranjang; dialog tanpa
  focus-trap; statistik membingungkan (orderCount mencakup dibatalkan).
- **K10–K13 (rendah):** kode mati (`couponValueLabel`), inkonsistensi rate-limit,
  `aria-invalid`/`aria-describedby` absen, normalisasi kode tak di schema.

**Flow task:** fase **K0 (selesai: audit) → K1 (logika murni + test) → K2 (UX
keranjang) → K3 (form admin + a11y) → K4 (preview + statistik) → K5 (kebersihan)
→ K6 (QA & rilis)**.

**Catatan:** klaim "description tidak bisa di-clear" **dibantah** (schema `.optional()`
menerima string kosong).

**Tidak ada perubahan kode** — sesi ini hanya audit & perencanaan.

---

## ✅ SESI SEBELUMNYA — Perbaikan Newsletter & Broadcast P1–P3 (SELESAI)

**Status: ✅ SELESAI (P1–P3, kode).** Dokumen: [`docs/2026-10-11-perbaikan-newsletter-broadcast-p1.md`](docs/2026-10-11-perbaikan-newsletter-broadcast-p1.md).

Melanjutkan P0 (bug unsubscribe). Menuntaskan sisa gap:

- **F-N3** — UI **daftar pelanggan** (cari, filter status, ekspor CSV).
- **F-N5** — **pratinjau** email + **kirim uji** + **estimasi penerima** per segmen.
- **F-N4** — `segmentCounts` kini lengkap (semua/beli/belum) & dipakai UI; GET satu pemuatan.
- **F-N6** — header `List-Unsubscribe` + `List-Unsubscribe-Post` di email broadcast.
- **F-N8** — **riwayat broadcast** (`broadcasts/{id}`) + aksi audit baru `broadcast.send`.
- **F-N9** — segmen "pernah beli" dari koleksi `orders` (bukan `orderCount`).
- **F-N7** — batas kirim per-batch (200) + flag `truncated` (anti-timeout).
- **F-N10/N11** — `unsubscribedAtISO` ikut dinormalisasi; re-subscribe aman (createdAt asli dipertahankan).
- **Berkas baru:** `src/lib/newsletter-pure.ts`, `src/lib/broadcast-log.ts`,
  komponen `admin/broadcast/*` (composer, subscribers-panel, history),
  `scripts/newsletter-pure.test.ts`.
- **Gate:** `tsc` ✅ · `eslint` ✅ · semua `test:*` ✅ (**365** test) · `build` ✅.

**Sisa manual:** publish ulang Firestore Rules (koleksi `broadcasts`); uji browser (daftar, pratinjau, kirim uji, kirim, riwayat).

---

## ✅ SESI SEBELUMNYA — Perbaikan Newsletter & Broadcast (P0, SELESAI)

**Status: ✅ SELESAI (P0, kode).** Dokumen: [`docs/2026-10-11-perbaikan-newsletter-broadcast.md`](docs/2026-10-11-perbaikan-newsletter-broadcast.md).

Audit sistem Newsletter & Broadcast menemukan **bug kritis**: tautan
"Berhenti berlangganan" (newsletter) **&** "Berhenti diingatkan" (pengingat
keranjang) **selalu ditolak** karena mismatch tanda tangan HMAC
(penandatangan pakai tokenId ber-prefix, verifikasi pakai id mentah).

- **F-N1** — unsubscribe newsletter rusak 100% → verifikasi kini memakai
  `verifyNewsletterUnsubToken` (tokenId ber-prefix sama).
- **F-N2** — unsubscribe cart rusak 100% (bug identik) → `verifyCartUnsub`.
- **Berkas baru:** `src/lib/unsubscribe-token.ts` (murni) +
  `scripts/unsubscribe-token.test.ts` (10 test).
- **Kompatibilitas:** tanda tangan tak berubah — hanya verifikasi diperbaiki →
  **tautan lama tetap valid** (tanpa migrasi).
- **Gate:** `tsc` ✅ · `eslint` ✅ · semua `test:*` ✅ (**354** test) · `build` ✅.

**Sisa P1+ (belum):** UI daftar subscriber, pratinjau/kirim-uji, perbaikan
`segmentCounts` cacat, header `List-Unsubscribe`, riwayat broadcast, akurasi
segmen "pernah beli", ketahanan pengiriman.

**Sisa manual:** uji klik tautan unsubscribe dari email broadcast & pengingat keranjang → harus 200.

---

## ✅ SESI SEBELUMNYA — Perbaikan Menu "Kelola Pesanan" (G1–G23, SELESAI)

**Status: ✅ SELESAI (kode).** Dokumen: [`docs/2026-10-11-perbaikan-menu-pesanan.md`](docs/2026-10-11-perbaikan-menu-pesanan.md).

Audit menyeluruh atas `/admin/orders` menemukan 23 gap; semuanya diperbaiki.

- **G1 (Kritis) — filter "butuh perhatian" tak pernah berfungsi:** klien menulis
  `attention=1` → server menganggapnya mode ringkasan & `return` objek (bukan daftar).
  Kini filter memakai `attentionFilter=1` (baru); `?attention=1` tetap mode ringkasan.
- **G2 (Kritis) — aksi Hapus tunggal hilang:** tombol **Hapus** ditambahkan di
  `OrderActionsBar` (dialog & halaman detail) + `ConfirmDialog`.
- **G3** — bulk ubah status kini kirim email + catat timeline (samakan dgn tunggal).
- **G4** — tombol Ekspor (tanpa seleksi) mengekspor **seluruh hasil filter** (endpoint `?export=1`), bukan hanya halaman.
- **G5/G6** — dialog detail & timeline menyegarkan diri setelah aksi.
- **G7** — `listOrderEmails` pakai `orderBy("atISO","desc")`.
- **G8** — bulk resend via server (`op:"resend"`, atomik + audit + `skipped`).
- **G9** — bulk delete hapus dulu → restore kuota (cegah kebocoran kuota).
- **G10** — pencarian di-debounce 300ms.
- **G11** — chip panel attention memfilter alasan spesifik.
- **G12** — dropdown status bulk hanya transisi valid.
- **G13** — transisi ke status final minta konfirmasi.
- **G14** — "Reset filter" mengosongkan pencarian.
- **G15** — bedakan "gagal memuat" vs "kosong" (email & timeline).
- **G16** — hitungan `attempt` resend diperbaiki.
- **G17/G18** — label status seragam; warna `diproses`/`selesai` dibedakan.
- **G19** — focus-trap dialog + baris tabel keyboard + aria dropdown bulk.
- **G20–G23** — chip attention ringkas, `FulfillmentChip` nama variabel benar,
  `OrderStatusBadge` fallback, kartu tanpa tombol duplikat.
- **Berkas baru (test):** test `test:orders` naik 22 → **24** (regresi F-G1).
- **Gate:** `tsc` ✅ · `eslint` ✅ · semua `test:*` ✅ · `build` ✅ (72 halaman).

**Sisa manual:** uji browser desktop/mobile (filter attention, hapus single, bulk, ekspor, refresh dialog, konfirmasi status final).

---

## ✅ SESI SEBELUMNYA — Upgrade Dashboard "Kelola Pesanan" (O0–O8, SELESAI)

**Status: ✅ SELESAI (kode).** Task: [`docs/2026-10-11-task-upgrade-dashboard-pesanan.md`](docs/2026-10-11-task-upgrade-dashboard-pesanan.md) §8.

- **O1/O2** — tabel proper + toggle kartu, sortir (tanggal/total/status), filter lanjutan (tanggal/fulfillment/pembayaran/kupon/nominal), filter tersinkron URL.
- **O3** — pencarian server-side (kode/email/nama).
- **O4** — aksi massal (ubah status/ekspor/hapus/resend, maks 50).
- **O5** — panel "butuh perhatian" + kartu ringkasan klik-filter.
- **O6** — halaman detail `/admin/orders/[id]` (dua kolom) + timeline aktivitas/catatan internal.
- **O7** — paginasi bernomor + ekspor mengikuti filter.
- **O8** — komponen terpecah di `src/components/admin/orders/*`, a11y, QA.
- **Berkas baru:** `src/lib/orders-filter-pure.ts` (+ test 22), `src/lib/order-activities.ts`, komponen `admin/orders/*`, `admin/order-timeline.tsx`, route `orders/[id]` + `orders/[id]/activities`.
- **Gate:** `tsc` ✅ · `eslint` ✅ · semua `test:*` ✅ · `build` ✅ (72 halaman).

**Sisa manual:** uji browser desktop/mobile.

---

## ⏭️ SESI BERIKUTNYA — (belum ditentukan)

**Status: ⏭️ Pilih inisiatif berikutnya.** Daftar kandidat: §"STATUS & PETA SEKARANG" di bawah / `docs/2026-10-06-roadmap-pengembangan.md`.

---

## Sesi Terakhir — ❌ HAPUS TOTAL SISTEM POIN / LOYALITAS (cukup kupon/voucher)

**Keputusan pemilik (2026-10-11):** LKTech **tidak memakai sistem poin/loyalitas** — cukup **sistem kupon/voucher** yang sudah mandiri. Seluruh sistem poin (ledger `users/{uid}/points`, saldo/lifetime, tier Bronze/Silver/Gold, perolehan poin dari order & ulasan, tukar poin → kupon, tab "Poin" di `/akun`) **dihapus**.

Analisis dampak + alur: [`docs/2026-10-11-task-hapus-sistem-poin.md`](docs/2026-10-11-task-hapus-sistem-poin.md).

Yang dihapus/diubah:
- **Dihapus (file):** `src/lib/loyalty-pure.ts`, `src/lib/loyalty.ts`, `src/lib/loyalty-api.ts`, `src/components/auth/account-points.tsx`, `src/app/api/user/points/route.ts`, `scripts/loyalty.test.ts`.
- **Diubah (file bersama, hanya bagian poin):** `src/app/api/webhooks/mayar/route.ts` (lepas `awardOrderPoints`), `src/app/api/admin/reviews/route.ts` (lepas `awardReviewPoints`), `src/components/auth/user-account.tsx` (lepas panel Poin), `src/components/auth/account-tabs.tsx` (lepas tab "poin"), `src/components/auth/login-steps-carousel.tsx` (step "Poin & kupon" → "Kupon & promo"), `src/lib/user-types.ts` + `src/lib/user-profile.ts` (lepas field `points`/`pointsLifetime`), `package.json` (lepas `test:loyalty`), `firestore.rules` (komentar).

**Dampak disadari:** portal `/akun` tanpa tab "Poin"; perolehan poin otomatis (order & ulasan) berhenti; tukar poin → kupon hilang. **Kupon, checkout, order, pembayaran, unduhan, ulasan produk, analitik TETAP UTUH** (tidak bergantung pada poin).

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · semua `test:*` ✅ · `npm run build` ✅.

**Lanjut (pemilik, opsional):** bersihkan data Firestore subkoleksi `users/{uid}/points/*` & field `points`/`pointsLifetime` (tidak wajib untuk kode).

---## ✅ Sesi Terakhir — Hapus Total Sistem Testimoni (Taman v1/v2 + Testimoni Lama)

**Keputusan pemilik (2026-10-10):** setelah meninjau Taman v2, pemilik **tidak menyukai** hasilnya dan memutuskan **menghapus total sistem testimoni** dari LKTech — **(A) Taman Testimoni** (pixel/Phaser v1 & v2), **(B) Testimoni lama** (avatar Hero + tab admin konten), dan **(C) `ProjectTestimonial`** (kutipan di halaman proyek portofolio). **LKTech kini tidak punya testimoni apa pun.**

Analisis dampak + alur: [`docs/2026-10-10-task-hapus-sistem-testimoni.md`](docs/2026-10-10-task-hapus-sistem-testimoni.md).

Yang dihapus/diubah:
- **Dihapus:** seluruh route `/taman/*`, `/api/taman/*`, `/api/admin/taman/*`, `/admin/(dashboard)/taman/*`; komponen `src/components/taman/*`, `admin/taman-*`, `auth/account-taman`; lib `taman-types/logic/store/world/consent`; aset `public/taman/*`; script `gen-taman-*` + `taman*.mjs` + `taman.test.ts`; dokumen Taman; dependensi **Phaser**.
- **Diubah (file bersama, hanya bagian testimoni):** `src/app/page.tsx` (lepas TamanSection/TamanSchema), `user-account.tsx` + `account-tabs.tsx` (lepas tab "Testimoni saya"), `reviews-manager.tsx` (lepas tombol "Angkat jadi testimoni"), `admin-nav.ts` (lepas menu), `hero.tsx` (lepas avatar testimoni), `content-extra-manager.tsx` (lepas tab Testimoni), `content-types.ts`/`content.ts`/`site-content.ts` (lepas `ManagedTestimonial`/`TESTIMONIALS`/normalizer), `admin-api.ts`, `analytics.ts`, `admin-audit-types.ts`, `next.config.ts` (redirect), `tsconfig.json`, `package.json`, `globals.css` (keyframes `taman-*`).
- **Fase D7 — `ProjectTestimonial` dihapus:** `project-types.ts`, `projects.ts`, `api-schemas.ts`, `api/admin/projects/route.ts`, `admin/projects-manager.tsx`, `app/portofolio/[slug]/page.tsx` (render + JSON-LD Review proyek), `content.ts` (3 entri `PROJECTS`), 4 `scripts/seed-project-*.mjs`.

**Dampak disadari:** beranda tidak lagi menampilkan bukti sosial testimoni; portal akun tanpa tab testimoni; halaman proyek tanpa kutipan klien; audit lama beraksi `taman.*` tetap tampil sebagai string mentah (aman). **Ulasan produk & rating TETAP ADA** (hanya tombol angkat-testimoni yang hilang).

**Verifikasi:** `tsc` ✅ · `eslint` ✅ · 15 suite test (291 test) ✅ · `build` ✅.

**Lanjut (pemilik, opsional):** (1) siapkan pengganti bukti sosial beranda (mis. `SocialProof` dari pesanan nyata yang sudah ada); (2) bersihkan data Firestore `taman_testimonials`/`taman_private`, field `testimonials` di `content/*`, dan field `testimonial` di dokumen `projects/*` (tidak wajib untuk kode).

---## ✅ Sesi Terakhir - Upgrade Blog B0–B8 (SELESAI, kode)

Dokumen hasil: [`docs/2026-10-09-upgrade-blog.md`](docs/2026-10-09-upgrade-blog.md). Checklist: [`docs/2026-10-09-task-upgrade-blog.md`](docs/2026-10-09-task-upgrade-blog.md).

| Fase | Hasil |
| --- | --- |
| **B0** | Bug: `coverAlt` tersimpan, revalidate lengkap, demo fallback dihapus, batas upload satu sumber. |
| **B2** | Markdown: gambar (host aman), kutipan, kode + salin, daftar bernomor, heading id. |
| **B1** | Media: pilih cover & sisip gambar dari media library, alt wajib, pelacakan body. |
| **B5** | Backend: SEO meta, jadwal tayang, riwayat slug + 301, paginasi & cari API, cron revalidate. |
| **B3** | Editor: toolbar, pratinjau, autosave, tag chip, SEO, jadwal WIB, pratinjau draft admin. |
| **B4** | Dashboard: filter URL, bulk (maks 50), duplikat, peringatan rename, audit artikel. |
| **B6** | Publik: layout 3 kolom, TOC, sidebar CTA & produk, share, pencarian & paginasi via URL. |
| **B7** | SEO: RSS `content:encoded`, OG fallback, JSON-LD `wordCount`. |
| **B8** | Analitik blog (tanpa PII), coverage test, `test:blog` masuk CI. |

**Verifikasi:** `tsc` ✅ · `lint` ✅ · `test:blog` 120 ✅ · `build` ✅.
**Belum diverifikasi manual:** alur editor & bulk di browser, tampilan 3 kolom, redirect 301 & cron di server, feed RSS & preview OG, event analitik di dashboard Vercel.

---
## 🎉 Sesi Terakhir — Upgrade Beranda FASE H8: QA, Dokumentasi & Rilis (MENUTUP INISIATIF)

Fase **H8** — sekaligus **menutup seluruh rangkaian H0–H8** upgrade beranda.

| Kode | Hasil |
| --- | --- |
| **QA gate** | `tsc` bersih ✅ · `eslint` bersih ✅ · `build` sukses ✅ (72 halaman) · **14 suite / 117 test** lolos ✅. |
| **Audit beranda** | Anchor unik & resolve (AIDA: `#beranda`…`#kontak`); **1 `<h1>`** + 12 `<h2>`; **53/53 gambar ber-`alt`**; 63 `aria-label`; sembunyi-jika-placeholder bekerja. |
| **Dokumentasi** | `docs/2026-10-06-upgrade-beranda.md` (ringkasan §11 + riwayat H8); task doc → status SELESAI; `docs/README.md` diperbarui. |
| **Rilis** | Commit konvensional + push `main` → Vercel auto-deploy (`https://lktech.vercel.app`). CI (`.github/workflows/ci.yml`) hijau. |

**Status akhir:** ✅ **UPGRADE BERANDA (H0–H8) SELESAI (kode).** Sisa = uji browser manual & Lighthouse (pemilik).

---

## 🎉 Sesi Sebelumnya — Upgrade Beranda FASE H7: Observability & Konversi

Fase **H7** dari `docs/2026-10-06-task-upgrade-beranda.md` **selesai**.

| Perubahan | Detail |
| --- | --- |
| **Event baru (terketik)** | `analytics.ts`: `cta_click` (`trackCtaClick`) + `scroll_depth` (`trackScrollDepth`). |
| **`TrackedLink`** | Komponen baru (`tracked-link.tsx`) — `next/link` yang mencatat klik, aman dari server component. |
| **CTA beranda ter-track** | `cta_click`: hero→`#layanan`, services→`/layanan`, portofolio-teaser→`/portofolio`, produk-section→`/produk`, pricing→`/harga`. |
| **`whatsapp_click`** | Diverifikasi lengkap: hero, pricing, cta-contact, footer, navbar-mobile. |
| **Scroll depth** | `ScrollDepthTracker` (25/50/75/100%, listener pasif + rAF, di-mount di beranda). |
| **Aman** | Semua via `trackEvent` (no-op saat SSR/analytics nonaktif); tanpa PII. |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (72 halaman; link CTA ter-render + tracker ter-mount).

**Lanjut:** FASE **H8** (QA, dokumentasi & rilis) — fase terakhir.

---

## 🎉 Sesi Sebelumnya — Upgrade Beranda FASE H6: SEO & Performa

Fase **H6** dari `docs/2026-10-06-task-upgrade-beranda.md` **selesai**.

| Perubahan | Detail |
| --- | --- |
| **Metadata beranda** | `page.tsx` kini ekspor `metadata` khusus: `title.absolute` "LKTech — Jasa Pembuatan Website, Aplikasi Mobile & Produk Digital", description fokus layanan + produk, `canonical: "/"`, `openGraph`. |
| **JSON-LD** | `structured-data.tsx` mengeluarkan **2 node**: `ProfessionalService` (`@id #organization`) + **`WebSite`** (`@id #website`, `publisher`) — brand↔situs tertaut. (Tanpa `SearchAction`: belum ada fitur pencarian.) |
| **OG image** | Chip diperbarui → `Website · Aplikasi Mobile · Produk Digital`; `alt` disesuaikan. |
| **LCP** | Hero: carousel browser `priority` ✓, carousel ponsel non-priority ✓, `min-h-screen` (tanpa CLS); showcase kosong → placeholder gradient. |
| **robots/sitemap** | Diverifikasi benar (larangan `/admin`/`/api`/`/akun`/`/keranjang`/`/masuk`/`/unduhan`; sitemap lengkap). |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (72 halaman; HTML beranda memuat title/desc/canonical/OG + JSON-LD `ProfessionalService` & `WebSite`).

**Sisa manual:** Lighthouse (target ≥ 90) + uji tampilan OG di share preview.

**Lanjut:** FASE **H7** (observability & konversi) → H8 (QA & rilis).

---

## 🎉 Sesi Sebelumnya — Upgrade Beranda FASE H3: Sistem Konten (Konsolidasi)

Fase **H3** dari `docs/2026-10-06-task-upgrade-beranda.md` **selesai**.

| Perubahan | Detail |
| --- | --- |
| **Temuan utama** | Ada **dua** definisi layanan: `src/lib/services.ts` (kaya, hardcoded) + `SERVICES`/`SERVICES_DETAIL` di `content.ts` (duplikat). Beranda menampilkan 3 layanan (data Firestore basi), `/layanan` menampilkan 5. |
| **Konsolidasi** | `content.ts`: hapus `SERVICES`+`SERVICES_DETAIL`+`getServiceSlugs()` (**−736 baris**); `content-types.ts` menurunkan default dari `@/lib/services`; `services.tsx` & `footer.tsx` membaca `SERVICES` dari `@/lib/services` langsung. |
| **Efek** | Beranda kini menampilkan **5 layanan** — konsisten dengan `/layanan`. Sumber tunggal: `@/lib/services`. |
| **Backward-compat** | `SiteContent.services` tetap ada di tipe & normalizer (data lama valid); hanya tak lagi dikonsumsi komponen. |
| **Bersih-bersih** | Hapus `fadeUp` (dead export) di `motion.tsx`. |
| **Inventaris** | Tabel sumber konten final didokumentasikan di doc fase (§4 H3). |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (72 halaman; beranda `#layanan` = 5 layanan).

**Lanjut:** FASE **H6** (SEO & performa) → H7 (observability & konversi) → H8 (QA & rilis).

---

## 🎉 Sesi Sebelumnya — Upgrade Beranda FASE H4: Desain & Polesan Visual

Fase **H4** dari `docs/2026-10-06-task-upgrade-beranda.md` **selesai**.

| Perubahan | Detail |
| --- | --- |
| **Alternasi latar** | Menghilangkan section berdekatan sama-latar: `WhyUs → bg-surface`, `Process → bg-white`, `FeaturedProducts → bg-surface` → run `Services→FeaturedProducts` berselang rapi. |
| **Spacing** | `CtaContact` outer `py-20 → py-24`; mayoritas section `py-24` (Technologies `py-12` & Stats `py-20` = aksen sengaja). |
| **Reduced-motion (a11y)** | `Reveal` (motion.tsx) + `stats` (counter), `why-us` & `testimonials` (stagger) kini **menonaktifkan animasi** saat `prefers-reduced-motion`. |
| **Kontras AA** | Caption `stats` `white/40 → white/60`; `text-muted` & teks putih terverifikasi lolos AA. |
| **Mobile** | Tap target navbar ikon `h-10 → h-11` (44px, WCAG 2.5.5). |
| **Tipografi** | Diverifikasi: satu `<h1>` (hero), semua judul section `<h2>`. |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (72 halaman).

**Lanjut:** FASE **H3** (sistem konten/konsolidasi) → H6 (SEO & performa) → H7 (observability & konversi) → H8 (QA & rilis).

---

## 🎉 Sesi Sebelumnya — Upgrade Beranda FASE H5: Seksi Produk Digital Unggulan

Fase **H5** dari `docs/2026-10-06-task-upgrade-beranda.md` **selesai**.

| Perubahan | Detail |
| --- | --- |
| **Seksi baru** | `src/components/sections/featured-products.tsx` (server component) — "Produk digital unggulan": ambil maks **6** produk via `getProducts()` (aktif, urut unggulan → nama). |
| **Kartu** | Memakai `ProductCard` (badge stok nyata, bintang rating, aksi beli) — konsisten dengan `/produk`. |
| **CTA** | "Lihat semua produk" → `/produk`. |
| **Etika/Kosong** | `return null` bila tak ada produk → seksi kosong tidak dirender. |
| **A11y/Anchor** | `<section id="produk" aria-labelledby="produk-heading" className="scroll-mt-24">`; judul ber-`id`. |
| **Penempatan** | `page.tsx`: setelah `Process` (slot K1); latar `bg-white` berselang dgn `Process` (surface) & `Stats` (secondary). |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (72 halaman; HTML prerender memuat `#produk` + kartu produk nyata).

**Lanjut:** FASE **H4** (desain & polesan visual — spacing konsisten, SectionHeading, kontras AA) → H3 → H6 → H7 → H8.

---

## 🎉 Sesi Sebelumnya — Upgrade Beranda FASE H2: Konten & Kejujuran Data (Trust)

Fase **H2** dari `docs/2026-10-06-task-upgrade-beranda.md` **selesai**.

| Perubahan | Detail |
| --- | --- |
| **Testimoni placeholder disembunyikan** | `testimonials.tsx` → `return null` bila kosong **atau** `isDefaultTestimonials()`; tidak menampilkan testimoni karangan. |
| **Stat placeholder disembunyikan** | `stats.tsx` → `return null` bila kosong **atau** `isDefaultStats()`; bila tampil (nyata) ada caption *"Angka kumulatif sejak berdiri, diperbarui berkala."* |
| **Bukti sosial NYATA di hero** | `<SocialProof/>` (server, `getSocialProof()` — pesanan nyata 7 hari, ambang ≥3) dikirim ke `Hero` via prop `socialProof` → **menggantikan chip "100% Kepuasan"** yang palsu. Fallback jujur "Garansi · Kualitas" bila data belum cukup. |
| **Klaim hero diluruskan** | Avatar & "N klien mempercayai kami" hanya tampil bila testimoni/stat **bukan** placeholder. |
| **Logo klien "Trusted By"** | Diverifikasi: **tidak ada** aset/seksi logo klien di repo → tidak ada yang perlu disembunyikan. |
| **Freshness** | `page.tsx`: `revalidate = 300` (data dinamis portofolio + bukti sosial); route `/` tetap **Static**. |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (72 halaman, `/` Static + 5m).

**Lanjut:** FASE **H5** (seksi produk digital unggulan) → H4 → H3 → H6 → H7 → H8.

---

## 🎉 Sesi Sebelumnya — Upgrade Beranda FASE H1: Struktur & Alur Persuasi (IA)

Fase **H1** dari `docs/2026-10-06-task-upgrade-beranda.md` **selesai**.

| Perubahan | Detail |
| --- | --- |
| **Urutan section (AIDA)** | `src/app/page.tsx`: `Hero → Technologies → Services → PortfolioTeaser → WhyUs → Process → Stats → Testimonials → Pricing → Faq → CtaContact`. Portofolio (bukti) naik setelah Layanan; Keunggulan/Proses sebelum Stats. Slot Bukti sosial (H2) & Produk Digital (H5) disiapkan. |
| **Anchor id konsisten** | id baru: `#teknologi` (technologies), `#proses` (process), `#statistik` (stats), `#testimoni` (testimonials). Semua section ber-anchor diberi `scroll-mt-24` agar tidak tertutup navbar fixed. |
| **`NAV_LINKS`** | Diverifikasi konsisten (`Beranda #beranda` · Layanan · Produk · Portofolio · Blog · Harga · Promo · FAQ `/#faq`); "Produk" sudah ada → tanpa perubahan (hindari kepadatan menu). |
| **Mobile-first** | Tidak ada section menggantung; tiap section `return null` saat data kosong. |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (72 halaman).

**Lanjut:** FASE **H2** (konten & kejujuran data — sembunyikan testimoni/stat placeholder + bukti sosial nyata) → H5 → H4 → H3 → H6 → H7 → H8.

---

## 🎉 Sesi Sebelumnya — Upgrade Beranda FASE H0: Audit & Dokumen Fase

Fase **H0** dari `docs/2026-10-06-task-upgrade-beranda.md` **selesai** (audit & keputusan; tanpa perubahan kode fungsional).

| Hasil | Detail |
| --- | --- |
| **Dokumen fase** | `docs/2026-10-06-upgrade-beranda.md` dibuat — baseline lengkap (struktur `page.tsx`, 13 section + anchor/sumber data, modul siap pakai, celah) + checklist H0–H8. |
| **Placeholder teridentifikasi** | `TESTIMONIALS` & `STATS` di `content.ts` (⚠️ CONTOH/angka karangan). Deteksi sudah tersedia: `isDefaultTestimonials()`/`isDefaultStats()` (`content-types.ts`). |
| **Modul siap pakai** | `getSocialProof()`/`<SocialProof />` (bukti sosial nyata, ambang ≥3), `getProducts()` + `ProductCard` (katalog) — belum dipakai di beranda. |
| **8 keputusan awal (K1–K8)** | K1 urutan section final · K2 sembunyikan testimoni/stat placeholder · K3 bukti sosial nyata · K4 seksi produk pakai `getProducts`+`ProductCard` · K5 konsolidasi sistem konten · K6 layanan tetap hardcoded · K7 inti transaksi tak diubah · K8 anchor id konsisten. |
| **Prioritas eksekusi** | H1 → H2 → H5 → H4 → H3 → H6 → H7 → H8. |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ (tanpa perubahan kode; hanya dokumen).

**Lanjut:** FASE **H1** (struktur & alur persuasi/IA) → H2 (konten & kejujuran data) → H5 (seksi produk digital) → dst.

---

## 🎉 Sesi Sebelumnya — FASE P2: Alur JASA & Kedaluwarsa

Fase **P2** dari `docs/2026-10-06-fase-konversi-closing.md` **selesai di sisi kode**.

| Kode | Perubahan |
| --- | --- |
| **JASA + email admin** | Checkout JASA → `menunggu_konfirmasi`; email pembeli (`sendOrderStatusToBuyer`) **dan** admin (`sendOrderAwaitingConfirmationToAdmin` baru di `email.ts`) — terpisah agar satu gagal tak memblok lain. |
| **CTA "Konsultasi dulu"** | Halaman produk `jasa` (tunggal & multi-varian): `ProductBuyActions`, `ProductPurchasePanel`, `ProductPurchaseBar` (bottom sheet mobile) — CTA WhatsApp utama, checkout sebagai opsi sekunder. |
| **Invoice manual (Mayar)** | `createManualOrderInvoice` (`order-payment.ts`) + `POST /api/admin/orders {action:"invoice"}` + tombol "Buat invoice manual" di detail order (mis. JASA setelah kesepakatan). Ber-`extraData.orderId` → webhook tetap menandai lunas otomatis. |
| **Cron kedaluwarsa** | `GET/POST /api/cron/expire-orders` (dilindungi `CRON_SECRET`, **fail-closed**) → `markOrderExpired` + restore kupon (`KP-C2`) + email "kedaluwarsa". Dijadwalkan dari **cron eksternal** (cron-job.org / GitHub Actions) — Vercel Cron bawaan butuh plan Pro. |
| **Panel pembayaran admin** | Badge status bayar, nominal, kedaluwarsa, tautan bayar, penanda **manual**, tombol invoice; tampilkan `payUrl` hasil invoice manual untuk disalin. |
| **`/akun`** | Tombol **Bayar sekarang** kini muncul untuk order ber-`payUrl` yang belum lunas (termasuk JASA ber-invoice manual), bukan hanya `menunggu_bayar`. |
| **Env/konfig** | `.env.example`: `CRON_SECRET`. (Tanpa `vercel.json` — Vercel Cron butuh plan Pro.) |
| **Tipe** | `OrderPayment.manual?: boolean` (+ normalizer & `markOrderPaid`). |
| **Test** | `npm run test:expiry` (5) — logika `isOrderExpired` (murni, `order-expiry-pure.ts`). |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ · test (metrics 6 · fulfillment 5 · downloads 5 · **expiry 5**) lolos ✅.

**⚠️ Langkah manual:** set `CRON_SECRET` di Vercel (agar cron aktif; tanpa itu endpoint balas 503). Jadwalkan pemanggilan dari **cron eksternal** ke `GET /api/cron/expire-orders?token=<secret>` (Vercel Cron bawaan butuh plan Pro).

---

## 🎉 Sesi Terakhir — Audit QA P2 & Remediasi (GAP-1…GAP-8)

Audit QA menyeluruh atas hasil FASE P2 menemukan **8 gap**; semuanya diperbaiki.

| Gap | Temuan | Perbaikan |
| --- | --- | --- |
| **GAP-1** (kritis) | `markOrderExpired` baca-lalu-update **non-atomik** → balapan dengan webhook: order yang baru dibayar bisa ditimpa jadi `kedaluwarsa` + kuota kupon bocor | `markOrderExpired` kini **transaksional** (`runTransaction`) dengan **re-check status** di dalam transaksi → tak menimpa status final |
| **GAP-2** (kritis) | Order JASA memicu **email ganda** ke pembeli & admin (konfirmasi umum + notif jasa) | Untuk JASA, checkout hanya mengirim **satu** email pembeli & **satu** email admin (khusus jasa); email generik dilewati |
| **GAP-3** (mayor) | `docs/README.md` belum menandai P2 selesai | Status diperbarui → "P0, P1 & P2 selesai" |
| **GAP-4** (mayor) | API `action:"invoice"` tak menolak order berstatus final | `createManualOrderInvoice` menolak `dibatalkan`/`kedaluwarsa`/`selesai` (`final_status`); UI & API diselaraskan |
| **GAP-5** (mayor) | Invoice manual bisa dibuat **dobel** (dua tautan bayar) | Bila sudah ada invoice **menunggu** ber-tautan → tautan lama dikembalikan (`reused:true`), tak buat baru |
| **GAP-6** (minor) | `PENDING_PAYMENT_STATUSES` jadi ekspor mati | Diganti konstanta `PENDING_PAYMENT_STATUS` (tanpa array mati) |
| **GAP-7** (minor) | Ternary sia-sia `isJasa ? "Mulai dari" : "Mulai dari"`; email admin JASA membungkus HTML penuh (nesting) | Ternary dibersihkan; badan email diekstrak (`orderHtmlBody`) & dipakai ulang tanpa nesting |
| **GAP-8** (minor) | Doc arsitektur §3.5 menyebut Vercel Cron sebagai opsi | Diselaraskan → cron eksternal (Vercel Cron butuh plan Pro) |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (69 halaman) · test (metrics 6 · fulfillment 5 · downloads 5 · expiry 5) lolos ✅.

**Tidak ada langkah manual baru.**

---

## 🎉 Sesi Terakhir — FASE P3: Bundling & Cross-Sell

Fase **P3** dari `docs/2026-10-06-fase-konversi-closing.md` **selesai di sisi kode**.

| Kode | Perubahan |
| --- | --- |
| **Produk terkait** | Field `relatedSlugs?: string[]` (maks 12) di `Product`; normalisasi backward-compat (`products.ts`), schema API, editor admin **`RelatedProductsEditor`** (cari + checkbox, urutan pilih = urutan tampil). |
| **"Sering dibeli bersama"** | `getRelatedProducts` (manual + fallback kategori) → section server-rendered di detail produk; "Produk lainnya" dikecualikan dari duplikat. |
| **Cross-sell keranjang** | Endpoint publik `GET /api/products/related?slugs=` + komponen `cart-cross-sell.tsx` di halaman keranjang (arahan ke halaman produk; aman untuk produk multi-varian). |
| **Kupon bundel** | `Coupon.appliesToSlugs?` + `minItems?`; logika murni `checkBundleRules` (`coupon-rules.ts`) dipakai `validateCoupon`. |
| **Server-authoritative** | Checkout API & `/api/coupons/validate` mengirim konteks keranjang (`slugs`, `itemCount`); klien (`coupon-api.ts`, `cart-coupon.tsx`) menyertakannya. |
| **Admin kupon** | Form kelola menambah seksi **"Kupon Bundel"**; ringkasan kartu menampilkan info bundel; ekspor CSV + kolom "Kupon Bundel"/"Min Item". |
| **Test** | `npm run test:bundle` (9) — aturan `appliesToSlugs`/`minItems`. |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (69 halaman) · test (metrics 6 · fulfillment 5 · downloads 5 · expiry 5 · **bundle 9**) lolos ✅.

**Sisa manual:** uji browser (atur produk terkait di `/admin/products` → cek section "Sering dibeli bersama"; tambah item → cek cross-sell keranjang; buat kupon bundel → uji di keranjang) + deploy.

---

## 🎉 Sesi Terakhir — FASE P4: Urgency & Trust

Fase **P4** dari `docs/2026-10-06-fase-konversi-closing.md` **selesai di sisi kode**.

| Kode | Perubahan |
| --- | --- |
| **Stok nyata** | Field `stock?: number` (produk & varian, backward-compat); helper murni `stockBadge`/`productTotalStock` (`product-format.ts`). Badge **"Sisa N"** (bila `stock` ≤ 5) / **"Stok habis"** (`soldOut`) di kartu produk, hero detail, kartu varian. Editor admin: input stok produk + per-varian. |
| **Bukti sosial nyata** | `getSocialProof` (`social-proof.ts`) — hitung pesanan (bukan dibatalkan) 7 hari; **cache 10 menit**; tampil hanya bila ≥ 3. Komponen server `SocialProof` di sidebar detail produk. |
| **Trust badges** | Komponen `TrustBadges` (instan/jasa/compact) — pembayaran aman, diproses otomatis, konfirmasi manual (jasa). Di sidebar detail produk + keranjang. `refundNote` opsional. |
| **Etika** | Tanpa countdown/angka palsu — semua indikator dari data nyata (§5). |
| **Test** | `npm run test:stock` (9) — `stockBadge`/`productTotalStock`. |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (69 halaman) · test (metrics 6 · fulfillment 5 · downloads 5 · expiry 5 · bundle 9 · **stock 9**) lolos ✅.

**Sisa manual:** uji browser (isi stok produk/varian di `/admin/products` → cek badge "Sisa N"; cek trust badges di detail & keranjang) + deploy.

---

## 🎉 Sesi Terakhir — Audit QA P3/P4 & Remediasi Gap

Audit QA atas hasil P3 & P4 menemukan **5 gap**; **3 diperbaiki** (2 backlog/catatan).

| Gap | Temuan | Status |
| --- | --- | --- |
| **P4-1** | Stok vs kelayakan beli tak konsisten (`stock:0` masih bisa dibeli) | ✅ **Diperbaiki** — stok MENGIKAT bila diisi: `isStockOut` (soldOut atau `stock ≤ 0`) & `effectiveStock`; checkout tolak `qty > stock` (`*_insufficient_stock`) & `stock ≤ 0` (`*_out_of_stock`); badge "Stok habis" konsisten |
| **P4-2** | Dead export `productTotalStock` | ✅ **Diperbaiki** — dipakai untuk badge ringkas "Sisa N" multi-varian di kartu produk |
| **P3-3** | Kupon bundel tak dicabut saat syarat hilang dari keranjang | ✅ **Diperbaiki** — re-validasi otomatis saat isi keranjang berubah (best-effort; checkout tetap safety net di server) |
| **P3-2** | Diskon bundel atas seluruh subtotal (`eligibleSubtotal`) | ✅ **Diperbaiki (2026-10-26, `KP-P2`)** — diskon bundel kini atas `eligibleSubtotal` (item yang memenuhi syarat saja); lihat sesi di atas |
| **P4-3** | `social-proof.tsx` + `server-only` | 🔵 **Catatan** (aman, hanya dipakai server) |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (69 halaman) · test (metrics 6 · fulfillment 5 · downloads 5 · expiry 5 · bundle 9 · **stock 12**) lolos ✅.

**Sisa manual:** uji browser (set stok 0 pada produk → pastikan tak bisa dibeli; uji kupon bundel lalu hapus item syarat → kupon tercabut) + deploy.

---

## 🎉 Sesi Terakhir — FASE P5: Abandoned Checkout Recovery

Fase **P5** dari `docs/2026-10-06-fase-konversi-closing.md` **selesai di sisi kode**.

| Kode | Perubahan |
| --- | --- |
| **Draft server** | Koleksi `carts/{uid}` (`cart-draft.ts` + tipe/logika murni `cart-draft-pure.ts`). Klien `CartDraftSync` (di layout) sinkron draft saat keranjang user berubah (debounce 1,5 dtk). API `POST/DELETE /api/cart/draft`. |
| **Email pengingat H+1** | `sendCartReminders` (`cart-reminder.ts`) + template (`email-cart.ts`): rincian keranjang + tombol "Lanjutkan Checkout" (`/keranjang?ref=reminder`) + tautan berhenti. Cron `/api/cron/cart-reminders` (fail-closed `CRON_SECRET`). |
| **Opt-out** | Tautan bertanda tangan HMAC (`CART_UNSUB_SECRET`/fallback) → `/api/cart/unsubscribe` set `optedOut`. Fail-closed tanpa secret. |
| **Pengaturan** | Toggle `notifyCartReminders` di `/admin/settings` (default aktif). |
| **Tracking** | `cart_abandoned_recovered` dikirim saat checkout dari `?ref=reminder`. |
| **Env** | `.env.example`: `CART_UNSUB_SECRET` + catatan cron pengingat. |
| **Test** | `npm run test:cart` (10) — `shouldRemind` & normalisasi draft. |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (69 halaman; +3 route) · test (metrics 6 · fulfillment 5 · downloads 5 · expiry 5 · bundle 9 · stock 12 · **cart 10**) lolos ✅.

**Langkah manual:** set `CART_UNSUB_SECRET` (opsional; fallback ke secret lain) di Vercel; jadwalkan cron eksternal `GET /api/cron/cart-reminders?token=<CRON_SECRET>` (mis. tiap 3 jam). Catatan: email ke pembeli umum tetap butuh domain Resend terverifikasi.

---

## 🎉 Sesi Terakhir — FASE P6: QA, Observability & Docs (FASE TERAKHIR)

Fase **P6** — sekaligus **menutup seluruh rangkaian P0–P6** Konversi & Closing.

| Kode | Perubahan |
| --- | --- |
| **Event tracking** | `payment_initiated` & `cart_abandoned_recovered` (klien, `analytics.ts`); event server terstruktur `payment_received`/`payment_mismatch`/`orders_expired`/`cart_reminders_sent` via `observability.ts` (`[obs] <event> {json}`). |
| **Konversi pembayaran di analitik** | `computePaymentConversion` (`metrics-spec.ts`) → `SalesAnalytics.payment` + kartu **"Konversi Pembayaran"** di `/admin/analytics`. |
| **Transisi status (murni)** | `order-status-pure.ts` (`isPaidStatus`/`isTerminalStatus`/`shouldRestoreCoupon`/`shouldSendStatusEmail`) dipakai `api/admin/orders` (restore kupon `KP-C2`). |
| **Test** | `npm run test:status` (11) transisi status; `test:metrics` diperluas (10) termasuk konversi pembayaran. **Total 67 test.** |
| **Docs** | §9 DoD ditandai; status dokumen fase → "P0–P6 selesai"; `docs/README.md` & `TASK-SELANJUTNYA.md` diperbarui. |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (69 halaman) · test (metrics 10 · fulfillment 5 · downloads 5 · expiry 5 · bundle 9 · stock 12 · cart 10 · status 11) lolos ✅.

**Status akhir:** ✅ **FASE KONVERSI & CLOSING (P0–P6) SELESAI (kode).** Sisa = langkah manual pemilik (cron eksternal, akun Mayar produksi, domain/Resend, uji sandbox live).

---

## 🎉 Sesi Terakhir — Ulasan & Rating Produk (R0–R6)

Inisiatif baru (Tema 3 Kepercayaan): **ulasan + rating bintang** dari pembeli terverifikasi, dengan moderasi admin & SEO. Dokumen fase: `docs/2026-10-05-ulasan-rating-produk.md`.

| Kode | Perubahan |
| --- | --- |
| **Data model** | `reviews/{id}` (tipe murni `review-types.ts` + data layer `reviews.ts`). Idempoten per (orderId, productSlug); selalu `pending`. |
| **Agregat** | `products/{slug}.ratingSummary` (avg/count/distribution) di-recompute dari ulasan `approved`; `Product.ratingSummary?` (backward-compat). |
| **API publik** | `GET /api/products/[slug]/reviews` (approved, nama disamarkan) & `POST` (verified purchase + rate-limit + idempoten). |
| **Halaman produk** | Section ulasan (`product-reviews`, `review-form`, `rating-stars` a11y); bintang ringkas di kartu produk. |
| **Admin** | `/admin/reviews` (`reviews-manager`) + `GET/PATCH/DELETE /api/admin/reviews` + menu **"Ulasan"** (grup Toko). |
| **SEO** | JSON-LD `AggregateRating` di halaman produk (bila ada ulasan disetujui). |
| **Test** | `npm run test:reviews` (9) — agregat/normalisasi rating. |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (70 halaman) · test (metrics 10 · fulfillment 5 · downloads 5 · expiry 5 · bundle 9 · stock 12 · cart 10 · status 11 · **reviews 9**) lolos ✅.

**Sisa manual:** uji browser (selesaikan pesanan → tulis ulasan di `/produk/[slug]` → setujui di `/admin/reviews` → cek bintang + JSON-LD) + publish ulang Firestore Rules (koleksi `reviews` — catch-all sudah menolak klien).

---

## 🎉 Sesi Terakhir — Operasional & Kualitas Teknis (Tema 4, O1–O5)

Inisiatif Tema 4 (Operasional). Dokumen fase: `docs/2026-10-05-operasional-tema4.md`.

| Kode | Perubahan |
| --- | --- |
| **O1 Audit Log** | `admin_audit/{id}` (`admin-audit.ts` + `admin-audit-types.ts` aman-klien); dicatat pada aksi order/produk/kupon/user/settings/review; `GET /api/admin/audit` + halaman **`/admin/audit`** + menu. |
| **O2 Rate-limit terdistribusi** | `rate-limit.ts`: `checkRateLimit()` upstash (opsional, fail-safe → fallback in-memory); dipakai `coupons/validate` & `reviews` POST. Webhook Resend ditunda. |
| **O3 Env fail-loud** | `env-check.ts` + `instrumentation.ts` — log status env saat startup (tak crash). |
| **O4 CI** | `.github/workflows/ci.yml` — `tsc`+`lint`+semua test+`build` per push/PR ke `main`. |
| **O5 Visual dashboard** | **Grafik garis** (`line-chart.tsx`, SVG + a11y) menggantikan grafik batang (omzet, pesanan, tren lead); KPI hero Row Ringkasan dipoles. |
| **O6 Agregasi harian** | ⏭️ Ditunda (optimasi skala `AN-P3`). |
| **Test** | `npm run test:audit` (3). |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (71 halaman) · **10 suite test** (79 test) lolos ✅.

**Langkah manual:** publish ulang Firestore Rules (koleksi `admin_audit`); (opsional) isi `UPSTASH_REDIS_REST_URL`/`_TOKEN` di Vercel untuk rate-limit terdistribusi; CI aktif otomatis setelah push.

---

## 🎉 Sesi Terakhir — Tema 2 Retensi & Engagement (R1–R5) — ✅ SELESAI

Inisiatif Retensi. Dokumen: `docs/2026-10-05-retensi-tema2.md`.

| Fase | Hasil |
| --- | --- |
| **R1 Loyalitas/Poin** | ❌ **DIHAPUS** (2026-10-11) — poin dari pembelian & ulasan, tier, tukar poin → kupon, tab **Poin** di `/akun`. Cukup kupon/voucher. |
| **R2 Email Marketing** | Newsletter opt-in (footer), **broadcast admin** per segmen (semua/pernah beli/belum), unsubscribe bertoken HMAC, `/admin/broadcast`. |
| **R3 Alert Wishlist** | Cron `/api/cron/wishlist-alerts` — email "harga turun"/"kembali tersedia" (cooldown 72 jam). |
| **R4 Notifikasi WA** | `whatsapp-notify.ts` opsional & **fail-safe** (aktif bila env diisi). Web Push ditunda. |
| **R5 QA & Docs** | QA penuh + dokumentasi. |

**Verifikasi:** `tsc`/`eslint`/`build` bersih ✅ (72 halaman) · **14 suite / 117 test** lolos ✅.

**Langkah manual:** set `NEWSLETTER_UNSUB_SECRET`; (opsional) `WHATSAPP_ACCESS_TOKEN`+`WHATSAPP_PHONE_NUMBER_ID`; jadwalkan cron eksternal `GET /api/cron/wishlist-alerts?token=<CRON_SECRET>`; publish ulang Firestore Rules (koleksi `subscribers`).

---

## 🎉 Sesi Sebelumnya — CRM Mini L6: QA & Finalisasi (menutup inisiatif)

**QA penuh:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (71 halaman) · **12 suite / 98 test** lolos ✅.

**Perbaikan konsistensi (audit L1–L5):**
- Perubahan **status lama** (dropdown) kini juga **menyinkronkan `stage`** pipeline (dua arah) — `PATCH /api/admin/leads`.
- Dialog detail lead ikut memperbarui tahap & skor setelah perubahan.

**Inisiatif Laporan & CRM Mini — ✅ SELESAI (L1–L6).** Dokumen: `docs/2026-10-05-laporan-crm-mini.md`.

**Hasil:** skor lead otomatis + Kanban pipeline + timeline aktivitas + email laporan mingguan (cron) + panel Kesehatan Bisnis di dashboard.

---

## 🎉 Sesi Sebelumnya — CRM Mini L5: Kesehatan Bisnis di Dashboard

| Kode | Perubahan |
| --- | --- |
| **Kesehatan bisnis** | `business-health.tsx` (server component) — KPI **30 hari** (omzet, pesanan, AOV, konversi pembayaran) + **delta vs 30 hari sebelumnya**, dipasang di halaman Ringkasan `/admin`. Reuse `getSalesAnalytics` + `getOrdersSummary` (metrik resmi `metrics-spec`). |

**Verifikasi:** `tsc`/`eslint`/`build` bersih (71 halaman) · **12 suite (98 test)** lolos.

**Lanjut (L6):** QA menyeluruh + finalisasi dokumentasi (tutup inisiatif Laporan & CRM Mini).

---

## 🎉 Sesi Sebelumnya — CRM Mini L4: Laporan Mingguan Otomatis

| Kode | Perubahan |
| --- | --- |
| **Agregat murni** | `report-pure.ts` — `aggregateOrders` (omzet/paid/produk terlaris/kupon), `percentDelta`, `isPaidStatus` (teruji 9). |
| **Penyusun laporan** | `weekly-report.ts` (server-only) — kumpulkan order/lead/kupon/produk 7 hari + pembanding 7 hari sebelumnya (`deltas`). |
| **Email laporan** | `email-report.ts` — template HTML+teks ber-brand dikirim ke `LEAD_NOTIFY_EMAILS` via Resend. |
| **Cron** | `/api/cron/weekly-report` (fail-closed `CRON_SECRET`; `?days=7..90` opsional). Observability `weekly_report_sent`. |
| **Test** | `npm run test:report` (9). |

**Verifikasi:** `tsc`/`eslint`/`build` bersih (71 halaman, +1 route) · **12 suite (98 test)** lolos.

**Langkah manual:** jadwalkan cron eksternal `GET /api/cron/weekly-report?token=<CRON_SECRET>` (mis. tiap Senin 08:00).

**Lanjut (L5–L6):** kesehatan bisnis di dashboard (KPI vs periode lalu), QA/docs.

---

## 🎉 Sesi Sebelumnya — CRM Mini (L2–L3: Pipeline Kanban & Timeline)

| Kode | Perubahan |
| --- | --- |
| **L2 Pipeline** | `lead-pipeline-board.tsx` — Kanban 5 kolom (Baru→Dihubungi→Proposal→Menang→Kalah), drag&drop + tombol ‹ ›, a11y `role="list"`; toggle **Daftar ⇄ Pipeline** di `leads-manager`; `lead-score-badge.tsx`. |
| **L3 Timeline** | `GET /api/admin/leads/[id]/activities` + `lead-timeline.tsx` (muat + tambah catatan/panggilan/email/wa), di dialog detail lead. Perubahan tahap otomatis tercatat aktivitas. |
| **Dialog detail** | `LeadDetailDialog` — info + ubah tahap + timeline. |

**Verifikasi:** `tsc`/`eslint`/`build` bersih (71 halaman; +1 route) · 11 suite (89 test) lolos.

**Lanjut (L4–L6):** laporan mingguan otomatis (cron + email), kesehatan bisnis di dashboard, QA/docs.

---

## 🎉 Sesi Sebelumnya — Laporan & CRM Mini (L1)

Inisiatif Tema 3 (lanjutan). Dokumen fase: `docs/2026-10-05-laporan-crm-mini.md`.

**L1 selesai** — model & scoring lead (murni) + data layer:
- `lead-scoring-pure.ts`: `computeLeadScore` (0..100 dari data nyata), `scoreTier`, pemetaan `statusToStage`/`stageToStatus` (teruji 10).
- `lead-types.ts`: field opsional baru `score`/`stage`/`activities`/`lastActivityAtISO` (backward-compat).
- `lead-crm.ts`: `recomputeLeadScore`, `updateLeadStage` (+ sinkron `status` + aktivitas), `addLeadActivity`/`listLeadActivities`.
- `POST /api/lead` menghitung skor saat create; `PATCH /api/admin/leads` menerima `status`/`stage`/`activity`; klien `updateLeadStage`/`addLeadActivity`.

**Verifikasi:** `tsc`/`eslint`/`build` bersih (71 halaman) · **11 suite test** (89 test) lolos ✅.

**Lanjut (L2–L6):** Kanban pipeline, timeline aktivitas, laporan mingguan otomatis (cron), kesehatan bisnis di dashboard.

---

## 🧭 STATUS & PETA SEKARANG (baca ini dulu)

> Ringkasan kondisi terkini agar sesi berikutnya langsung paham tanpa membaca
> seluruh riwayat. Riwayat sesi ada di bawah.

### Kondisi live saat ini
- **Situs produksi:** `https://lktech.vercel.app` (auto-deploy dari `main`).
- **Pembayaran online:** ✅ aktif di **MODE SANDBOX Mayar** (`MAYAR_MODE=sandbox`, `MAYAR_API_KEY` terisi di Vercel). Uang asli **belum** — perlu akun produksi (lihat di bawah).
- **Unduhan produk digital:** ✅ aktif (`DOWNLOAD_TOKEN_SECRET` terisi, / fallback `MAYAR_API_KEY`).
- **Email ke pembeli:** ⚠️ hanya ke email terdaftar Resend (`lupyariestaa@gmail.com`) — domain belum terverifikasi. **SKIP** sengaja (butuh beli domain). Email ke pembeli umum = 403, dilog, **tidak menggagalkan order**.
- **Webhook:** ✅ `POST /api/webhooks/mayar` menerima `payment.received` (log Vercel terbukti `POST 200`).
- **Catatan regresi Mayar (2026-10-27):** Jangan memetakan `data.id` menjadi ID invoice; Mayar mendokumentasikannya sebagai ID webhook. Webhook kini hanya mencocokkan `invoiceId` jika field invoice eksplisit hadir, tetapi nominal exact, order correlation, token webhook (konfigurasi production fail-closed), dan status payable tetap diwajibkan. Dashboard membedakan nominal mismatch dari isu bukti invoice/transaksi. Pesanan lama yang pernah ditolak **tidak otomatis direkonsiliasi**; verifikasi dan proses ulang webhook/provider atau rekonsiliasi terkontrol tetap diperlukan. Tes: `npm run test:mayar-webhook`, `npm run test:orders`.
- **Diagnostik invoice Mayar (2026-10-28):** Checkout sandbox terbaru tercatat gagal membuat invoice dengan HTTP 401 walau `MAYAR_MODE=sandbox`; order tetap tersimpan sebagai `orphaned`. Periksa pasangan key dan base URL untuk environment yang sama. Endpoint `/api/health/payment` kini menampilkan host API (tanpa rahasia), dan tombol admin “Uji koneksi & izin invoice” memeriksa GET serta akses POST dengan body kosong invalid (tidak membuat invoice). UI checkout menampilkan warning saat invoice gagal, bukan mengesankan pembayaran berhasil dimulai. Jangan rekonsiliasi/tautkan invoice atau tandai lunas tanpa bukti dari Mayar.
- **Pesanan lunas di Mayar tapi tetap “Menunggu Bayar” (2026-10-28):** Webhook `payment.received` adalah satu-satunya jalur otomatis. Bila invoice sudah `paid` di Mayar tetapi order belum berubah, kemungkinan webhook tidak terkirim/tertolak. Dua alat baru: (1) **Pengaturan → Pembayaran → Riwayat Webhook Mayar** (`GET /api/admin/payments/webhook-history`) menampilkan pengiriman terakhir, tujuan, dan balasan endpoint kita (mis. 401 vs ok); (2) tombol **“Periksa pembayaran”** di detail pesanan (`POST /api/admin/orders` `action: "invoice-verify"`) mengambil status invoice langsung dari Mayar dan hanya menandai lunas bila status `paid` dan nominal sama persis. Webhook URL harus didaftarkan di akun Mayar yang sama dengan key (Sandbox di `web.mayar.io` terpisah dari Production `web.mayar.id`), lengkap dengan `?token=MAYAR_WEBHOOK_TOKEN`.
- **Akar masalah terkonfirmasi (2026-10-28):** Riwayat webhook menunjukkan `payment.received` berstatus FAILED dengan log Vercel `[webhook/mayar] token webhook tidak cocok — request ditolak`. Pengiriman 27 Okt SUCCESS, lalu token berubah dan tidak lagi sinkron dengan URL terdaftar. Perbaikan: (a) `GET /api/admin/payments/webhook-history` kini menyamarkan token & mengembalikan `tokenMatches` (boolean, tanpa membocorkan nilai); (b) tombol **“Sinkronkan URL ke Mayar”** (`POST /api/admin/payments/webhook`) menyusun URL dari origin admin + `MAYAR_WEBHOOK_TOKEN` lalu memanggil Mayar `/webhooks/update`, sehingga token tidak perlu disalin manual; (c) `verifyToken` menormalkan tanda kutip/spasi/encoding. Token yang pernah tampil di screenshot sebaiknya dirotasi: perbarui `MAYAR_WEBHOOK_TOKEN`, redeploy, lalu klik sinkronkan sekali.
- **Perbandingan token tahan-encoding (2026-10-28):** Query string men-decode `+` menjadi spasi, sedangkan token base64 dapat berisi `+` literal — penyebab klasik webhook tampak "token tidak cocok" walau token benar (dan membuat panel admin memberi peringatan palsu). `canonicalizeToken()` (`src/lib/webhook-url-pure.ts`) menyamakan `+`/spasi setelah normalisasi, dipakai `verifyToken` **dan** `webhookTokensMatch`. Setelah sinkron berhasil, panel tidak lagi menampilkan peringatan merah dari riwayat lama, melainkan catatan bahwa status terkonfirmasi pada pengiriman berikutnya. Uji: `npm run test:webhook-url`.
- **Checkout percetakan selalu gagal “Data keranjang tidak valid” (2026-10-29):** Akar masalah **bukan** pembayaran. `toPrintCartItem` (`src/lib/cart.ts`) menyimpan salinan tampilan `finishing` **di dalam** `printOptions`, sedangkan `checkoutItemSchema.printOptions` memakai `.strict()` — jadi setiap checkout produk percetakan ditolak `400` di path `items.0.printOptions` sejak fitur harga cetak (commit `4ddce2a`, 25 Okt). Perbaikan: (a) `finishing` dipindah ke `printFinishing` dan tidak lagi masuk `printOptions`; (b) penyusun payload baru `src/lib/checkout-payload-pure.ts` (`toCheckoutItems`) hanya mengirim field yang dikenali server, sehingga keranjang **lama** di `localStorage` ikut sembuh tanpa perlu dikosongkan; (c) `printOptions` tidak lagi `strict` (server tetap menghitung ulang harga dari Firestore, jadi tidak ada penurunan keamanan) dan `variantSlug: ""` diperlakukan sebagai “tanpa varian”; (d) pesan `400` kini menyertakan lokasi field + detail dicatat di log, agar kasus serupa tidak perlu ditebak. Uji: `npm run test:checkout-payload`.

### Cek cepat (endpoint diagnostik)
```
GET https://lktech.vercel.app/api/health/payment
```
Harus mengembalikan `mayar.configured: true`, `download.configured: true`, `email.configured: true`.

### Alur transaksi INSTAN yang SUDAH TERBUKTI (sandbox)
```
/produk → keranjang → checkout → [dibayar? masuk halaman Mayar]
  → bayar → webhook payment.received → order "dibayar"
  → /akun (tab Pesanan) tombol "Unduh produk" → /unduhan/[token]
```
Produk contoh untuk uji: **Template Katalog Produk UMKM** (`template-katalog-umkm`, kategori `software`, Rp149rb) — dari `scripts/seed-product-template-katalog.mjs`.

### Fase roadmap — posisi sekarang
```
Fase Konversi & Closing (docs/2026-10-06-fase-konversi-closing.md)
  ✅ P0  Fondasi pembayaran (invoice Mayar, status order, redirect bayar)
  ✅ P1  Webhook + fulfillment otomatis + unduhan /unduhan/[token]
  ✅ P2  Alur JASA & kedaluwarsa (email jasa+admin, invoice manual, cron expire, panel pembayaran)
  ✅ P3  Bundling & cross-sell (relatedSlugs, "Sering dibeli bersama", kupon bundel)
  ✅ P4  Urgency & trust (badge stok nyata, bukti sosial 7 hari, trust badges)
  ✅ P5  Abandoned checkout (draft server, email pengingat H+1, opt-out, tracking recovery)
  ✅ P6  QA/observability + docs (event tracking, konversi pembayaran di analitik, test transisi status)
  ✅ Upgrade Blog B0–B8 (docs/2026-10-09-upgrade-blog.md) — kode selesai, verifikasi manual tersisa
```

### AUDIT DASHBOARD ADMIN — ADM-12 ✅; P1E E2E emulator ✅; staging/produksi tertunda
Dokumen: [`docs/2026-10-21-audit-dashboard-admin.md`](docs/2026-10-21-audit-dashboard-admin.md).
- ✅ **P0** ADM-01/02; ✅ **P1B** revoke logout.
- ✅ **P1C (2026-10-22, `885831c`):** ADM-03 role `OWNER`/`ADMIN`; ADM-04 sesi 12 jam
  absolut + idle 60 menit + re-auth 10 menit; ADM-08 blokir user saja;
  ADM-12 backup OWNER-only + merge-only + fresh auth.
- 🟡 **P1D (`72bd482`):** **ADM-09 ✅** order+kupon atomik; **ADM-13 ✅** audit
  coverage + Sentry; **ADM-07 🟡** idempotency broadcast + kuota + rate-limit
  destruktif; **ADM-05 🟡** CSP report-only penuh; **ADM-12 🟡** snapshot chunk
  + batch impor → ✅ dilanjutkan di `6f8bba1`.
- ✅ **ADM-12 (`6f8bba1`):** UI daftar snapshot + restore OWNER-only dengan
  re-auth; job `_backup_restore_jobs` bercheckpoint/lock/progres; pre-snapshot
  termasuk `settings/site`; worker cron fail-closed `CRON_SECRET`; merge-only.
  Gate: `test:backup` 25 ✅ · `test:unit` 637 ✅ · build 161/161 ✅ · publik
  24/24 ✅ · auth E2E 9/9 ✅ (restore nyata di emulator). Sisa: uji volume
  produksi/pagination penuh.
- ✅ **P1E (`73a8609`, smoke `5b6af93`):** harness Firebase Emulator + E2E
  auth — 401/403, OWNER-only, cookie `/admin`, absolute/idle expiry, logout
  revoke; suite kini **9/9**; smoke publik 24/24 tanpa emulator.
- 🟡 **Sisa P1:** enforce CSP dan angka kuota backup.
- ⏳ **Runtime:** E2E **emulator** ✅ 9/9; project staging/produksi nyata dan
  popup re-auth Google belum diuji. Jangan klaim alur Google/produksi sudah
  terverifikasi.

### FASE KONVERSI & CLOSING — ✅ SELESAI (kode, P0–P6)
Seluruh fase P0–P6 tuntas di sisi kode.

### ULASAN & RATING PRODUK — ✅ SELESAI (kode, R0–R6)
Tema 3 (Kepercayaan) — ulasan verified-purchase + moderasi + JSON-LD (`docs/2026-10-05-ulasan-rating-produk.md`).

### UPGRADE BERANDA / LANDING PAGE — ✅ SELESAI (kode, H0–H8)
`docs/2026-10-06-task-upgrade-beranda.md` (rencana H0–H8) · `docs/2026-10-06-upgrade-beranda.md` (eksekusi + ringkasan §11).
- ✅ **H0 Audit & dokumen fase** (baseline + keputusan K1–K8).
- ✅ **H1 Struktur & alur persuasi (IA)** (urutan AIDA + anchor id konsisten).
- ✅ **H2 Konten & kejujuran data** (placeholder disembunyikan + bukti sosial nyata).
- ✅ **H3 Sistem konten (konsolidasi)** (`@/lib/services` sumber tunggal; −736 baris duplikat).
- ✅ **H4 Desain & polesan visual** (alternasi latar, reduced-motion, kontras AA, tap 44px).
- ✅ **H5 Seksi produk digital unggulan** (server, `ProductCard`, tersembunyi bila kosong).
- ✅ **H6 SEO & performa** (metadata beranda, JSON-LD `WebSite`, OG, LCP).
- ✅ **H7 Observability & konversi** (`cta_click`, `scroll_depth`, `TrackedLink`).
- ✅ **H8 QA, dokumentasi & rilis** (14 suite/117 test, dokumentasi, rilis).

**Sisa manual (pemilik):** uji browser desktop/mobile, Lighthouse (≥90), preview OG, isi konten asli (testimoni/stat) bila ada.

**NEXT TASK = pilihan pemilik:**
- **Inisiatif roadmap berikutnya** (`docs/2026-10-06-roadmap-pengembangan.md`) — pilih gelombang/inisiatif berikutnya.
- **Langkah manual tersisa** (daftar di bawah): aktifkan cron eksternal (`CRON_SECRET`), akun Mayar produksi, domain + verifikasi Resend.
- **Uji sandbox end-to-end** INSTAN & JASA (`docs/2026-10-06-setup-pembayaran-mayar.md`).
- **Inisiatif roadmap berikutnya** (`docs/2026-10-06-roadmap-pengembangan.md`): Retensi (loyalitas/email marketing), Kepercayaan (alert wishlist), Operasional (audit log, rate-limit/Upstash, laporan otomatis).

### DoD Global (§9) — status
1. ✅ `tsc`/`lint`/`build` bersih + unit test transisi status & kalkulasi bundel.
2. ✅ Uang & akses hanya divalidasi server.
3. ✅ Webhook idempoten & aman; kegagalan terpantau (`observability.ts`).
4. ⏳ Uji sandbox end-to-end INSTAN & JASA (kode siap; verifikasi live = manual).
5. ✅ Backward-compatible.
6. ✅ A11y & mobile-first; `/unduhan/*` noindex.
7. ✅ Dokumentasi fase & `TASK-SELANJUTNYA.md` diperbarui.

### Langkah manual yang MASIH tertunda (milik pemilik)
- **FASE P2 — cron:** set `CRON_SECRET` di Vercel (rahasia acak) → jadwalkan pemanggilan dari cron eksternal ke `GET https://<domain>/api/cron/expire-orders?token=<secret>` → `{ ok:true, expired:N }`. (Vercel Cron bawaan butuh plan Pro, jadi pakai cron eksternal gratis.)
- **FASE P5 — cron pengingat + opt-out:** set `CART_UNSUB_SECRET` (opsional; fallback ke secret lain) → jadwalkan `GET /api/cron/cart-reminders?token=<CRON_SECRET>` (mis. tiap 3 jam).
- **Produksi Mayar:** daftar `web.mayar.id` → verifikasi bisnis → buat API key produksi → set `MAYAR_MODE=production` + `MAYAR_API_KEY` di Vercel → daftarkan webhook produksi (`.../api/webhooks/mayar?token=<MAYAR_WEBHOOK_TOKEN>`) → redeploy.
- **Domain sendiri:** belum dibeli (SKIP) → memblokir verifikasi email Resend & domain kustom.
- **Isi data asli:** portofolio, testimoni, logo klien (SKIP, manual via dashboard).

### Konvensi kerja proyek ini (WAJIB diikuti)
1. **Dokumentasi dulu → baru kode.** Setiap inisiatif besar punya `docs/YYYY-MM-DD-<slug>.md` dengan checklist fase.
2. **Pola sehat:** server-authoritative (harga/status/akses hanya di server), observability (log + status tersimpan), a11y, mobile-first, **backward-compatible** (data lama tetap jalan).
3. **QA tiap fase:** `npx tsc --noEmit` bersih · `npx eslint .` bersih · `npm run build` sukses · unit test (`npm run test:metrics` / `test:fulfillment` / `test:downloads` / `test:expiry` / `test:bundle` / `test:stock` / `test:cart` / `test:status`).
4. **Aman tanpa kredensial:** fitur gateway harus fail-safe (fallback / nonaktif) bila env kosong.
5. **Perubahan rules/env:** update `.env.example` + catat di dokumen (Firestore Rules perlu publish ulang manual).
6. **Git:** commit dengan pesan konvensional (`feat|fix|docs|chore(...)`), push ke `main` → Vercel auto-deploy.

---

## 🎉 Sesi Terakhir — Verifikasi Sandbox P0–P1 & Penyempurnaan Unduhan

**Hasil uji end-to-end (sandbox Mayar):** checkout → invoice Mayar → bayar → webhook `payment.received` → order **`dibayar`** → tombol **Unduh produk** di `/akun` → halaman `/unduhan/[token]`. **LOLOS.** ✅

**Perbaikan & tambahan (kode, sudah di-commit):**

| Kode | Masalah/Perubahan |
| --- | --- |
| **Bugfix mobile** | Invoice Mayar HTTP 400 "Validation Error" karena `mobile` kosong (padahal required) → checkout jatuh ke WhatsApp. Kini dikirim no. WhatsApp profil / fallback no. situs. |
| **Bugfix file size** | `size: undefined` ditolak Firestore → token unduhan gagal dibuat. Kini berkas dibersihkan sebelum disimpan. |
| **Aksi admin "Buat / kirim ulang unduhan"** | `POST /api/admin/orders {action:"fulfill"}` + tombol di detail order: segarkan berkas pada token order (mis. berkas baru ditambahkan setelah bayar), tampilkan link, kirim ulang email. |
| **Diagnostik `/api/health/payment`** | Cek status env Mayar/download/email (tanpa bocorkan kunci). |
| **UI keranjang** | Tampilkan alasan server saat jatuh ke WhatsApp (pesan `warning`). |
| **Seed** | `scripts/seed-product-template-katalog.mjs` — produk digital contoh "Template Katalog Produk UMKM" (Rp149rb, kategori `software`). |

**Verifikasi:** `tsc`/`eslint`/`build` bersih ✅ · test (metrics 6 · fulfillment 5 · downloads 5) lolos ✅.

**⚠️ Catatan:** email ke pembeli umum = 403 (domain Resend belum diverifikasi) — **SKIP** (lihat §5). Unduhan tetap bisa via `/akun`.

**Langkah manual tersisa:** daftar akun Mayar **produksi** (`web.mayar.id`) + verifikasi bisnis → set `MAYAR_MODE=production` + `MAYAR_API_KEY` produksi di Vercel → daftarkan webhook produksi → redeploy.

---

## 🎉 Sesi Terakhir — FASE P1: Webhook & Fulfillment Otomatis (unduhan)

Fase P1 dari `docs/2026-10-06-fase-konversi-closing.md` **selesai di sisi kode** (uji sandbox live = manual, menunggu akun Mayar).

| Area | Hasil |
| --- | --- |
| **Webhook** | `src/app/api/webhooks/mayar/route.ts` — event `payment.received`: verifikasi token, korelasi order (`extraData.orderId`), idempoten (`markOrderPaid`), **cocokkan nominal**, fulfillment best-effort, selalu 200 |
| **Fulfillment** | `src/lib/order-payment.ts` — `fulfillOrder` (kumpulkan berkas → token → email) & `notifyOrderAwaitingConfirmation` (JASA) |
| **Unduhan** | `src/lib/downloads.ts` + `src/lib/download-token.ts` (HMAC, teruji) — koleksi `downloads/{tokenId}`, batas unduh, kedaluwarsa |
| **Halaman** | `/unduhan/[token]` (validasi + daftar berkas) + `/api/downloads/[token]/[index]` (redirect + catat hit); **noindex** |
| **Produk** | Field `downloadable` (`Product` + normalisasi + form admin `DownloadableEditor` + schema API) |
| **Email** | `sendOrderPaidToBuyer` — "Pembayaran Diterima" + **link unduhan** |
| **`/akun`** | Tab Pesanan: tombol **Bayar sekarang** & **Unduh produk** (bila sudah lunas) |
| **Env** | `MAYAR_WEBHOOK_TOKEN`, `DOWNLOAD_TOKEN_SECRET`, `DOWNLOAD_LINK_DAYS`, `DOWNLOAD_MAX_HITS` |
| **Test** | `npm run test:downloads` (5) — sign/verify token & penolakan token palsu |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ · test (metrics 6 · fulfillment 5 · downloads 5) lolos ✅.

**⚠️ Langkah manual (produksi):**
- Daftarkan URL webhook di dashboard Mayar → Integration → Webhook: `https://<domain>/api/webhooks/mayar?token=<MAYAR_WEBHOOK_TOKEN>`.
- Isi `DOWNLOAD_TOKEN_SECRET` (hasil `openssl rand -base64 32`) — bila kosong, unduhan nonaktif (fail-closed).
- Set produk digital: buka `/admin/products` → isi **Unduhan Otomatis** (nama + URL berkas Cloudinary).
- Uji sandbox: checkout produk digital → bayar → webhook → status `dibayar` → email link unduhan → `/unduhan/<token>`.

**Backlog P1 → lanjut:** FASE **P2** (alur JASA & invoice manual + cron kedaluwarsa + panel pembayaran admin) → P3 bundling → P4 urgency → P5 abandoned checkout → P6 QA/observability.

---

## 🎉 Sesi Terakhir — FASE P0: Fondasi Pembayaran Online (Mayar.id)

Fase P0 dari `docs/2026-10-06-fase-konversi-closing.md` **selesai di sisi kode** (uji sandbox live = manual, menunggu API key).

| Area | Hasil |
| --- | --- |
| **Env** | `.env.example`: `MAYAR_API_KEY`, `MAYAR_MODE` (sandbox/production), `MAYAR_BASE_URL`, `MAYAR_INVOICE_TTL_MINUTES` |
| **Klien Mayar** | `src/lib/mayar.ts` (server-only) — `createInvoice` (`POST /hl/v2/invoices/create`), `getInvoice` (`GET /hl/v2/invoices/{id}`), `isMayarConfigured`, `getMayarMode`. Base URL dari env (tak hardcode) |
| **Tipe** | `src/lib/payment-types.ts` (safe-klien): `OrderPayment`, `PaymentStatus` + label/badge, `FulfillmentType` |
| **Status order** | `order-types.ts`: +4 status (`menunggu_bayar`, `dibayar`, `menunggu_konfirmasi`, `kedaluwarsa`); `normalizeOrder` backward-compat; `PENDING_PAYMENT_STATUSES` |
| **Fulfillment** | `src/lib/order-fulfillment.ts` — kategori → INSTAN/JASA (jasa & campuran → JASA) |
| **Order** | `createOrder` simpan `payment`+`fulfillment`; `updateOrderPayment`; `markOrderPaid` (idempoten, siap P1) |
| **Checkout** | `POST /api/orders`: INSTAN → invoice Mayar → kembalikan `payUrl`; JASA → `menunggu_konfirmasi`; **fallback WhatsApp** bila gateway kosong/gagal |
| **UI** | Keranjang: redirect ke halaman bayar (INSTAN) / pesan konfirmasi (JASA); `/akun` tab Pesanan: tombol **Bayar sekarang** + info kedaluwarsa; admin: badge status, kartu metrik **Menunggu Bayar**/**Perlu Konfirmasi**, panel pembayaran di detail order |
| **Kupon** | Restore kuota juga saat transisi → `kedaluwarsa` (`KP-C2`); hard-delete order diizinkan untuk status belum-diproses |
| **Test** | `npm run test:fulfillment` (5 test) + `test:metrics` diperluas (kedaluwarsa dikecualikan) |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ · `npm run test:metrics` (6) & `test:fulfillment` (5) lolos ✅.

**⚠️ Wajib manual (produksi):**
- Daftar akun Mayar + sandbox → buat API key → isi `MAYAR_API_KEY` (+ `MAYAR_MODE`) di Vercel.
- Uji sandbox end-to-end: checkout produk instan → invoice → bayar → **status belum otomatis** (webhook = FASE P1).
- Tanpa `MAYAR_API_KEY`, checkout otomatis **fallback ke WhatsApp** (aman, tidak error).

**Backlog P0 → lanjut:** FASE **P1** (webhook `/api/webhooks/mayar` + `markOrderPaid` + fulfillment unduhan `/unduhan/[token]`). Fondasi (`markOrderPaid`, `payment` model) sudah disiapkan.

---

## 🎉 Sesi Terakhir — Fase Detail Konversi & Closing

Membuat dokumen fase detail `docs/2026-10-06-fase-konversi-closing.md` (Rencana). Keputusan yang diambil:
- **Gateway: Mayar.id** (onboarding produksi ringan) — **API V2**, invoice + webhook `payment.received`.
- **Fulfillment DUA jalur:** produk instan (template/software/ebook) → **unduhan otomatis**; produk **jasa** (website/aplikasi) → **konsultasi/konfirmasi dulu** (bukan invoice otomatis; catatan kepatuhan Mayar MoR yang tak mendukung jasa manusia).
- Alur checkout baru: INSTAN → `menunggu_bayar` → bayar → `dibayar` → unduhan; JASA → `menunggu_konfirmasi`.
- 7 fase (P0–P6): fondasi pembayaran, webhook+fulfillment, alur jasa+kedaluwarsa, bundling, urgency, abandoned checkout, QA.

**Tidak ada perubahan kode** — sesi ini perencanaan.

**Langkah manual:** daftar akun Mayar + sandbox, buat API key, lalu eksekusi mulai FASE P0.

---

## 🎉 Sesi Sebelumnya — Roadmap Pengembangan (Konsep & Arah Lanjutan)

Membuat dokumen keputusan pengembangan `docs/2026-10-06-roadmap-pengembangan.md` berdasarkan audit kondisi sistem aktual. Isi: baseline kekuatan & celah, 4 tema (Konversi/Retensi/Kepercayaan/Operasional), matriks nilai-vs-usaha, 4 gelombang eksekusi, dan rekomendasi prioritas.

**Tidak ada perubahan kode** — sesi ini hanya perencanaan (dokumen).

**Rekomendasi urutan:** Pembayaran online (P0) → Ulasan & rating (P0) → Bundling → Loyalitas → Email marketing → CRM lead → Operasional (audit log, Upstash, laporan).

**Langkah manual:** pilih gelombang/inisiatif yang disetujui → buat dokumen fase detail per inisiatif.

---

## 🎉 Sesi Sebelumnya — Remediasi Audit Email/Kupon/Analitik (R0–R7)

Menuntaskan seluruh temuan audit (`docs/2026-10-05-audit-email-kupon-analitik.md`, FASE R0–R7):

| Kode | Temuan | Perbaikan |
| --- | --- | --- |
| **AN-C1** | `completionRate` salah (penyebut seluruh riwayat) | Rumus per-jendela `selesai/(total−batal)` di `metrics-spec.ts` |
| **AN-C2** | Query analitik tarik seluruh koleksi | `where(createdAtISO>=cutoff)` + `.select(...)` |
| **AN-H1/H2/H4** | Bruto≠netto, definisi ambigu, label kartu | Label eksplisit + spec metrik tunggal |
| **KP-C1** | Kuota non-atomik + redeem fire-and-forget | Transaksi atomik (reservasi sebelum order + rollback) |
| **KP-C2** | Kuota tak dikembalikan saat batal/hapus | `restoreCouponUsage` idempoten |
| **KP-H1/H2/H3** | Batas per-user, kode duplikat, tanggal fail-open | Subkoleksi `redemptions`, penanda `couponCodes/{code}`, schema fail-closed |
| **EM-C1/C2/C3** | Email gagal senyap/ganda/domain test | Retry+status di order, idempotensi, banner domain |
| **EM-H3** | Settings async (race serverless) | `after()` dari `next/server` |
| **XL-1/XL-2/XL-4/XL-5** | Definisi omzet, lifecycle, observability, SITE_URL | Spec metrik, lifecycle batal=restore+email, panel email/kupon, peringatan produksi |

**Fitur baru:** halaman publik **`/promo`** (+ prefill `?promo=` + banner di `/produk`), **delta %** di analitik, **ekspor CSV** analitik, **drill-down** klik batang, **a11y grafik** (tabel sr-only + roving tabindex + sentuh), **kirim ulang + riwayat email** per order, **statistik per kupon**, **soft-delete/restore kupon**.

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (68 halaman) · `npm run test:metrics` lolos ✅ (4 test).

**⚠️ Wajib manual:** publish ulang **Firestore Rules** (koleksi baru: `couponCodes`, subkoleksi `orders/{id}/emails` & `coupons/{id}/redemptions`) + uji browser + deploy.

**Backlog:** `AN-P3` (agregasi harian) ✅ materialisasi `analytics_daily`; `KP-P3`/`XL-3` (rate-limit terdistribusi Redis/Upstash); `EM-P2` (webhook Resend) 🟢 **kode selesai 2026-10-26** — aktivasi butuh `RESEND_WEBHOOK_SECRET` + domain terverifikasi (lihat `TUGAS-MANUAL.md` M7).

---

## 🎉 Sesi Sebelumnya — Dashboard Analitik Penjualan

Halaman analitik penjualan (`docs/2026-10-05-analitik-penjualan.md`, A0–A7):

| Fase | Hasil |
| --- | --- |
| A1 | Agregasi server-only `src/lib/sales-analytics.ts` (+ tipe aman-klien `sales-analytics-types.ts`): seri harian, totals, AOV, tingkat selesai, status, produk terlaris |
| A2 | API `/api/admin/analytics?days=&mode=` + klien `admin-analytics-api.ts` |
| A3 | Halaman **`/admin/analytics`** + `analytics-dashboard` (toggle periode 7/30/90 + mode omzet + kartu ringkasan) |
| A4 | `sales-chart.tsx` — grafik batang **CSS murni** (tanpa dependensi) + a11y; grafik omzet & jumlah pesanan |
| A5 | **Produk terlaris** + **distribusi status** (bar komposisi) |
| A6 | Menu **"Analitik"** di nav + tautan dari Ringkasan; polish |
| A7 | QA: `tsc`/`lint`/`build` bersih ✅ (68 halaman) |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (68 halaman).

**Sisa manual:** uji browser (`/admin/analytics`: toggle periode, grafik, produk terlaris, status) + deploy.

---

## 🎉 Sesi Sebelumnya — Kupon / Diskon

Sistem promo end-to-end (`docs/2026-10-05-kupon-diskon.md`, K0–K8):

| Fase | Hasil |
| --- | --- |
| K1 | Logika inti `src/lib/coupons.ts` (`computeDiscount`, `validateCoupon`) + data layer + `coupon-types.ts` |
| K2 | Model order: `OrderCoupon`, `subtotal`, `coupon` (+ normalizer backward-compat) |
| K3 | API admin `/api/admin/coupons` (CRUD + summary) + klien + ekspor CSV |
| K4 | Halaman **`/admin/coupons`** + manager (daftar, form buat/edit, aktif/nonaktif, hapus); menu "Kupon" |
| K5 | API **validasi** `/api/coupons/validate` + komponen **`CartCoupon`** di keranjang |
| K6 | **Checkout server-authoritative**: validasi & hitung diskon di server, `total = subtotal − diskon`, kuota dicatat (`redeemCoupon`) |
| K7 | Diskon tampil di **pesan WhatsApp**, **email** (konfirmasi/status), & **detail order admin** |
| K8 | QA: `tsc`/`lint`/`build` bersih ✅ (67 halaman) |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (67 halaman).

**Sisa manual:** uji browser (buat kupon di `/admin/coupons` → pakai kode di `/keranjang` → checkout; cek diskon di WhatsApp/email/admin) + deploy.

---

## 🎉 Sesi Sebelumnya — Email Transaksional ke Pembeli

Email otomatis ke pembeli (`docs/2026-10-05-email-transaksional-pembeli.md`, E0–E7):

| Fase | Hasil |
| --- | --- |
| E1–E2 | Modul **`src/lib/email-order.ts`**: email konfirmasi + template HTML ber-brand (status: diproses/selesai/dibatalkan) |
| E3 | **Konfirmasi pesanan** dikirim ke pembeli saat checkout (`POST /api/orders`) |
| E4 | **Update status** dikirim ke pembeli saat admin ubah status (`getOrderById` + `sendOrderStatusToBuyer`); status `baru` dilewati |
| E5 | **Toggle di Pengaturan** (`notifyBuyerOnOrder`/`notifyBuyerOnStatus`) + teks di `/keranjang` |
| E6 | `.env.example` (`ORDER_REPLY_TO`); dokumentasi |
| E7 | QA: `tsc`/`lint`/`build` bersih ✅ (66 halaman) |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (66 halaman).

**⚠️ Wajib untuk produksi:** **verifikasi domain di Resend** agar email terkirim ke pembeli umum (lihat §10 dokumen). Tanpa itu, hanya ke alamat terdaftar Resend.

**Sisa manual:** verifikasi domain Resend + uji email (checkout → konfirmasi; ubah status → update) + deploy.

---

## 🎉 Sesi Sebelumnya — Modul Pengguna & Nomor WhatsApp

Profil user + modul admin "Pengguna" (`docs/2026-10-05-modul-pengguna-dan-whatsapp.md`, U0–U8):

| Fase | Hasil |
| --- | --- |
| U1 | **Nomor WhatsApp** di profil (`/akun` → tab Profil); validasi + normalisasi; tersimpan via PATCH `/api/user/profile` |
| U2 | Data layer `admin-users.ts` — gabung `users` × `orders` (jumlah pesanan, total belanja, sudah/belum pesan) |
| U3 | API `/api/admin/users` (list/summary/blokir/hapus) + `/api/admin/users/[uid]` (detail + pesanan) |
| U4 | Halaman **`/admin/users`** — kartu statistik, toolbar (cari/filter), tabel responsif, **ekspor CSV**; menu "Pengguna" di nav |
| U5 | **Detail user** (dialog) + riwayat pesanan + aksi blokir |
| U6 | **Blokir/unblokir** + **hapus user** (konfirmasi) |
| U7 | Kartu **UserSnapshot** di Ringkasan dashboard; polish |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (66 halaman).

**Sisa manual:** uji browser (login Google → isi no. WA di `/akun`; buka `/admin/users`: cari, filter, detail, blokir, hapus, ekspor CSV) + deploy.

---

## 🎉 Sesi Sebelumnya — Portal Akun Pengguna (Perluasan)

`/akun` diubah dari "profil + riwayat" menjadi **portal ber-tab** (`docs/2026-10-05-portal-akun-pengguna.md`, F0–F7):

| Fase | Hasil |
| --- | --- |
| F1 | **Data & API**: perluasan `UserProfile` (`wishlist`/`addresses`), CRUD di `user-profile.ts`, API `/api/user/wishlist` & `/api/user/addresses`, `PATCH /api/user/profile` (edit nama) |
| F2 | **Portal ber-tab** (`account-tabs`) — Ringkasan/Pesanan/Favorit/Alamat/Profil, sinkron `?tab=` |
| F3 | **Tab Profil** — edit nama (email read-only) |
| F4 | **Tab Pesanan** — detail + **"Pesan lagi"** (isi keranjang) |
| F5 | **Tab Favorit** — wishlist server (`WishlistProvider`) + tambah ke keranjang |
| F6 | **Tab Alamat** — CRUD + tandai utama |
| F7 | **Entry point**: tombol favorit di kartu & detail produk; polish, QA, docs |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (65 halaman).

**Sisa manual:** uji browser (login Google → `/akun`: tab, pesan lagi, favorit, alamat, edit nama) + deploy.

---

## 🎉 Sesi Sebelumnya — Halaman Harga / Paket Publik (`/harga`)

Halaman harga khusus dibangun (`docs/2026-10-03-halaman-harga-publik.md`, F0–F7):

| Fase | Hasil |
| --- | --- |
| F1 | `src/lib/pricing.ts` (tabel banding + FAQ harga) · "Professional" → **"Profesional"** · "Harga" masuk `PAGE_NAV_LINKS` & `NAV_LINKS` |
| F2 | Halaman **`/harga`** + layout dalam (Navbar/Footer/Cursor) — hero + kartu paket + **CTA WhatsApp per paket** + metadata/SEO |
| F3 | **`PricingTable`** (banding Basic/Profesional/Enterprise, responsif scroll-x) + **FAQ harga** (akordeon) |
| F4 | Section harga beranda → tautan **"Lihat semua paket & bandingkan"** ke `/harga` |
| F5 | `/harga` masuk **sitemap** + JSON-LD (`BreadcrumbList`, `OfferCatalog`) + tracking CTA |
| F6 | Dokumentasi diperbarui |
| F7 | QA: `tsc`/`lint`/`build` bersih ✅ (65 halaman) |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (65 halaman).

**Sisa manual:** uji browser (`/harga` desktop & mobile) + deploy.

---

## 🎉 Sesi Sebelumnya — Peningkatan Blog (SEO & Discovery)

Blog diperkaya untuk SEO & penemuan konten (`docs/2026-10-03-peningkatan-blog-seo-discovery.md`):

| Fitur | Hasil |
| --- | --- |
| Halaman **kategori** | `/blog/kategori/[category]` (SSG, metadata, JSON-LD `CollectionPage`+`ItemList`+`BreadcrumbList`) |
| Halaman **tag** | `/blog/tag/[tag]` (struktur sama) |
| **RSS feed** | `/blog/rss.xml` (RSS 2.0 + autodiscovery) |
| **Artikel terkait** | relevan (skor kategori + tag), bukan sekadar terbaru |
| **Filter tag** | di `/blog` (kategori + tag, dengan jumlah) |
| **Navigasi** | tag & kategori jadi tautan (kartu & detail) |
| **Structured data** | JSON-LD `Blog` di list, `BlogPosting`+`BreadcrumbList` di detail |
| **Sitemap** | memuat seluruh URL kategori & tag |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (47 halaman).

**⚠️ Catatan:** koleksi Firestore `articles` **masih kosong** — blog belum punya artikel. Tambahkan lewat `/admin/blog` (atau minta seed 3 artikel contoh).

---

## 🎉 Sesi Sebelumnya — Analytics & Monitoring + Verifikasi Sistem Media

### A. Sistem Media M1–M6 (verifikasi)
Ternyata sistem media **sudah selesai** pada commit `b44822a` (data layer, API bulk/usage/scan/orphans/tags/collections/audit, UI dashboard lengkap + crop, adopsi `alt`). Sesi ini hanya **memverifikasi** (`tsc`/`lint`/`build` bersih) & **memperbarui status dokumen** dari "Rencana" → "Selesai".

### B. Sentry (error tracking)
`@sentry/nextjs` dipasang **manual** (client/server/edge + `global-error.tsx` + `error.tsx`), dibungkus di `next.config.ts`. **Aman nonaktif tanpa DSN** — tidak mengirim apa pun bila `NEXT_PUBLIC_SENTRY_DSN` kosong.

| File | Peran |
| --- | --- |
| `src/lib/sentry.ts` | Opsi bersama (DSN dari env, environment, sample rate, tanpa PII) |
| `src/instrumentation-client.ts` | Init Sentry browser (+ router transition) |
| `src/sentry.server.config.ts` / `src/sentry.edge.config.ts` | Init server & edge |
| `src/instrumentation.ts` | Register per-runtime + `onRequestError` |
| `src/app/global-error.tsx` | Error boundary root → `captureException` |
| `next.config.ts` | `withSentryConfig` (skip upload source map bila tanpa token) |

### C. Event tracking konversi (Vercel Analytics)
`src/lib/analytics.ts` (pembungkus `track()` yang aman/tanpa-PII) + komponen `src/components/tracked-wa-button.tsx`.

| Event | Titik |
| --- | --- |
| `whatsapp_click` | `hero`, `navbar-mobile`, `cta-contact`, `pricing`, `layanan-hero`, `layanan-detail-*`, `layanan-package`, `portofolio-*`, `blog-detail`, `kontak-cta`, `footer` |
| `lead_submitted` / `lead_fallback_whatsapp` | Form kontak |
| `add_to_cart` | `cart-provider` (terpusat) |
| `checkout` | `cart-view` |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅ (46 halaman).

**⚠️ Langkah manual (produksi):**
- Isi **`NEXT_PUBLIC_SENTRY_DSN`** di Vercel (opsional `SENTRY_ORG`/`SENTRY_PROJECT`/`SENTRY_AUTH_TOKEN`).
- Aktifkan **Analytics** di dashboard Vercel (Project → Analytics).

---

## 🎉 Sesi Sebelumnya — Upgrade Sistem Layanan

Upgrade sistem layanan (`docs/2026-10-02-upgrade-sistem-layanan.md`, F0–F6) **selesai**:

| Fase | Hasil |
| --- | --- |
| F1 | **Sumber layanan hardcoded** (`src/lib/services.ts`) — tidak lagi dikelola dashboard |
| F2 | `/layanan` jadi **landing section bergantian** per layanan + CTA "Lihat Detail"/"Konsultasi" + FAQ + alur kerja + CTA penutup |
| F3 | Detail layanan kaya: **"Apa saja yang bisa dibuat"** (Website & Mobile: 8 jenis + 8 untuk mobile) & **"Cocok untuk"** |
| F4 | **Paket** dengan badge "Rekomendasi" + **CTA WhatsApp per paket** + **tabel banding**; hero & sidebar kaya |
| F5 | **Menu/halaman/manager/API "Layanan" dihapus** dari dashboard |
| F6 | Metadata + JSON-LD Service + tagline di kartu |
| — | Gambar ilustrasi per layanan (`public/layanan/*.png`) di landing `/layanan` |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅.

**Sisa manual:** uji browser + deploy.

---

## 🎉 Sesi Sebelumnya — Upgrade Sistem Portfolio (F1–F7)

Upgrade sistem portfolio berdasarkan `docs/2026-10-02-upgrade-sistem-portfolio.md`
—— **F1–F6 selesai**; F7 = uji browser & deploy (manual).

| Fase | Hasil | Status |
| --- | --- | --- |
| F1 | Field `featured`/`order` + **generalisasi galeri** (`MediaGallery`/`MediaLightbox`, dipakai Produk & Portfolio) | ✅ |
| F2 | **Detail profesional**: galeri interaktif (thumbnail+lightbox), metrics dinamis, tags, "proyek terkait" relevan, OG image, ratio 16:9 | ✅ |
| F3 | **Daftar kuat**: search + filter kategori & tema + sort + URL state + pagination + empty state | ✅ |
| F4 | **Dashboard**: kelola gambar proyek (MediaPicker+reorder+set cover), toggle Unggulan, urutan, kategori datalist, validasi | ✅ |
| F5 | Penanda **"Contoh"** untuk data demo | ✅ |
| F6 | **SEO**: JSON-LD per proyek (`CreativeWork`+`BreadcrumbList`) + sitemap `lastModified` nyata | ✅ |
| F7 | QA statis ✅ · uji browser & deploy | ⏳ manual |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅.

**Sisa manual:** uji browser (galeri, search/filter/sort, kelola gambar, JSON-LD) + isi data asli proyek + deploy.

---

## 🎉 Sesi Sebelumnya — Revisi Sistem Produk

Revisi 5 poin sistem produk (`docs/2026-10-02-revisi-sistem-produk.md`, FASE 0–7) **selesai**:

| # | Revisi | Hasil |
| --- | --- | --- |
| 1 | Galeri manual → MediaPicker | Field galeri admin pakai `MediaPickerDialog mode="multiple"` + crop 16:9 + reorder/hapus |
| 2 | Galeri statis → interaktif | `ProductGallery` (thumbnail klik → ganti besar) + `ProductLightbox` (navigasi/keyboard) |
| 3 | Ratio 16:9 | Semua gambar produk (`aspect-video` + `object-cover`) — kartu, cover, galeri, thumbnail |
| 4 | Kanvas paket | `VariantCanvas` — pan (drag) + zoom `+/−` + reset/"Sesuaikan" |
| 5 | Alur pilih paket | `ProductPurchasePanel` di sidebar — CTA **disabled sampai paket dipilih** |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅.

**Sisa manual:** uji browser (galeri, lightbox, kanvas touch, alur pilih paket) + deploy.

---

## 🎉 Sesi Sebelumnya — Perbaikan Bug Integrasi Orders (pasca-rilis)

Pemilik melaporkan: **riwayat pesanan pembeli kosong** padahal order masuk di dashboard admin.

**Akar masalah:** composite index Firestore. Query `where(uid)` + `orderBy(createdAtISO)` menuntut composite index; index belum ada → query gagal → riwayat kosong (kegagalan ditelan best-effort). Investigasi juga menemukan bug tersembunyi kedua (filter status admin).

| Kode | Perbaikan |
| --- | --- |
| `getOrdersByUser` | Buang `orderBy` dari query → urutkan di memori (riwayat pembeli pulih) |
| `getOrdersPage` | `orderBy` saja + saring status di memori (filter admin pulih) |
| `firestore.indexes.json` | Baru — index `orders` untuk kesiapan skala; registrasi di `firebase.json` |
| `EmailNotifier` | Teks menyebut notifikasi lead **&** pesanan |

**Verifikasi:** diuji langsung via Admin SDK (query sekarang mengembalikan data) ✅ · tsc/lint/build bersih ✅.

**Sisa manual:** uji di produksi setelah deploy — buka `/akun` (riwayat muncul), filter status di `/admin/orders`.

---

## 🎉 Sesi Sebelumnya — Modul Admin Orders/Pesanan

Halaman **Pesanan** admin dibangun dari nol (`docs/2026-10-02-orders-admin-module.md`, FASE 0–7):

| Fase | Hasil |
| --- | --- |
| 1 | Data layer: `getOrdersPage/summary/updateStatus/delete` + util `format.ts` |
| 2 | API `GET/PATCH/DELETE /api/admin/orders` (+`?summary=1`) + klien `admin-orders-api.ts` |
| 3 | Halaman `/admin/orders` + `orders-manager.tsx` (list, filter, cari, detail dialog, ubah status, ekspor CSV, pagination); nav grup **"Toko"** |
| 4 | Badge generik **`newOrders`** (lead + order satu hook) + **email notifikasi order** |
| 5 | Metrik pesanan di dashboard overview (Total/Baru/Diproses/Omzet) |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅.

**Sisa manual (belum otomatis):**
- [ ] Uji browser: buat order → muncul di `/admin/orders`; filter/cari/detail/ubah status/ekspor.
- [ ] Uji badge pesanan & email notifikasi; cek metrik di dashboard.
- [ ] **Deploy**: `git push` ke `main` → Vercel → uji produksi.

---

## 🎉 Sesi Sebelumnya — Upgrade Sidebar Dashboard Admin

Upgrade menyeluruh sidebar dashboard admin berdasarkan
`docs/2026-10-02-sidebar-dashboard-upgrade.md` (FASE 0–7) **selesai**:

| Fase | Hasil |
| --- | --- |
| 1 | Config nav terpusat (`src/lib/admin-nav.ts`) + komponen baru `components/admin/sidebar/*` |
| 2 | **A11y**: drawer conditional-render + `role="dialog"`/`aria-modal`, focus trap + restore (`use-drawer-focus`), `inert` konten saat drawer buka, `id="konten"` (SkipLink hidup di admin), touch target ≥44px, **fix modified-click** (Ctrl/Cmd+Click buka tab baru) |
| 3 | **IA**: grouping menu + section label; header judul jadi `<p>` (tak lagi dobel h1); metadata `title` per halaman |
| 4 | **Fitur**: badge lead baru, **mode rail** desktop (persist `localStorage`), **user menu** di footer sidebar |
| 5 | **Polish**: rail marker item aktif, scroll-fade nav, animasi backdrop/drawer |
| 6 | **Command palette** `Ctrl/Cmd+K` + shortcut `[` toggle rail + tombol cari di header |

**Verifikasi:** `npx tsc --noEmit` bersih ✅ · `npx eslint .` bersih ✅ · `npm run build` sukses ✅.

**Sisa manual:** uji manual browser + deploy (belum diverifikasi sebelum sesi Orders).

---



## ✅ Sudah Selesai (ringkasan)

| # | Fitur | Status |
| --- | --- | --- |
| 1 | Landing page (hero, layanan, keunggulan, proses, stats, testimoni, harga, FAQ, CTA, footer) | ✅ |
| 2 | Halaman Layanan (daftar + detail per layanan) | ✅ |
| 3 | Halaman Portofolio (galeri + studi kasus) | ✅ |
| 4 | Halaman Kontak + form ke Firestore (+ fallback WhatsApp) | ✅ |
| 5 | Dashboard Admin (login Firebase Auth, kelola lead & media) | ✅ |
| 6 | Cloudinary signed upload (gambar portofolio) | ✅ |
| 7 | SEO / Performa / Aksesibilitas (metadata, robots, sitemap, JSON-LD, OG image, favicon) | ✅ |
| 8 | Deploy ke Vercel (live di `lktech.vercel.app`) | ✅ |
| 9 | Data kontak dinamis (halaman Pengaturan dashboard) | ✅ |
| 10 | CRUD Portofolio dari dashboard | ✅ |
| 11 | Notifikasi email saat lead masuk (Resend) | ✅ |
| 12 | Blog/Artikel + CRUD dari dashboard | ✅ |
| 13 | Upload gambar sampul langsung di editor blog (`/admin/blog`) | ✅ |
| 14 | Ekspor CSV lead (menghormati pencarian & filter) | ✅ |
| 15 | Grafik tren lead 14 hari terakhir di dashboard | ✅ |
| 16 | Vercel Analytics (`@vercel/analytics`) terpasang di layout | ✅ |
| 17 | Kelola **Layanan** dari dashboard (CRUD penuh termasuk detail, fitur, paket, FAQ) | ✅ |
| 18 | Kelola **FAQ** beranda dari dashboard | ✅ |
| 19 | Kelola **Harga/Paket** beranda dari dashboard | ✅ |
| 20 | Kelola **Konten Beranda** (Keunggulan, Alur Kerja, Statistik, Testimoni) dari dashboard | ✅ |
| 21 | Upgrade dashboard: full-width, header dinamis, toast konsisten, rate limit lead, guard akses admin | ✅ |
| 22 | Upgrade sidebar dashboard: grouping menu, badge lead, mode rail, user menu, a11y drawer (focus trap/dialog), command palette `Ctrl+K` | ✅ |
| 23 | Modul admin Orders/Pesanan: halaman `/admin/orders`, API admin, badge pesanan, notifikasi email order, metrik dashboard | ✅ |
| 24 | Revisi sistem produk: galeri via MediaPicker, lightbox galeri, ratio 16:9, kanvas paket (pan+zoom), alur wajib pilih paket | ✅ |
| 25 | Upgrade portfolio F1–F3: generalisasi galeri, detail profesional, daftar (search/filter/sort/URL/pagination) | ✅ |
| 26 | Upgrade portfolio F4–F6: kelola gambar di form, featured/urutan, badge Contoh, JSON-LD + sitemap | ✅ |
| 27 | Upgrade sistem layanan: landing bergantian, detail hardcoded kaya (Website & Mobile), paket+CTA+tabel banding, hapus menu dashboard | ✅ |
| 28 | Peningkatan blog: kategori, tag, RSS, JSON-LD, artikel terkait + seed 3 artikel | ✅ |
| 29 | Sentry error tracking + event tracking konversi (Vercel Analytics) | ✅ |
| 30 | Halaman harga publik `/harga`: kartu paket, tabel banding, FAQ harga, sitemap, JSON-LD | ✅ |
| 31 | Portal akun pengguna: tab (ringkasan/pesanan/favorit/alamat/profil), pesan lagi, wishlist server, alamat, edit profil | ✅ |
| 32 | Modul Pengguna admin: nomor WhatsApp di profil, halaman `/admin/users` (statistik, cari/filter, detail, blokir, hapus, ekspor CSV) | ✅ |
| 33 | Enforcement blokir user: cegah checkout/keranjang/wishlist/alamat (server `requireActiveUser` + banner & disable UI) | ✅ |
| 34 | Email transaksional ke pembeli: konfirmasi pesanan + update status (template ber-brand, toggle di Pengaturan) | ✅ |
| 35 | Kupon/diskon: modul admin `/admin/coupons`, validasi & penerapan di keranjang, checkout server-authoritative, diskon tampil di WhatsApp/email/admin | ✅ |
| 36 | Dashboard analitik penjualan `/admin/analytics`: grafik omzet & tren pesanan (7/30/90 hari), AOV, produk terlaris, distribusi status | ✅ |
| 37 | Remediasi audit Email/Kupon/Analitik (R0–R7): akurasi completionRate, query terfilter, kuota kupon atomik+restore, email retry+idempotensi+status, observability, konsistensi metrik, halaman `/promo`, delta analitik, drill-down, a11y grafik | ✅ |

---

## 🔜 Belum Terselesaikan

### Prioritas Menengah

#### 0. Remediasi Audit Email/Kupon/Analitik — ✅ SELESAI (R0–R7)
Lihat `docs/2026-10-05-audit-email-kupon-analitik.md`. Seluruh temuan kritis/mayor ditangani.
**Backlog opsional (butuh infra):** `AN-P3` agregasi harian `analytics_daily` ✅ (2026-10-13), `KP-P3`/`XL-3` rate-limit terdistribusi (Redis/Upstash), `EM-P2` webhook Resend 🟢 kode selesai (2026-10-26; aktivasi butuh `RESEND_WEBHOOK_SECRET`, lihat `TUGAS-MANUAL.md` M7).

#### 1. Analytics & Monitoring
- [x] Pasang **Vercel Analytics** (`@vercel/analytics` + `<Analytics />` di `layout.tsx`). ⚠️ **Aktifkan di dashboard Vercel** (Project → Analytics) agar data mulai terkumpul.
- [x] Pasang **error tracking (Sentry)** — `@sentry/nextjs` (client/server/edge + `global-error`), aman nonaktif tanpa DSN. ⚠️ **Isi `NEXT_PUBLIC_SENTRY_DSN` di Vercel** agar event terkirim (opsional: `SENTRY_ORG`/`SENTRY_PROJECT`/`SENTRY_AUTH_TOKEN` untuk source map).
- [x] **Event tracking konversi** (Vercel Analytics): klik WhatsApp, submit lead, add-to-cart, checkout, klik paket — via `src/lib/analytics.ts`.

#### 2. Domain Sendiri — SKIP (diputuskan belum beli domain)
- [ ] Beli domain (mis. `lktech.id` / `lktech.com`).
- [ ] Sambungkan domain ke Vercel.
- [ ] Update `SITE_URL` di env Vercel ke domain baru.
- [ ] Tambahkan domain ke **Firebase Auth → Authorized domains**.
- [ ] Update `docs/identitas-perusahaan.md` bagian kontak/website.

### Prioritas Lanjutan (Nice to Have)

#### 3. Upload Gambar Sampul Langsung di Editor Blog
- [x] Integrasikan `ImageUploader` ke form artikel (`/admin/blog`) agar sampul bisa diunggah langsung, bukan hanya tempel URL. (URL tempel tetap tersedia sebagai cadangan.)

#### 4. Isi Data Asli — SKIP (diisi manual nanti via dashboard)
- [ ] Ganti konten **portofolio** placeholder dengan proyek nyata (via `/admin/projects`).
- [ ] Ganti **testimoni** placeholder dengan yang asli.
- [ ] Isi **logo klien** asli (bagian "Trusted By").
- [ ] Lengkapi `docs/identitas-perusahaan.md` (kontak, sosmed, tagline resmi).
- [ ] Update `docs/identitas-perusahaan.md` & `docs/tech-stack.md` bila ada perubahan.

> Catatan: FAQ dan harga dapat diubah dari dashboard (`/admin/faq`, `/admin/pricing`). **Layanan tidak lagi dikelola dashboard** — sumbernya hardcoded di `src/lib/services.ts` (ubah → deploy).

#### 5. Verifikasi Domain Email (Resend) — SKIP (diputuskan tanpa domain sendiri)
- [ ] Verifikasi domain di Resend agar email notifikasi bisa dikirim ke alamat mana pun.
- [ ] Ganti `EMAIL_FROM` ke `LKTech <notifikasi@domain-anda>`.

> Kondisi saat ini: `EMAIL_FROM=LKTech <onboarding@resend.dev>`, notifikasi hanya bisa ke email terdaftar Resend (`lupyariestaa@gmail.com`). Email ke pembeli umum → **HTTP 403** dari Resend (dilog, tidak menggagalkan order).
> **Keputusan (sesi P1):** SKIP sampai punya domain sendiri (butuh beli domain untuk verifikasi). **Bukan penghalang** — link unduhan tetap diakses via `/akun` → tab Pesanan. Untuk mengaktifkan nanti: beli domain → add domain di Resend → pasang record DNS (SPF/DKIM/MX) di registrar → Verify → set `EMAIL_FROM` ke domain → redeploy. Tidak ada perubahan kode yang diperlukan.

#### 6. Peningkatan Dashboard (opsional)
- [x] Filter/pencarian lead lebih lanjut + ekspor CSV.
- [x] Statistik lead (grafik tren).
- [x] Kelola layanan (services) dari dashboard — **dihapus** (layanan kini hardcoded di `src/lib/services.ts`).
- [x] Kelola FAQ & harga dari dashboard.

#### 7. Peningkatan SEO (lanjutan) — SKIP sementara (tunggu proper dulu)
- [x] Daftarkan ke **Google Search Console** + submit sitemap. ✅ (M1, 2026-10-14)
- [ ] Daftarkan **Google Business Profile**.
- [x] **Halaman kategori/tag blog + RSS + JSON-LD** — lihat `docs/2026-10-03-peningkatan-blog-seo-discovery.md`.

---

## ⚙️ Catatan Teknis Penting

### Environment Variables (di Vercel & `.env.local`)
```
# Firebase (client)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase Admin (server-only)
FIREBASE_ADMIN_PROJECT_ID=
FIREBASE_ADMIN_CLIENT_EMAIL=
FIREBASE_ADMIN_PRIVATE_KEY=

# Admin
ADMIN_EMAILS=lupyariestaa@gmail.com

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# WhatsApp
NEXT_PUBLIC_WHATSAPP_NUMBER=6283159688549

# Site SEO
SITE_URL=https://lktech.vercel.app

# Email (Resend)
RESEND_API_KEY=
EMAIL_FROM=LKTech <onboarding@resend.dev>
LEAD_NOTIFY_EMAILS=lupyariestaa@gmail.com

# Mayar.id (Pembayaran Online — FASE P0)
MAYAR_API_KEY=                    # kosong → checkout fallback ke WhatsApp
MAYAR_MODE=sandbox                # sandbox | production
MAYAR_BASE_URL=                   # opsional override
MAYAR_INVOICE_TTL_MINUTES=1440
MAYAR_WEBHOOK_TOKEN=              # opsional (disarankan): verifikasi webhook

# Unduhan Produk Digital (FASE P1)
DOWNLOAD_TOKEN_SECRET=            # kosong → fallback MAYAR_API_KEY; keduanya kosong = unduhan off
DOWNLOAD_LINK_DAYS=30
DOWNLOAD_MAX_HITS=5

# Kedaluwarsa Order Otomatis (FASE P2)
CRON_SECRET=                      # kosong → endpoint cron NONAKTIF (503, fail-closed)
```

### Firestore Security Rules
- File: `firestore.rules`
- **PENTING:** setiap ada koleksi baru, rules harus di-**Publish ulang** di Firebase Console → Firestore → Rules.
- Koleksi: `leads`, `media`, `media_collections`, `media_audit`, `settings`, `projects`, `articles`, `content`, `users`, `products`, `orders`, `coupons`, `couponCodes`, `downloads`, `carts`, `reviews`, `admin_audit`, `subscribers`, `product_alerts_state`, `wishlist_alerts_log`.
- Subkoleksi: `orders/{id}/emails` (riwayat email), `coupons/{id}/redemptions` (pemakaian per-user).
- Catatan: rule `match /{document=**}` menolak SEMUA akses klien (termasuk subkoleksi), jadi koleksi baru otomatis terlindungi — publish ulang tetap disarankan.

### Deploy
- Repo GitHub: `https://github.com/lupyariestaa/lktech`
- Auto-deploy via Vercel (push ke `main` → redeploy otomatis).
- Setiap perubahan kode → `git push` → tunggu Vercel build.

### Perintah Penting
```bash
npm run dev      # jalankan dev server lokal
npm run build    # build produksi (cek error sebelum push)
npm run lint     # lint
```

---

## 📌 Quick Start Sesi Berikutnya
1. `npm run dev` (pastikan port 3000 tidak dipakai project lain).
2. Baca dokumen ini untuk task yang belum selesai.
3. Pilih task & lanjutkan.

> Dokumentasi setup admin lengkap: lihat `docs/ADMIN-SETUP.md`.
