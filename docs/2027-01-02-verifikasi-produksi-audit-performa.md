# Verifikasi Produksi & Audit Performa Beranda

**Tanggal:** 2027-01-02
**Status:** Audit selesai — rekomendasi optimasi belum dikerjakan
**Cakupan:** verifikasi deploy produksi `https://lktech.vercel.app` untuk commit `cea1565` (skeleton loading beranda) + baseline Lighthouse mobile & desktop beranda. Tidak ada perubahan kode aplikasi pada sesi ini.

## 1. Verifikasi produksi

| Pemeriksaan | Hasil |
| --- | --- |
| Deploy Vercel untuk `cea1565` | ✅ `Vercel / Deployment has completed` (status success) |
| `GET /` produksi | ✅ HTTP 200, TTFB ±30 ms, CSP enforced + nonce unik per request, HSTS aktif |
| HTML awal `/` | ✅ Memuat 2 penanda `data-landing-skeleton` + 686 kemunculan `lk-skeleton` (fallback skeleton ikut terkirim) |
| E2E terarah ke produksi | ✅ **5/5** — `landing-skeleton` 2/2 (skeleton `/` + konten; `/tentang` tanpa skeleton landing) dan `security-headers` 3/3 (header/CSP, nonce unik dipakai JSON-LD, nol `securitypolicyviolation` di 7 rute publik) |
| Rute non-beranda (`/tentang`) | ✅ Tanpa skeleton landing; penanda loading root brand (“Memuat halaman…”) tetap ada |
| Repo | ✅ `main` lokal = `origin/main` = `cea1565`; working tree bersih sebelum audit |

Catatan: pengujian produksi memakai `E2E_CHANNEL=chrome` dan `E2E_BASE_URL=https://lktech.vercel.app` (spec `e2e/landing-skeleton.spec.ts` + `e2e/security-headers.spec.ts`).

## 2. Baseline Lighthouse (produksi, Chrome 159)

Satu run per form factor, tanpa cache, terhadap `https://lktech.vercel.app/`:

| Metrik / Kategori | Mobile | Desktop |
| --- | --- | --- |
| Performance | **37** | **55** |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| FCP | 1,6 dtk | 0,7 dtk |
| LCP | **11,1 dtk** | **2,4 dtk** |
| TBT | **3.410 ms** | **630 ms** |
| CLS | 0 | 0,022 |
| Speed Index | 8,2 dtk | 3,1 dtk |
| Time to Interactive | 11,3 dtk | 2,4 dtk |
| TTFB | 30 ms | 30 ms |
| Total byte | 2.094 KiB | 1.994 KiB |
| Main-thread work | 13,2 dtk | 3,8 dtk |
| Bootup time | 5,8 dtk | 1,6 dtk |
| Unused JS (estimasi) | 184 KiB | 116 KiB |

Kesimpulan singkat: **kualitas dasar (A11y/BP/SEO/CLS/TTFB) sudah baik; bottleneck utama ada di LCP dan TBT**, didominasi JavaScript/animasi di atas fold, bukan TTFB.

## 3. Temuan utama

### 3.1 LCP terlambat karena elemen hero baru dirender/ditampilkan setelah hidrasi
- Elemen LCP mobile adalah **paragraf hero**; desktop adalah **H1 hero** (“Harga Jujur,”).
- Insight `lcp-breakdown-insight` menunjukkan **element render delay** dominan (mobile ±6,47 dtk; desktop dilaporkan ±6,29 dtk), sementara TTFB hanya ±100–217 ms.
- Penyebab yang terlihat di kode:
  - Hero di-gate oleh `introDone` (`animate={introDone ? "show" : "hidden"}` di `src/components/sections/hero.tsx`), sementara intro loader berjalan ±2,13 dtk pada kunjungan pertama (profil Lighthouse selalu sesi baru).
  - Entrance hero memakai `framer-motion` (opacity/transform) dan heading berputar dengan animasi ketik; LCP menunggu teks benar-benar tampil.
  - Main thread sibuk oleh hidrasi + chunk besar sebelum/ketika hero masuk.

### 3.2 JavaScript awal terlalu berat
- Chunk `7081` (mengandung `framer-motion`): **105 KiB transfer / 348 KiB raw**, bootup **2.645 ms** di mobile (script evaluation 2.414 ms) dan **1.037 ms** di desktop — kontributor terbesar.
- Chunk lain: `8245` (±45 KiB transfer, bootup 1.582 ms mobile), `4bd1b696` (±64 KiB transfer, bootup 1.525 ms mobile), dokumen `/` sendiri ±3.282 ms bootup.
- Framer Motion diimpor statis di banyak komponen beranda (`hero`, `navbar`, `why-us`, `stats`, `process-timeline`, `cta-contact`, `scroll-progress`, `intro-loader`, `faq-accordion`, `service-card`, dll.) sehingga ikut ke bundel awal.
- Estimasi unused JS: 184 KiB mobile / 116 KiB desktop; legacy JS ±13 KiB.

