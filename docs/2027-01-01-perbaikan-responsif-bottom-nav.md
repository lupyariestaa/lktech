# Perbaikan Responsif & Profesional Bottom Nav Mobile

**Tanggal:** 2027-01-01
**Status:** Selesai (kode + gate lokal)
**Cakupan:** `src/components/sections/mobile-bottom-nav.tsx` (bar, item, tombol Aksi Cepat, bottom sheet) dan `e2e/mobile-bottom-nav.spec.ts`. Tidak menyentuh navbar desktop, drawer, autentikasi, maupun konten homepage F0–F9.

## 1. Latar belakang & temuan

Keluhan pemilik dari tangkapan layar 440×940: bottom nav masih terasa kurang responsif dan kurang profesional. Audit geometri Chrome produksi lokal (320–639px, 2× DPR) menemukan:

| Temuan | Dampak |
| --- | --- |
| Tombol tengah `h-14` dengan `-mt-6`, label `-mt-0.5` | Label "Aksi Cepat" mulai di y=915 sementara tombol berakhir y=917 → **tumpang tindih 2px** dan menempel tepi bawah bar |
| Label tengah 10px sedangkan label lain 11px, warna & bobot beda | Tipografi tidak konsisten, terlihat seperti tempelan |
| Kolom tengah lebar tetap `4.25rem` di layout flex | Di 320px ruang tab lain sempit/berat sebelah; label tengah terpotong (`Aksi Ce…`) sebelum padding kolom dihapus |
| Potongan ikon/label tidak satu garis | Ikon 32px vs tombol 56px membuat baseline label tidak sejajar |
| Sheet `inset-x-0` tanpa batas lebar konten | Di 480–639px kartu melebar berlebihan; di landscape 320px tinggi panel tidak dibatasi `min()` yang aman |
| Tidak ada umpan balik tekan eksplisit (`active:scale`, `touch-manipulation`) | Terasa kurang responsif saat disentuh |

## 2. Perbaikan

### 2.1 Bar & item navigasi
- Bar memakai **grid 5 kolom sama lebar** (`grid grid-cols-5`) menggantikan flex + kolom tengah lebar tetap; lebar dock `w-full max-w-md` (maks 448px) dan selalu terpusat.
- Semua item memakai **slot ikon setinggi 44px** yang sama dengan tombol Aksi Cepat → kelima label berada di satu garis baseline (selisih 0px) dan berada di dalam bar.
- Tampilan bar: `rounded-[1.75rem]`, `border-slate-200/85`, `bg-white/95 backdrop-blur-xl`, shadow berlapis (`0_14px_36px_-14px` + `0_2px_8px`). Tinggi bar 71px; total nav 87px (79px di viewport pendek `max-height:420px` lewat padding kompak).
- Tab biasa: ikon 32px dalam pil `rounded-xl`; aktif `bg-primary-50 text-primary ring-1 ring-primary/15` + `strokeWidth` 2.4, label `font-semibold`; nonaktif `text-slate-500`; label `text-[11px]`.
- Tombol **Aksi Cepat**: tetap menonjol tetapi menyatu rapi di bar — lingkaran gradient `primary → primary-dark` 44×44, halo `ring-[3px] ring-primary-50`, shadow biru, ikon Zap 22px (fill 0.25, rotasi/skala saat sheet terbuka), label "Aksi Cepat" 11px semibold biru yang sejajar label lain.
- Responsif sentuh: `active:scale-95` pada tab & tombol, `touch-manipulation`, `select-none`, hover hanya memperkuat warna ikon/label.
- Padding bar/nav di bawah 360px dipertahankan rapat (`px-2`/`px-1.5`) sehingga 320px bebas ellipsis dan overflow.

### 2.2 Bottom sheet Aksi Cepat
- Panel `max-h-[min(88dvh,44rem)]`, tetap scroll internal (`overflow-y-auto overscroll-contain`) dan bisa di-drag-tutup dari handle seperti sebelumnya.
- Konten dibungkus `mx-auto w-full max-w-md px-4 min-[420px]:px-5` agar proporsional di 480–639px.
- Kartu `h-full min-h-[5.25rem]` tetap sejajar per baris; badge keranjang dan `aria-describedby` dipertahankan; `touch-manipulation` ditambahkan.

## 3. Hasil pengukuran QA Chrome (produksi lokal)

| Viewport | Lebar bar | Tinggi bar / nav | Sebaran Y label | Truncate | Overlap label–tombol | Overflow X |
| --- | --- | --- | --- | --- | --- | --- |
| 320×700 | 304 | 71 / 87 | 0px | 0 | 2px (renggang) | 0 |
| 360×640 | 336 | 71 / 87 | 0px | 0 | 2px | 0 |
| 390×844 | 366 | 71 / 87 | 0px | 0 | 2px | 0 |
| 412×915 | 388 | 71 / 87 | 0px | 0 | 2px | 0 |
| 440×940 | 416 | 71 / 87 | 0px | 0 | 2px | 0 |
| 480–639 | 448 (terpusat) | 71 / 87 | 0px | 0 | 2px | 0 |
| 568×320 | 448 | 71 / 79 | 0px | 0 | 2px | 0 |

Semua target sentuh ≥44px (link 69px, tombol tengah 44px). Body padding 96px tetap di atas tinggi nav 87px; CTA lengket `/tools` (bottom 88px) menyisakan 9px di atas bar.

**Bottom sheet:** 320×700 muat penuh (panel 542px, scroll 542px), 440×940 muat penuh (497px), 568×320 dibatasi 282px dan dapat di-scroll (konten 497px); seluruhnya overflow horizontal 0 dan kartu sejajar per baris.

## 4. Test E2E baru

`e2e/mobile-bottom-nav.spec.ts` (+1, total **12**):
- **"bar responsif 320–639px: label sejajar, utuh, & Aksi Cepat tidak tumpang tindih"** — menguji lebar 320/360/390/440/639: dock terpusat, lebar ≤448, tanpa overflow; label "Aksi Cepat" utuh dan berada di bawah tombol (tidak menumpuk) serta di dalam bar; kelima label satu garis (selisih ≤1px); tinggi link & tombol ≥44px; viewport 568×320 tetap utuh di layar.

## 5. Gate

- `npm run lint` — ✅ lulus
- `npx tsc --noEmit` — ✅ lulus
- `npm run test:unit` — ✅ **1265/1265**
- `npm run build` — ✅ lulus
- E2E target (nav 23 + bottom nav 12 + CTA 3) Chrome — ✅ **38/38**
- E2E publik Chrome penuh — ✅ **77/77** (termasuk 69 baseline + 8 baru)
- QA visual Chrome 320–639 + sheet 320/440/568×320 — ✅

## 6. Catatan QA manual lanjutan

- Uji perangkat nyata iOS/Android: safe-area bawah, gesture bar, rotasi landscape, dan rasa umpan balik tekan.
- Uji screen reader (label tombol Aksi Cepat + aria-current tab) dan zoom 200%.
- Batasan tetap: bottom nav khusus `<640px`; breakpoint tablet/desktop tidak berubah.
