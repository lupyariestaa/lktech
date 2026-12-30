# Tugas Manual Pemilik — Pelacak

> **Status:** 🔄 Aktif (dokumen hidup — di-update tiap ada status baru).
> **Dibuat:** 2026-10-14. **Pemilik:** pemilik proyek (bukan kode).
> **Tujuan:** satu tempat untuk SEMUA pekerjaan yang butuh akun/dashboard/uang
> pemilik (yang tak bisa dikerjakan lewat kode). Centang `[x]` bila beres.
>
> **Cara pakai:** selesai satu langkah → bilang ke asisten ("GSC beres",
> "Mayar produksi aktif", dst) → asisten menandai `[x]` + update kolom Status.
>
> **Sumber teknis:** `docs/2026-10-06-setup-pembayaran-mayar.md` (Mayar),
> `docs/2026-10-12-seo-konten-mesin.md` §S6/S7 (SEO/GSC), `.env.example`.

---

## Peta cepat

| Kode | Tugas | Butuh | Prioritas | Status |
| --- | --- | --- | --- | --- |
| M1 | Search Console: verifikasi + submit sitemap | akun Google | 🔴 Tinggi | ✅ Selesai |
| M2 | Mayar: aktifkan mode produksi | verifikasi bisnis | 🔴 Tinggi | ⬜ Belum |
| M3 | Domain sendiri + Resend terverifikasi | beli domain | 🟠 Sedang | ⬜ Belum |
| M4 | Env opsional (GA4 / GSC API / Upstash / WA) | akun masing-masing | 🟡 Rendah | 🔄 Sebagian (GA4 ✅ · Upstash ✅) |
| M5 | Backfill agregat analitik 90 hari (sekali) | — | 🟡 Rendah | ✅ Selesai |
| M6 | Firestore Rules republish (A4) | Firebase Console | 🟢 Ditunda | ✅ Selesai |
| M7 | Aktifkan webhook Resend (status delivered/bounced) | Resend dashboard + env | 🟡 Rendah | ⬜ Belum |
| M8 | Google Business Profile LKTech (Tasikmalaya) | akun Google + verifikasi | 🔴 Tinggi | ⬜ Belum |
| M9 | NAP konsisten, citations & backlink nyata | akun direktori/komunitas | 🟠 Sedang | ⬜ Belum |

Legenda status: ⬜ Belum · 🔄 Sedang · ✅ Selesai · ⏭️ Ditunda

> **Catatan teknis (2026-10-24):** E2E auth admin sudah berjalan di **Firebase
> Emulator** (9/9, `73a8609` + `6f8bba1`, termasuk restore snapshot nyata)
> memakai akun seed lokal. Ini **tidak** membutuhkan akun/dashboard pemilik dan
> **bukan** verifikasi produksi. Sisa verifikasi staging/produksi + popup Google
> adalah backlog teknis, bukan tugas manual di halaman ini.

---

## M1 — Google Search Console: verifikasi + submit sitemap

**Guna:** agar halaman terindeks Google (gratis, tuntas cepat).

- [x] Buka https://search.google.com/search-console → **Add property** → **URL prefix**.
- [x] Isi `https://lktech.vercel.app`.
- [x] Verifikasi kepemilikan → pilih **HTML tag** → salin **nilai `content`** saja.
      → Tempel di `/admin/settings/seo` → field **"Google Search Console — verification"** → **Simpan**.
      *(TIDAK perlu ubah kode: `layout.tsx` menyuntik `<meta name="google-site-verification">` otomatis dari `seo.searchConsoleId`.)*
- [x] Setelah terverifikasi → menu **Sitemaps** → isi `sitemap.xml` → **Submit**.
- [x] Cek: `https://lktech.vercel.app/sitemap.xml` (harus valid).
- [ ] Pantau 2–4 minggu (menu **Pages** & **Performance**).