### 3.3 Firebase Auth ikut termuat di beranda publik
- Root `src/app/layout.tsx` membungkus semua halaman dengan `AuthProvider` → `onAuthChange` → `@/lib/auth` → **Firebase Auth SDK** (±220 KiB raw pada chunk `711f8d0a` 170 KiB + `9959` 76 KiB, sebagian ter-transfer) dan memicu `firebaseapp.com/__/auth/iframe.js` (**94 KiB transfer**) serta `apis.google.com` (long task 236 ms) walau pengunjung belum login.
- Ini beban tambahan untuk pengunjung anonim beranda, padahal auth baru dibutuhkan saat cek sesi akun/keranjang/wishlist atau login.

### 3.4 GA4 masih menambah beban setelah load
- `gtag.js` **164 KiB transfer**, bootup 729 ms mobile, dan dua long task (458 ms + 249 ms) di sekitar 11 dtk pada mobile. `lazyOnload` sudah membantu, tetapi masih dihitung dalam audit TBT/TTI.
- Vercel Analytics sudah menjadi sumber utama; GA4 bisa ditunda lebih jauh (idle setelah interaksi/prioritas lebih rendah) atau dimuat setelah sinyal interaksi pengguna.

### 3.5 Gambar Cloudinary & CSS
- Gambar portofolio/`showcase-band` memakai `w_900`; Lighthouse memperkirakan penghematan **341 KiB (mobile)** / **268 KiB (desktop)** dari delivery gambar (banyak thumbnail tidak butuh 900px; beberapa di bawah fold).
- Render-blocking CSS hanya ±90 ms mobile (minor); cache insight ±81 KiB (minor).
- CLS sudah sangat baik (0 mobile, 0,022 desktop).

## 4. Rekomendasi optimasi (prioritas)

| Prioritas | Area | Tindakan | Dampak yang diharapkan |
| --- | --- | --- | --- |
| **P0** | LCP hero | Jangan sembunyikan teks hero LCP di balik `opacity: 0`/intro. Biarkan hero ter-paint dari HTML/CSS (SSR terlihat), pindahkan animasi ke properti transform atau mulai setelah konten terlihat; pertimbangkan intro overlay tanpa menahan render teks hero / perpendek intro kunjungan pertama. | LCP mobile turun drastis dari 11,1 dtk (target awal < 4 dtk, lalu evaluasi < 2,5 dtk); desktop lebih stabil. |
| **P0** | Framer Motion | Kurangi `framer-motion` di bundel kritis: ganti animasi sederhana hero/navbar/CTA dengan CSS; gunakan `LazyMotion` + `m` + `domAnimation` (hindari full `motion`/`domMax`), atau dynamic import untuk section di bawah fold. | Mengurangi chunk `7081`/`8245`, TBT mobile 3,4 dtk → target < 1 dtk, main-thread turun. |
| **P1** | Firebase Auth | Tunda inisialisasi `AuthProvider`/Firebase SDK sampai idle atau interaksi pertama (mis. `requestIdleCallback`/dynamic import di `useEffect`), tanpa memblokir render/klik awal. Pastikan status login tetap ter-update dan alur checkout/wishlist tidak regresi. | Hemat ±220 KiB raw JS + 94 KiB iframe + long task gapi; membantu TBT/LCP. |
| **P1** | GA4 | Muat `gtag.js` setelah idle/interaksi pertama (atau tetap `lazyOnload` tapi dengan `requestIdleCallback`/timeout panjang) dan pastikan event konversi tetap terkirim lewat Vercel Analytics. | Menghilangkan ±0,7 dtk bootup + 2 long task mobile. |
| **P2** | Gambar Cloudinary | Tambahkan `srcset`/`sizes` atau turunkan lebar (`w_400`/`w_600`) untuk thumbnail, pertahankan `loading="lazy"` + `decoding="async"` untuk gambar di bawah fold. | Hemat ±270–340 KiB; memperbaiki LCP gambar di rute lain. |
| **P2** | CSS/cache | Evaluasi CSS render-blocking (±90 ms) dan cache aset setelah P0/P1 selesai. | Perbaikan kecil. |

**Rencana verifikasi setelah optimasi:** ulangi Lighthouse mobile & desktop minimal 2–3 run untuk melihat varians, bandingkan metrik di atas, lalu jalankan gate penuh (`lint`, `tsc`, `test:unit`, `build`, E2E Chrome penuh) dan cek produksi skeleton/CSP.

## 5. Gate sesi audit

- Verifikasi produksi: E2E terarah produksi **5/5** ✅ (skeleton 2/2 + security/CSP 3/3)
- Lighthouse produksi: baseline tersimpan di `C:\Users\lupya\AppData\Local\Temp\opencode\lh-mobile.json` dan `lh-desktop.json` (tidak di-commit)
- Tidak ada perubahan kode aplikasi; tidak ada gate build/unit yang perlu dijalankan ulang.
