# Upgrade SEO Halaman "Jasa Pembuatan Website Tasikmalaya"

**Tanggal:** 2026-12-30
**Status:** Selesai (kode + gate lokal); tugas manual owner M8–M9 terbuka
**Cakupan:** Optimasi SEO halaman existing `/layanan/pembuatan-website/tasikmalaya` untuk kata kunci utama `jasa pembuatan website tasikmalaya` — konten lokal jujur, metadata & H1, JSON-LD `Service`/`FAQPage`/`BreadcrumbList`, perbaikan alamat `ProfessionalService`, prioritas sitemap, internal link kontekstual, penerusan event GA4 tanpa PII, plus tugas manual Google Business Profile & NAP.

## 1. Ringkasan eksekutif

Halaman programmatic existing `/layanan/pembuatan-website/tasikmalaya` di-upgrade menjadi halaman prioritas SEO lokal tanpa membuat URL baru dan tanpa mengubah halaman kota lain. Perubahan utama:

- **Konten lokal khusus** di `src/lib/local-seo-tasikmalaya.ts` (±1.000+ kata, 10 FAQ lokal, 5 segmen bisnis, 6 jenis website, 5 alasan lokal, 4 tahap alur kerja, estimasi durasi & kebijakan domain/hosting jujur) dirender oleh server component `src/components/local-seo/priority-local-sections.tsx`.
- **Metadata & H1:** title `Jasa Pembuatan Website Tasikmalaya` (menjadi `Jasa Pembuatan Website Tasikmalaya | LKTech` lewat template root), H1 persis `Jasa Pembuatan Website Tasikmalaya`, meta description unik 138 karakter, canonical tetap `/layanan/pembuatan-website/tasikmalaya`.
- **Structured data:** node `Service` lokal dengan `@id`, `provider` merujuk `ProfessionalService` global via `#organization`, `areaServed` Kota Tasikmalaya, dan `hasOfferCatalog` dari paket nyata; `FAQPage` mengikuti 10 FAQ yang tampil; tanpa `review`/`aggregateRating`. Alamat global `ProfessionalService` diperbaiki (`addressLocality: Padakembang`, `addressRegion: Jawa Barat`).
- **Sitemap:** rute prioritas memakai `lastModified` tanggal konten (`2026-12-30`) dan `priority: 0.8`; 39 rute layanan × kota lain tetap `priority: 0.6` dan tanggal stabil.
- **Internal link:** anchor exact `Jasa Pembuatan Website Tasikmalaya` dari `/layanan/pembuatan-website`, `/tentang`, dan `/kontak`; halaman prioritas menaut ke detail layanan/paket, `/harga`, `/kontak`, layanan lain di Tasikmalaya, dan kota sekitar. Homepage tidak disentuh.
- **Analytics:** `trackEvent` tetap mengirim ke Vercel Web Analytics; bila `window.gtag` tersedia, event `whatsapp_click`, `lead_submitted`, `package_click`, `cta_click` diteruskan ke GA4 dengan allowlist properti & sanitasi PII.
- **Tugas manual owner:** M8 (Google Business Profile) dan M9 (NAP/citations/backlink nyata) ditambahkan di `TUGAS-MANUAL.md`, termasuk checklist penandaan key events GA4.

## 2. Baseline terverifikasi (sebelum perubahan)