**Status:** ✅ Selesai (2026-10-14) — kepemilikan terverifikasi, sitemap tersubmit.
**Catatan:** TIDAK butuh perubahan kode (sudah ada field SEO di admin).
Tag live terverifikasi: `<meta name="google-site-verification" content="…">` tampil di homepage.

---

## M2 — Mayar: aktifkan mode produksi (uang asli)

**Guna:** invoice otomatis + pembayaran asli (saat ini masih SANDBOX).

- [ ] Daftar/login https://web.mayar.id → **verifikasi bisnis** (diproses Mayar).
- [ ] Setelah disetujui → https://web.mayar.id/api-keys → **Create API Key** → **Read & Write** → salin.
- [ ] Vercel → Settings → Environment Variables (**Production**):
      - [ ] `MAYAR_API_KEY` = key produksi
      - [ ] `MAYAR_MODE` = `production`
      - [ ] `MAYAR_WEBHOOK_TOKEN` = string acak (bila belum ada)
- [ ] **Redeploy** (Vercel → Deployments → Redeploy, atau push commit kosong).
- [ ] Mayar → **Integration → Webhook** → URL:
      `https://lktech.vercel.app/api/webhooks/mayar?token=<MAYAR_WEBHOOK_TOKEN>` → **Test URL** (harus SUCCESS).
- [ ] Uji: checkout 1 produk digital → bayar → cek `/admin/orders` jadi **Dibayar**.
- [ ] Cek diagnostik: `GET /api/health/payment` → `mayar.mode` = `production`.

**Status:** ⬜ Belum
**Catatan:** ⚠️ API key sandbox ≠ produksi (tak bisa tukar). Ganti domain Mayar = key lama mati.

---

## M3 — Domain sendiri + Resend terverifikasi

**Guna:** email transaksional ke SEMUA pembeli (kini hanya ke email terdaftar Resend — HTTP 403 untuk pembeli umum).

- [ ] Beli domain (mis. `lktech.id`) di registrar (Niagahoster / Cloudflare / Namecheap).
- [ ] Vercel → Project `lktech` → **Domains** → Add → ikuti record DNS.
- [ ] Vercel env: `SITE_URL` = `https://<domain>` → **Redeploy**.
- [ ] Resend → **Add Domain** → salin record **SPF/DKIM** ke DNS registrar → **Verify**.
- [ ] Vercel env: `EMAIL_FROM` = `LKTech <notifikasi@<domain>>` → **Redeploy**.
- [ ] Uji checkout → email "Pembayaran Diterima" masuk ke Gmail pembeli umum.
- [ ] (Opsional) Update GSC (M1) + canonical bila domain berubah.

**Status:** ⬜ Belum
**Catatan:** tidak ada perubahan kode. Rujukan: `docs/2026-10-06-setup-pembayaran-mayar.md` §8.

---

## M4 — Env opsional (fail-safe: kosong = nonaktif, bukan error)

Pilih sesuai kebutuhan. Isi → Vercel → **Redeploy**.

