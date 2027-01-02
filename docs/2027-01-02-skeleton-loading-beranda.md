# Skeleton Loading Beranda (Animated Skeleton `/`)

**Tanggal:** 2027-01-02
**Status:** Selesai (kode + gate lokal)
**Cakupan:** `src/app/(landing)/page.tsx`, `src/app/(landing)/loading.tsx`, `src/components/landing-skeleton.tsx`, `src/app/globals.css` (keyframes & utility shimmer), `scripts/landing-skeleton.test.ts`, `e2e/landing-skeleton.spec.ts`. Tidak mengubah konten, urutan section, metadata, maupun perilaku `IntroGate`/`IntroLoader` beranda; rute publik lain tetap memakai loading root brand (`src/app/loading.tsx`).

## 1. Latar belakang & tujuan

Layar loading root sudah dipoles menjadi overlay brand penuh (sesi 2027-01-01), tetapi belum ada skeleton yang menunjukkan struktur konten saat elemen beranda belum ter-render. Pemilik meminta **animated skeleton loading screen** yang proper, dimulai **khusus halaman landing (`/`)**.

Tujuan:

- Skeleton khusus `/` yang meniru ritme section beranda (navbar, hero, pratinjau, layanan, teknologi, portofolio, keunggulan, alur kerja, produk, statistik, harga, FAQ, CTA, footer).
- Shimmer halus dan profesional; tetap terlihat sebagai bidang datar saat `prefers-reduced-motion`.
- Status aksesibel (`role="status"`, `aria-live="polite"`, `aria-atomic="true"`, `aria-busy="true"`) dengan teks sr-only “Memuat halaman beranda LKTech…”, sementara seluruh elemen visual `aria-hidden`.
- CSS murni + Server Component: tanpa JS client, aset jaringan, atau dependensi baru.
- Tidak bocor ke rute lain, tidak menambah horizontal overflow, dan tidak mengganggu 77 E2E Chrome yang sudah ada.

## 2. Keputusan desain

| Keputusan | Alasan |
| --- | --- |
| Pindahkan homepage ke route group `src/app/(landing)/` + `loading.tsx` di dalamnya | URL tetap `/`; loading boundary skeleton hanya dimiliki segmen beranda. Root `src/app/loading.tsx` tetap menjadi fallback brand untuk rute publik lain. |
| `LandingSkeleton` sebagai Server Component CSS murni | Tidak ada hidrasi/JS tambahan; blok skeleton langsung ter-paint dari HTML stream. |
| Satu komponen `.lk-skeleton` + varian `.lk-skeleton-dark` | Gradien shimmer konsisten di seluruh section; varian gelap menjaga kontras di atas `Stats` (`bg-secondary`) dan banner CTA biru. |
| Keyframes `lk-skeleton-shimmer` 1.8 dtk `ease-in-out infinite` | Gerakan halus tanpa titik jeda; `background-position` bergeser 200% → -200%. |
| Aturan `prefers-reduced-motion` eksplisit | Animasi dan `background-image` dimatikan; blok tetap terlihat memakai `background-color` statis (`#e8edf6` / `rgba(255,255,255,0.14)`). Aturan global `animation-duration: 0.001ms` tetap berlaku. |
| Wrapper `overflow-hidden` + dekorasi `aria-hidden` | Mencegah overflow horizontal dari orb blur/glow dekoratif; pembaca layar hanya mendengar status memuat. |
| Tidak menambah elemen interaktif/landmark di skeleton | Menghindari tab stop palsu dan bentrok dengan intro gate/overlay yang sudah ada. |

Catatan perilaku streaming: pada pemuatan awal `/`, boundary root memang dapat menampilkan overlay brand sesaat sebelum segmen `(landing)` di-stream; begitu fallback segmen beranda tiba, skeleton landing tampil sampai konten hero siap. Pada navigasi client-side ke `/`, skeleton landing muncul selama payload RSC beranda dimuat.

## 3. Implementasi & daftar file