| Aspek | Kondisi sebelumnya |
| --- | --- |
| URL | `/layanan/pembuatan-website/tasikmalaya` sudah ada (bagian dari 40 halaman programmatic S5) |
| Title | `Jasa Pembuatan Website di Tasikmalaya` (dengan "di") |
| H1 | `Jasa Pembuatan Website di Tasikmalaya` |
| Konten | Pendek; sebagian besar memakai data generik `LOCATIONS` + paket bersama; hanya 2 FAQ lokal |
| JSON-LD lokal | `Service` minimal (provider `Organization` tanpa `@id`, tanpa katalog paket); `FAQPage` 2 FAQ generik |
| JSON-LD global | `ProfessionalService` salah memetakan alamat: `addressRegion` = `Tasikmalaya` (seharusnya provinsi `Jawa Barat`) |
| Sitemap | `priority: 0.6`, `lastModified` = `SEO_CONTENT_UPDATED` (2026-10-12) |
| Internal link | Label generik `Pembuatan Website di Tasikmalaya`; belum ada tautan kontekstual dari `/tentang` & `/kontak` |
| Analytics | `trackEvent` hanya memanggil Vercel `track`; GA4 hanya `page_view` (lazy-load) |

**Bukti kata kunci:** Google Suggest mengonfirmasi frasa persis `jasa pembuatan website tasikmalaya`; `jasa website tasikmalaya` menyarankan frasa tersebut. Tidak ada data volume pencarian yang diklaim — angka volume tidak tersedia.

## 3. Tujuan & KPI

**Tujuan:** menjadikan `/layanan/pembuatan-website/tasikmalaya` halaman rujukan yang relevan & jujur untuk pencarian lokal jasa pembuatan website di Tasikmalaya, serta memperkuat sinyal entitas lokal (NAP, alamat, cakupan area).

**KPI & cara ukur:**

| Kanal | Metrik | Catatan |
| --- | --- | --- |
| Google Search Console | Status indexed URL prioritas (URL Inspection → Request Indexing) | Setelah deploy |
| GSC Performance | Impresi, klik, CTR, posisi rata-rata untuk query `jasa pembuatan website tasikmalaya` & variasi (`jasa website tasikmalaya`, `pembuatan website tasikmalaya`, `website tasikmalaya`) | Filter query; pantau 4–12 minggu |
| GSC Core Web Vitals | LCP/CLS/INP halaman prioritas | Tidak ada perubahan client component berat |
| GA4 | Page group halaman prioritas; event `whatsapp_click`, `lead_submitted`, `package_click`, `cta_click` (setelah diteruskan/ ditandai key events) | Lihat §11 |
| Vercel Web Analytics | Event `whatsapp_click` dengan `location = layanan-kota-pembuatan-website-tasikmalaya` | Sumber utama event |
| Google Business Profile | Views, calls, website clicks, rute, ulasan asli | Tugas manual M8 |

**Ekspektasi jujur:** hasil organik lokal umumnya butuh **4–12 minggu** setelah crawl ulang; tidak ada jaminan posisi #1 atau peringkat instan.

## 4. Scope

**In scope (kode):**

- Konten & metadata halaman prioritas `pembuatan-website × tasikmalaya` saja.
- JSON-LD `Service`/`FAQPage` lokal + perbaikan alamat `ProfessionalService` global.
- Sitemap priority/tanggal halaman prioritas.
- Internal link kontekstual dari layanan, tentang, kontak.
- Penerusan event GA4 terpilih tanpa PII.
- Tes unit murni, smoke E2E publik, dokumentasi, tugas manual.

**Out of scope (kode):**

- URL baru/redirect untuk kata kunci.
- Perubahan homepage (F0–F9 tetap).
- Halaman kota/layanan lain (tetap fallback generik).
- Penambahan klaim portofolio/testimoni lokal atau angka klien.
- Migrasi ke domain kustom (M3), verifikasi Google Business Profile (M8), pembelian backlink.
- Perubahan autentikasi/alur admin.
- Dependensi baru.

## 5. Prinsip kejujuran