- [x] `NEXT_PUBLIC_GA_ID` — GA4 seluruh situs (`G-XXXXXXX`). ✅ Terpasang (2026-10-15) — `G-HQDT6937K4` live di homepage.
- [ ] Tandai **key events** GA4 untuk event yang kini diteruskan dari `trackEvent` bila `window.gtag` tersedia (`whatsapp_click`, `lead_submitted`, `package_click`, `cta_click`) di GA4 Admin → Events → Mark as key event. Catatan: skrip GA4 dimuat `lazyOnload`, event sebelum gtag siap tidak diteruskan ke GA4 (tetap di Vercel).
- [ ] `GSC_SERVICE_ACCOUNT` (JSON service account 1 baris) + `GSC_SITE_URL` — panel `/admin/seo`. ⏭️ Ditunda (butuh Google Cloud, menunggu kartu verifikasi).
- [ ] `GA4_SERVICE_ACCOUNT` (JSON service account 1 baris) + `GA4_PROPERTY_ID` (ID numerik) — panel GA4 di `/admin/seo`. Opsional: `GA4_CONVERSION_EVENTS` (maks 3 nama event, dipisah koma). ⏭️ Kredensial terpisah dari GSC; butuh akses Viewer pada properti GA4.
- [ ] `SEO_DISABLED_FEATURES` — kill switch fitur SEO (`gsc`/`audit`/`ga4`, dipisah koma). Kosong = semua aktif. Opsional; dipakai untuk mematikan fitur tanpa redeploy kode (fase D7).
- [x] `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` — rate-limit lintas-instance (memperkuat anti-enumeration kupon KP-M4) + sejak 2026-12-23 cache dashboard/analitik lintas-instance (TTL 60–120 dtk, fallback memori). ✅ Terpasang (2026-10-15); verifikasi status di `/admin/settings` > Lanjutan & Sistem setelah deploy.
- [ ] `BROADCAST_DAILY_QUOTA` - batas email broadcast per hari (zona Asia/Jakarta). Kosong/0 = nonaktif; bila diisi, pengiriman ditolak saat melewati batas dan Sentry menerima alarm di 80%.
- [ ] `WHATSAPP_ACCESS_TOKEN` + `WHATSAPP_PHONE_NUMBER_ID` - notifikasi WhatsApp (Meta Business).

**Status:** 🔄 Sebagian — GA4 ✅ + Upstash ✅ terpasang; GSC API ditunda; WhatsApp belum.
**Catatan:** daftar lengkap env + komentar ada di `.env.example`. `CRON_SECRET`
yang sudah dipakai cron analitik juga mengamankan worker restore ADM-12
(`/api/cron/backup-restore`); bila kosong, route menolak dengan fail-closed.

---

## M5 — Backfill agregat analitik 90 hari (sekali, opsional)

**Guna:** mengaktifkan jalur cepat `analytics_daily` untuk rentang 30/90 hari.
(Tanpa ini dashboard tetap **benar** via jalur LIVE, hanya sedikit lebih lambat.)

- [x] Jalankan sekali:

```powershell
$h = @{ Authorization = "Bearer <CRON_SECRET>" }
Invoke-RestMethod -Method POST -Headers $h "https://lktech.vercel.app/api/cron/analytics-daily?days=90"
```

- [x] Harapkan balasan `{"ok":true,"days":90,"written":90,...}`.

**Status:** ✅ Selesai (2026-10-14) — balasan `ok=True, days=90, written=90`.
**Catatan:** cron tiap jam (`cron.yml`) sudah otomatis mengisi 3 hari terakhir;
backfill ini hanya untuk riwayat lebih panjang.

---

## M6 — Firestore Rules republish (A4)

**Guna:** memastikan rules deny-all benar-benar aktif di produksi.
(Rules di repo sudah deny-all & benar; ini hanya verifikasi/re-publish.)

- [x] Buka Firebase Console → Firestore → **Rules** → pastikan `allow read, write: if false;` → **Publish**.
- [x] Verifikasi: `firestore.rules` di repo identik dengan yang tampil di Console.
- [ ] (Opsional) Cek **Indexes**: Firebase Console → Firestore → **Indexes** → pastikan 3 composite index dari `firestore.indexes.json` ada (atau `firebase deploy --only firestore:indexes`). Bila admin orders bisa filter status/tanggal tanpa error, index sudah ada.

**Status:** ✅ Selesai (2026-10-14) — rules deny-all terbaru dipublish.
**Catatan:** Rules cukup copy-paste + Publish (catch-all `match /{document=**}` menolak semua klien; koleksi baru otomatis ikut terlindungi — tak perlu rule terpisah).
Composite **indexes** terpisah dari rules (lihat langkah opsional di atas).

---

## M7 — Aktifkan webhook Resend (status pengiriman nyata)