| File | Peran |
| --- | --- |
| `src/app/(landing)/page.tsx` | Homepage dipindah dari `src/app/page.tsx`; `revalidate = 300`, metadata, dan struktur `IntroGate`/`IntroLoader` dipertahankan. |
| `src/app/(landing)/loading.tsx` | Loading boundary khusus beranda yang merender `<LandingSkeleton />`. |
| `src/components/landing-skeleton.tsx` | Server Component skeleton 14 blok (navbar, hero, showcase, services bento, technologies, portfolio, why-us, process, produk, stats, pricing, FAQ, CTA, footer); status aksesibel di root. |
| `src/app/globals.css` | Keyframes `lk-skeleton-shimmer`, utility `.lk-skeleton` / `.lk-skeleton-dark`, dan override reduced-motion. |
| `scripts/landing-skeleton.test.ts` | 3 test unit statis: scope route group vs root loading, Server Component CSS murni + status aksesibel, shimmer & reduced motion. |
| `e2e/landing-skeleton.spec.ts` | 2 test E2E Chrome: `/` pada jaringan diperlambat menampilkan skeleton lalu konten hero; `/tentang` tidak memakai skeleton landing. |

## 4. QA visual & pengukuran (Chrome produksi lokal)

Metode: respons HTML `/` dipotong setelah script swap skeleton (`$RC("B:0","S:0")</script>`) memakai proxy lokal sementara agar skeleton dapat direkam stabil; subresource (CSS/font/JS) tetap dimuat penuh. Selain itu diuji navigasi client-side `/tentang` → `/` dengan RSC diperlambat (CDP throttle 80 KB/s). Skrip QA sementara tidak di-commit.

| Viewport | Tinggi skeleton | Overflow X (doc/body) | Section | Light bone | Dark bone |
| --- | --- | --- | --- | --- | --- |
| 320×700 | 13.351 px | 0 / 0 | 12 (+footer) | 324 | 19 |
| 390×844 | 13.782 px | 0 / 0 | 12 (+footer) | 324 | 19 |
| 768×1024 | 12.037 px | 0 / 0 | 12 (+footer) | 324 | 19 |
| 1440×900 | 9.541 px | 0 / 0 | 12 (+footer) | 324 | 19 |
| 1920×1080 | 9.721 px | 0 / 0 | 12 (+footer) | 324 | 19 |

- **Animasi normal:** computed `animation-name: lk-skeleton-shimmer`, `animation-duration: 1.8s`; gradien aktif (`linear-gradient(100deg, rgb(232,237,246) …)`), termasuk varian dark.
- **Reduced motion (390×844 & 1440×900):** `animation-name: none`, `animation-duration: 0s`, `background-image: none`, `background-color: rgb(232,237,246)` — blok tetap tampil statis.
- **Aksesibilitas:** `role="status"`, `aria-live="polite"`, `aria-atomic="true"`, `aria-busy="true"`; teks sr-only “Memuat halaman beranda LKTech…”; seluruh visual di dalam `aria-hidden="true"`.
- **Transisi:** setelah respons dilanjutkan, skeleton hilang (`count 0`) dan `#beranda` tampil di semua viewport; navigasi client-side `/tentang` → `/` juga menampilkan skeleton lalu konten hero.
- **Overflow:** `document.scrollWidth === innerWidth` di semua viewport. Elemen dekoratif blur/glow yang melewati tepi berada di dalam wrapper `overflow-hidden` (tidak menimbulkan scroll horizontal).

## 5. Gate

- `npm run lint` — ✅ lulus
- `npx tsc --noEmit` — ✅ lulus
- `npm run test:unit` — ✅ **1270/1270** (termasuk 3 test `landing-skeleton`)
- `npm run build` — ✅ lulus (220 halaman)
- E2E Chrome penuh (`$env:E2E_CHANNEL="chrome"; npx playwright test`) — ✅ **79/79**
- QA visual Chrome 320×700 / 390×844 / 768×1024 / 1440×900 / 1920×1080 + reduced motion — ✅

## 6. Catatan QA manual lanjutan

- Uji pengumuman `role="status"` dengan screen reader nyata (VoiceOver/NVDA/TalkBack) dan zoom 200%.
- Uji skeleton pada perangkat/browser nyata (Safari iOS/macOS, Firefox, Android Chrome) dengan jaringan 3G/4G.
- Uji transisi overlay loading root → skeleton landing pada koneksi lambat produksi untuk memastikan tidak ada kilatan berlebih.
- Pantau CLS/LCP produksi setelah deploy; skeleton tidak memuat gambar/aset eksternal.