- Hanya memakai fakta yang tersedia di repo: basis **Padakembang, Kabupaten Tasikmalaya** (`settings.location`), jam kerja WIB, layanan & paket di `src/lib/services.ts`, alur kerja, estimasi durasi, dan kebijakan domain/hosting dibayar langsung ke penyedia tanpa markup.
- **Tidak ada** studi kasus, testimoni, angka klien, statistik, sertifikasi, atau bukti lokal fiktif. Data `PROJECTS` fallback placeholder tidak dipakai sebagai bukti lokal.
- Area layanan disebut **Kota & Kabupaten Tasikmalaya**; luar kota ditawarkan **remote** via WhatsApp/email. Tidak mengklaim wilayah lebih luas (mis. Priangan Timur).
- Tidak ada klaim terlarang: ISO, SLA, 99.9%, 24/7, 250+ klien, "nomor 1", "dijamin peringkat", "berpengalaman X tahun", "ratusan klien". Semua ini diuji otomatis di unit test.
- SEO dijelaskan sebagai praktik wajar (struktur semantik, metadata, kecepatan, konten bermanfaat) tanpa jaminan peringkat.

## 6. Keputusan desain & alternatif yang ditolak

| Keputusan | Alasan | Alternatif ditolak |
| --- | --- | --- |
| Upgrade URL existing `/layanan/pembuatan-website/tasikmalaya` | Sudah terindeks & masuk sitemap; menghindari kanibalisasi/redirect | URL baru `/jasa-pembuatan-website-tasikmalaya` atau slug khusus |
| Modul konten prioritas terpisah (`local-seo-tasikmalaya.ts`) | Hanya satu pasangan layanan × kota yang di-upgrade; mudah diuji Node; halaman kota lain tidak berubah | Menambah field prioritas ke semua `LOCATIONS` atau membuat 40 halaman baru |
| Override di route `[slug]/[kota]` | Satu sumber render; fallback generik dipertahankan | Route terpisah khusus Tasikmalaya (duplikasi layout/JSON-LD) |
| `Service` merujuk `provider: { "@id": ".../#organization" }` | Menghubungkan node lokal ke entitas `ProfessionalService` global | Provider `Organization` anonim (kurang kuat sinyal entitas) |
| Sitemap halaman prioritas 0.8 + tanggal konten | Membedakan halaman unggulan dari halaman generik (0.6) | Menaikkan semua halaman kota menjadi 0.8 (sinyal prioritas palsu) |
| Forward GA4 via allowlist + sanitasi | Menjaga privasi & menghindari event sampah; Vercel tetap sumber utama | Mengirim semua `trackEvent` mentah ke GA4 (risiko PII/event berlebih) |
| Halaman prioritas tanpa blok portofolio/testimoni | Tidak ada bukti lokal terverifikasi di repo | Menampilkan placeholder sebagai studi kasus lokal |

## 7. Arsitektur & file

**Baru:**

- `src/lib/local-seo-tasikmalaya.ts` — tipe `PriorityLocalPage`, konstanta `LOCAL_SEO_UPDATED = "2026-12-30"`, `PRIORITY_LOCAL_PAGES` (1 entri), helper `getPriorityLocalPage`, `isPriorityLocalPage`, `getServiceCityLinkLabel`.
- `src/components/local-seo/priority-local-sections.tsx` — server component bagian konten prioritas (pembuka, kebutuhan bisnis, jenis website, alasan lokal, alur, paket + tautan `/harga`, cakupan area, FAQ).
- `src/lib/analytics-pure.ts` — `GA4_FORWARDED_EVENTS`, `toGa4Event` (allowlist event/properti, sanitasi PII, batas panjang string).
- `scripts/local-seo-tasikmalaya.test.ts` — 15 tes unit (konten, keyword, anti klaim, JSON-LD, alamat, sitemap/wiring, GA4).
- Dokumen ini.

**Diubah:**