**Guna:** mengetahui email benar-benar **terkirim/pantul (bounce)** — kode `EM-P2`
sudah terpasang & **fail-safe** (menolak semua request bila secret belum diisi).

**Prasyarat:** **M3** (domain di Resend sudah terverifikasi).

- [ ] Buka https://resend.com → **Webhooks** → **Add Webhook**.
- [ ] URL: `https://<domain-anda>/api/webhooks/resend`.
- [ ] Pilih event: `email.sent`, `email.delivered`, `email.delivery_delayed`, `email.bounced`, `email.complained`.
- [ ] Salin **Signing Secret** (format `whsec_...`).
- [ ] Vercel → Settings → Environment Variables (**Production**): `RESEND_WEBHOOK_SECRET` = signing secret → **Redeploy**.
- [ ] Resend → tombol **Send test event** → harus **200**.
- [ ] Uji: kirim email order → buka `/admin/orders` → detail order → riwayat email menampilkan status **Diterima/Pantul**.

**Status:** ⬜ Belum
**Catatan:** tanpa `RESEND_WEBHOOK_SECRET`, endpoint sengaja membalas **503** (tidak menerima payload tak terverifikasi). Verifikasi memakai tanda tangan **Svix** (tanpa dependensi baru).

---

## M8 — Google Business Profile LKTech (Tasikmalaya)

**Guna:** muncul di hasil lokal Google Maps/Search untuk pencarian jasa website di Tasikmalaya, memperkuat entitas & NAP, dan memberi jalur ulasan asli. Mendukung halaman prioritas `/layanan/pembuatan-website/tasikmalaya`.

- [ ] Buka https://business.google.com → tambah bisnis **LKTech**.
- [ ] Kategori utama: **Website Designer** (tambahkan kategori sekunder relevan bila ada, jangan mengisi kategori yang tidak sesuai).
- [ ] Layanan: **Jasa Pembuatan Website** (+ layanan lain yang memang ada di situs: aplikasi mobile, konsultasi teknologi, tools digital).
- [ ] Area layanan: **Kota Tasikmalaya & Kabupaten Tasikmalaya**. Bila alamat rumah tidak ingin dipublikasikan, pilih bisnis berbasis area layanan dan sembunyikan alamat sesuai kebijakan Google.
- [ ] Jam operasional: **Senin–Jumat 09:00–17:00, Sabtu 09:00–13:00 WIB, Minggu tutup** — sama dengan `BUSINESS_HOURS` dan JSON-LD.
- [ ] Kontak & URL konsisten dengan situs: nomor WhatsApp bisnis, email resmi, dan `SITE_URL` (sementara `https://lktech.vercel.app`, perbarui setelah **M3** domain kustom aktif). Tautkan halaman prioritas `/layanan/pembuatan-website/tasikmalaya` bila field URL layanan tersedia.
- [ ] Deskripsi bisnis jujur: sebutkan jasa pembuatan website, aplikasi mobile, konsultasi teknologi; berbasis di Padakembang, Kabupaten Tasikmalaya; layanan remote untuk luar kota. **Jangan** menulis ISO/SLA/99.9%/24/7/250+ klien/"nomor 1"/"dijamin peringkat".
- [ ] Unggah foto asli (logo, workspace/tim, contoh pekerjaan yang memang milik sendiri — jangan stok/testimoni palsu).
- [ ] Selesaikan verifikasi Google (kartu pos/telepon/video sesuai opsi yang tersedia).
- [ ] Minta ulasan dari klien nyata setelah proyek selesai — **tanpa insentif, tanpa memilihkan bintang**; tanggapi ulasan dengan sopan. Jangan membuat ulasan sendiri.
- [ ] Pantau menu Performa (views, calls, website clicks) & pesan secara berkala.

