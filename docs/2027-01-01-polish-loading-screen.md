# Polish Layar Loading Root (Brand Loading Screen)

**Tanggal:** 2027-01-01
**Status:** Selesai (kode + gate lokal)
**Cakupan:** `src/app/loading.tsx`, `src/app/globals.css` (keyframes progres), `scripts/loading-screen.test.ts`. Tidak menyentuh navbar, bottom nav, autentikasi, maupun konten homepage F0–F9.

## 1. Latar belakang & temuan

Keluhan pemilik dari tangkapan layar produksi: layar loading terlihat generik dan tidak profesional. Audit `src/app/loading.tsx` menemukan:

| Temuan | Dampak |
| --- | --- |
| `min-h-[60vh] bg-surface` | Latar abu-abu hanya menutup 60% tinggi layar, bagian bawah tampak putih kosong (terlihat jelas di 1440×900) |
| Spinner CSS `animate-spin` + teks "Memuat…" polos | Tidak ada identitas brand (logo/warna/typography LKTech), terasa seperti template bawaan |
| Tanpa `role="status"` / `aria-live` | Pembaca layar tidak mendapat pengumuman status memuat |
| Loading boundary root dirender di luar halaman | Tidak ada navbar/footer/skeleton; perlu menutup penuh viewport agar tidak tampak patah |

## 2. Perbaikan

- **Layar penuh & berlapis:** overlay `fixed inset-0 z-[200] bg-surface` menutup seluruh viewport (termasuk saat transisi dari halaman lama), dengan latar dekoratif: glow biru brand radial, grid halus bermasker radial, dan orb blur di belakang mark.
- **Identitas brand instan:** mark LKTech SVG inline (vektor sama dengan `public/logo/lktech-logo.svg`) — ter-paint langsung dari HTML tanpa permintaan jaringan/JS tambahan. Wordmark `LKTech` memakai font display + tracking lebar.
- **Indikator progres:** track `h-1` dan bar gradien `primary-dark → primary → primary-light` yang bergerak mulus via keyframes `lk-loader-progress` (1.4 dtk, easing kubik) tanpa titik jeda; dihormati `prefers-reduced-motion` (aturan global menghentikan animasi, bar kembali ke posisi dasar yang tetap terlihat di kiri).
- **Status aksesibel:** `role="status"`, `aria-live="polite"`, `aria-atomic="true"`; teks terlihat "Memuat halaman…" (`text-slate-600`, kontras AA di atas `#f8fafc`); logo, wordmark, dan dekorasi `aria-hidden`.
- **Tanpa dependensi/JS baru:** CSS murni + SVG inline; tetap Server Component.

## 3. Test regresi

`scripts/loading-screen.test.ts` (+2 test unit):
- Memastikan loading root memakai overlay `fixed inset-0`, `role="status"` + `aria-live="polite"`, teks "Memuat halaman…", SVG mark brand, kelas progres, serta tidak kembali ke spinner polos/`min-h-[60vh]`.
- Memastikan keyframes `lk-loader-progress` + variabel animasi terdaftar dan aturan `prefers-reduced-motion` tetap ada.

## 4. QA visual (Chrome produksi lokal)

Diambil dengan menimpa `body` memakai markup `loading.tsx` pada bundel CSS produksi (loading boundary asli terlalu singkat untuk ditahan):

| Viewport | Overlay | Track / bar | Animasi | Overflow X |
| --- | --- | --- | --- | --- |
| 1440×900 | 1440×900 (penuh) | 256px / 128px | `lk-loader-progress` 1.4s | 0 |
| 768×1024 | 768×1024 (penuh) | 256px / 128px | 1.4s | 0 |
| 390×844 | 390×844 (penuh) | 224px / 112px | 1.4s | 0 |
| 320×700 | 320×700 (penuh) | 224px / 112px | 1.4s | 0 |

- Latar menutup seluruh layar (tidak ada lagi pita putih bawah), tanpa overflow horizontal; mark 80px di mobile, 96px di desktop; wordmark memakai Space Grotesk.
- **Reduced motion:** `animation-duration` menjadi `1e-06s` (aturan global), bar berhenti di posisi dasar di dalam track (`barX=0`, lebar 112px) — tetap terlihat tanpa animasi.
- Scroll/viewport aman: overlay `fixed inset-0 z-[200]` menutup navbar/bottom nav/isi lama selama transisi.

## 5. Gate

- `npm run lint` — ✅ lulus (final)
- `npx tsc --noEmit` — ✅ lulus
- `npm run test:unit` — ✅ **1267/1267** (termasuk 2 test `loading-screen`)
- `npm run build` — ✅ lulus (220 halaman)
- E2E publik Chrome penuh — ✅ **77/77** (4.4m)
- QA visual Chrome 320×700 / 390×844 / 768×1024 / 1440×900 + reduced motion — ✅

## 6. Catatan QA manual lanjutan

- Uji loading boundary asli pada jaringan lambat/3G dan navigasi client-side di perangkat nyata iOS/Android.
- Uji screen reader (pengumuman `role="status"` "Memuat halaman…") dan zoom 200%.
- Run E2E penuh pertama sesi ini sempat mengalami 5 timeout flake pada test bottom nav/nav (hidrasi tertunda); test terkait lulus 5/5 saat dijalankan ulang terarah, lalu run penuh ulang **77/77 lulus** pada server yang sama.