- `src/app/layanan/[slug]/[kota]/page.tsx` — override metadata/OpenGraph, H1 prioritas, render `PriorityLocalSections` vs fallback generik, `buildLocalServiceNode`, `FAQPage` dari FAQ prioritas.
- `src/components/structured-data.tsx` — `ProfessionalService` memakai `parseBusinessAddress` (perbaikan `addressLocality`/`addressRegion`).
- `src/lib/structured-data-pure.ts` — tambah `parseBusinessAddress`, `buildLocalServiceNode`.
- `src/app/sitemap.ts` — prioritas/tanggal halaman prioritas.
- `src/app/layanan/[slug]/page.tsx` — label tautan kota memakai `getServiceCityLinkLabel` (anchor exact untuk Tasikmalaya).
- `src/app/tentang/page.tsx`, `src/app/kontak/page.tsx` — tautan kontekstual ke halaman prioritas.
- `src/lib/analytics.ts`, `src/components/google-analytics.tsx` — penerusan event GA4 bersih + catatan.
- `e2e/public-pages.spec.ts` — 2 smoke test halaman prioritas & internal link exact.
- `package.json` — script `test:local-seo`.
- `tsconfig.json` — exclude file tes Node baru (konvensi repo).
- `docs/README.md`, `TASK-SELANJUTNYA.md`, `TUGAS-MANUAL.md` — indeks, log sesi, tugas manual M8–M9.

## 8. Spesifikasi konten & keyword mapping

| Elemen | Isi / peran |
| --- | --- |
| Kata kunci utama | `jasa pembuatan website tasikmalaya` |
| Title | `Jasa Pembuatan Website Tasikmalaya` (≤60 char; template menambah ` \| LKTech`) |
| H1 | `Jasa Pembuatan Website Tasikmalaya` (prefix + highlight) |
| Meta description | `Jasa pembuatan website Tasikmalaya untuk UMKM, sekolah, dan bisnis lokal. Berbasis di Padakembang, bisa diskusi tatap muka. Konsultasi gratis.` (138 char) |
| Eyebrow | `Pembuatan Website · Tasikmalaya` |
| Intro | 3 paragraf: identitas lokal Padakembang, komunikasi dekat/tatap muka sesuai kesepakatan, pendekatan dari tujuan bisnis |
| Segmen bisnis (5) | UMKM kerajinan & fashion; kuliner & oleh-oleh; pendidikan & kursus; pertanian & agribisnis; jasa & profesional lokal |
| Jenis website (6) | Landing page, company profile, toko online & katalog, website sekolah & instansi, web app & dashboard, blog & media online |
| Alasan lokal (5) | Basis Padakembang & tatap muka sesuai kesepakatan; WhatsApp jam kerja WIB; ruang lingkup/estimasi/biaya awal + domain-hosting tanpa markup; struktur rapi responsif ramah SEO + panduan konten; tanpa janji peringkat instan |
| Alur kerja (4) | Discovery & brief → wireframe & desain UI → pengembangan → launch & dukungan |
| Paket & estimasi | Basic/Profesional/Custom dari `services.ts`; estimasi landing 1–2 minggu, profil 2–4 minggu, e-commerce/web app 4–8 minggu; tautan ke `/layanan/pembuatan-website#paket` dan `/harga` |
| Area layanan | Kota & Kabupaten Tasikmalaya; luar kota remote via WhatsApp & email; tanpa klaim Priangan Timur |
| FAQ (10) | Biaya, konsultasi/tatap muka, durasi, cakupan seluruh Tasikmalaya, domain/hosting, ubah konten sendiri, ramah SEO, pengembangan lanjutan, maintenance, cara memulai |

Kata kunci pendukung dipakai natural di heading/paragraf/FAQ (tanpa dense stuffing): `pembuatan website Tasikmalaya`, `website Tasikmalaya`, `jasa website Tasikmalaya`, `UMKM Tasikmalaya`, `toko online`, `website sekolah`, `web app`. Tidak ada angka volume pencarian yang diklaim.

## 9. Spesifikasi JSON-LD