**Status:** ⬜ Belum
**Catatan:** ikuti kebijakan Google Business Profile (terutama aturan bisnis berbasis area layanan). Jangan mengklaim alamat/kantor fisik yang tidak ada. Koordinasi dengan **M3** agar URL/NAP diperbarui saat domain kustom aktif.

---

## M9 — NAP konsisten, citations & backlink nyata

**Guna:** memperkuat sinyal lokal & entitas untuk kata kunci "Jasa Pembuatan Website Tasikmalaya" lewat konsistensi data bisnis dan referensi yang benar-benar ada.

**Prasyarat/koordinasi:** **M3** (domain kustom) — lakukan setelah domain final atau siap memperbarui URL di semua tempat.

- [ ] Tetapkan NAP kanonik: Nama **LKTech**, lokasi **Padakembang, Kabupaten Tasikmalaya, Jawa Barat** (sesuai `settings.location` & JSON-LD), nomor WhatsApp bisnis, email resmi, jam kerja `BUSINESS_HOURS`, URL situs.
- [ ] Samakan NAP di profil yang benar-benar dikelola: Google Business Profile (M8), Instagram, LinkedIn, halaman kontak situs, dan direktori lokal relevan (mis. direktori UMKM/komunitas Tasikmalaya) — **hanya** yang nyata & relevan.
- [ ] Daftarkan layanan di platform/direktori yang sesuai konteks (bukan spam direktori massal): komunitas bisnis lokal, marketplace jasa, atau mitra teknologi.
- [ ] Bangun backlink nyata secara alami: kolaborasi acara/komunitas lokal, artikel tamu yang bermanfaat, profil mitra/pemasok, portofolio klien (dengan izin) yang menaut ke situs.
- [ ] Hindari: membeli backlink, link farm, komentar spam, PBN, pertukaran link massal.
- [ ] Catat daftar URL citations/backlink di dokumen internal; cek berkala agar NAP tidak usang.
- [ ] Setelah **M3** domain kustom aktif: perbarui URL di GBP, GSC (M1), sitemap, dan semua citations.

**Status:** ⬜ Belum
**Catatan:** fokus kualitas & konsistensi, bukan jumlah. Backlink tidak menjamin peringkat instan.

---

## Catatan tugas baru

> Tambahkan tugas manual baru di sini saat muncul (mis. butuh akun lain,
> pembelian, verifikasi pihak ketiga). Format: judul + langkah + status.

- (belum ada)

---

## Riwayat update

| Tanggal | Perubahan |
| --- | --- |
| 2026-10-14 | Dokumen dibuat. M1–M6 terdaftar, semua ⬜ Belum (M6 ditunda). |
| 2026-10-14 | **M5 ✅ Selesai** — backfill analitik 90 hari (`written=90`). |
| 2026-10-14 | **M1 ✅ Selesai** — GSC terverifikasi + sitemap tersubmit (via field admin, tanpa kode). |
| 2026-10-14 | **M6 ✅ Selesai** — Firestore Rules deny-all terbaru dipublish. |
| 2026-10-15 | **M4 🔄 Sebagian** — GA4 (`G-HQDT6937K4`) + Upstash terpasang; GSC API ditunda (butuh Google Cloud). |
| 2026-10-26 | **M7 ditambahkan** — aktifkan webhook Resend (`EM-P2`); kode fail-safe sudah terpasang, butuh signing secret + domain terverifikasi (M3). |
| 2026-12-23 | **M4** — env Upstash yang sudah terpasang kini juga dipakai cache dashboard/analitik lintas instance; cek mode di Settings > Lanjutan & Sistem. |
| 2026-12-30 | **M8 & M9 ditambahkan** — Google Business Profile (kategori Website Designer, area Kota & Kabupaten Tasikmalaya, jam sesuai `BUSINESS_HOURS`, ulasan asli tanpa insentif) + NAP/citations/backlink nyata; koordinasi M3. Terkait upgrade SEO `/layanan/pembuatan-website/tasikmalaya` (termasuk penandaan key events GA4 manual). |