- **`Service` lokal** (`buildLocalServiceNode`):
  - `@type: Service`, `@id: https://<site>/layanan/pembuatan-website/tasikmalaya#service`.
  - `name: "Jasa Pembuatan Website Tasikmalaya"`, `description` dari `heroDescription`, `serviceType: "Pembuatan Website"`.
  - `provider: { "@id": "https://<site>/#organization" }` (node `ProfessionalService` global di layout).
  - `areaServed`: `City` `Tasikmalaya`, `PostalAddress` `addressLocality: Tasikmalaya`, `addressRegion: Jawa Barat`, `addressCountry: ID`.
  - `hasOfferCatalog`: `OfferCatalog` dari paket nyata (`name`, `suitedFor`), tanpa harga palsu.
  - Tanpa `review`/`aggregateRating`.
- **`FAQPage`**: dibangun dari `priority.faqs` — persis 10 FAQ yang dirender di halaman.
- **`BreadcrumbList`**: existing (Beranda → Layanan → Pembuatan Website → Tasikmalaya).
- **Perbaikan global `ProfessionalService`**: `parseBusinessAddress("Padakembang, Tasikmalaya, Jawa Barat")` → `addressLocality: "Padakembang"`, `addressRegion: "Jawa Barat"`, `addressCountry: "ID"`. Untuk 2 bagian (`Kota, Provinsi`) dan 1 bagian tetap ditangani.

## 10. Peta internal link

**Masuk ke halaman prioritas (anchor exact `Jasa Pembuatan Website Tasikmalaya`):**

- `/layanan/pembuatan-website` — daftar "kota yang kami layani" memakai `getServiceCityLinkLabel`.
- `/tentang` — paragraf kontekstual di bagian Cerita Kami.
- `/kontak` — paragraf kontekstual di bawah deskripsi form.

**Keluar dari halaman prioritas:**

- `/layanan/pembuatan-website#paket` (detail & perbandingan paket) — 2 tautan kontekstual.
- `/harga`, `/kontak` — tautan di bagian jenis website/paket/cakupan.
- Layanan lain di Tasikmalaya (`/layanan/[layanan-lain]/tasikmalaya`).
- Kota sekitar sesuai `nearby` Tasikmalaya di `locations.ts`.
- Tombol WhatsApp ter-track (`location: layanan-kota-pembuatan-website-tasikmalaya`).

**Tidak diubah:** homepage, navigasi utama, halaman kota lain (fallback generik tetap).

## 11. Pengukuran GSC / GA4 / Vercel / GBP

**Setelah deploy:**

1. **GSC:** URL Inspection halaman prioritas → **Request Indexing**; submit ulang sitemap (otomatis terbaca, tapi boleh cek `sitemap.xml`); pantau Performance query utama & variasi, status indexed, dan CWV.
2. **GA4:** buat page group untuk `/layanan/pembuatan-website/tasikmalaya`; tandai key events (Admin → Events → Mark as key event) untuk `whatsapp_click`, `lead_submitted`, `package_click`, `cta_click` sesuai kebutuhan bisnis. Event diteruskan oleh `trackEvent` hanya bila `window.gtag` sudah tersedia; karena skrip GA4 dimuat `lazyOnload`, klik yang terjadi sebelum gtag siap **tidak** diteruskan ke GA4 (tetap tercatat di Vercel).
3. **Vercel Web Analytics:** verifikasi event `whatsapp_click` dengan `location = layanan-kota-pembuatan-website-tasikmalaya`; cek CTA lain.
4. **Google Business Profile (M8):** pantau views/calls/website clicks/ulasan; tautkan halaman prioritas sebagai salah satu URL layanan bila relevan.
5. **Evaluasi jujur 4–12 minggu:** jangan menyimpulkan gagal/belum berhasil sebelum crawl & data cukup; jangan menjanjikan peringkat.

## 12. Tugas manual owner (M8–M9)

Detail langkah ada di `TUGAS-MANUAL.md`. Ringkas:

- **M8 — Google Business Profile:** kategori utama **Website Designer**; layanan jasa pembuatan website; service area **Kota & Kabupaten Tasikmalaya** (sembunyikan alamat rumah bila perlu sesuai kebijakan GBP service-area); jam **Sen–Jum 09:00–17:00, Sab 09:00–13:00 WIB** sesuai `BUSINESS_HOURS`; NAP/kontak/URL konsisten dengan situs; deskripsi jujur tanpa klaim terlarang; foto asli; verifikasi; minta ulasan asli tanpa insentif & tanggapi.
- **M9 — NAP, citations & backlink nyata:** samakan Nama/Alamat/Telepon/Jam/URL di profil & direktori lokal relevan; bangun backlink nyata (komunitas, mitra, pemasok, acara lokal) tanpa membeli link/direktori spam; koordinasikan dengan **M3** (domain kustom) — perbarui URL/NAP setelah domain aktif.

## 13. Risiko & mitigasi

| Risiko | Mitigasi |
| --- | --- |
| Anti-doorway / halaman tipis | Konten prioritas hanya untuk 1 pasangan terkurasi; halaman lain tetap generik; konten ±1.000+ kata & 10 FAQ; unit test anti klaim |
| Kanibalisasi dengan `/layanan/pembuatan-website` | Halaman layanan fokus intent umum; halaman prioritas fokus lokal; tautan memakai anchor exact dari daftar kota |
| Klaim palsu / bukti lokal fiktif | Prinsip kejujuran §5; regex uji klaim terlarang; tanpa blok testimoni/portofolio lokal |
| Over-optimasi anchor | Anchor exact hanya pada 3 tautan kontekstual (layanan, tentang, kontak); tautan lain generik |
| Regulasi GBP & ulasan | Tidak membeli ulasan, tidak memberi insentif, tidak memalsukan alamat; ikuti kebijakan Google |
| Event GA4 sebelum gtag siap | Dokumentasi keterbatasan di §11; Vercel tetap sumber utama; tidak mengklaim data GA4 lengkap |
| Bug alamat lama di `ProfessionalService` | Diperbaiki via `parseBusinessAddress` + tes unit |

## 14. Out of scope

- Pembuatan halaman kota/layanan baru, redirect, atau perubahan URL.
- Perubahan homepage F0–F9, navbar, autentikasi.
- Klaim portofolio/testimoni/angka klien lokal.
- Pembelian domain (M3), upgrade Firebase, dependensi baru.
- Penandaan key events GA4 & pembuatan Google Business Profile (manual owner).

## 15. Hasil implementasi & gate

- `npm run lint` — lulus.
- `npx tsc --noEmit` — lulus.
- `npm run test:unit` — lulus **1252/1252** (termasuk `test:local-seo` **15/15**).
- `npm run build` — lulus (220 halaman; semua rute app dinamis; warning circular chunk webpack yang sudah ada).
- E2E publik Chrome (`$env:E2E_CHANNEL="chrome"`) — **44/44** lulus (termasuk 2 smoke test baru: halaman prioritas & internal link exact; plus `/layanan/pembuatan-website/tasikmalaya` lolos sweep CSP).
- E2E auth tidak dijalankan karena area autentikasi tidak disentuh.
- Homepage tidak diubah.

## 16. Referensi

- `docs/2026-10-12-seo-konten-mesin.md` — baseline SEO S0–S7 (programmatic 40 halaman, JSON-LD, GSC).
- `TUGAS-MANUAL.md` — M1 (GSC), M3 (domain), M4 (GA4/Upstash), M7 (Resend), M8–M9 (baru).
- `src/lib/local-seo-tasikmalaya.ts`, `src/components/local-seo/priority-local-sections.tsx` — sumber konten prioritas.
- `src/lib/structured-data-pure.ts`, `src/components/structured-data.tsx` — builder JSON-LD & alamat global.
- `src/lib/analytics-pure.ts`, `src/lib/analytics.ts`, `src/components/google-analytics.tsx` — event & penerusan GA4.
- `scripts/local-seo-tasikmalaya.test.ts` — regresi konten, schema, wiring, GA4.
