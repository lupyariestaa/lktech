# Polish Navbar Publik & Bottom Nav Mobile

**Tanggal:** 2026-12-31
**Status:** Selesai (kode + gate lokal)
**Cakupan:** `src/components/sections/navbar.tsx`, `src/components/sections/mobile-bottom-nav.tsx`, `src/lib/background-inert.ts` (baru), `src/app/globals.css`, E2E `e2e/nav.spec.ts` & `e2e/mobile-bottom-nav.spec.ts`. Autentikasi tidak diubah; homepage F0–F9 tidak diubah selain navbar bersama.

## 1. Ringkasan eksekutif

- **Navbar publik dipoles di semua breakpoint (320–1920px):**
  - Link desktop menjadi pill (`rounded-full`): active `bg-primary-50 text-primary`, hover `bg-slate-100/80`, underline lama dihapus.
  - Dropdown desktop lebih premium (`w-[21rem]`, border/shadow halus) dan dapat di-scroll (`max-h-[min(65dvh,27rem)] overflow-y-auto`) sehingga tetap muat di viewport pendek.
  - Logo mendapat target sentuh ≥44px (`min-h-11`) tanpa mengubah lebar; tombol ikon top bar diseragamkan (`h-11 w-11`, shadow, hover, `active:scale-95`); badge keranjang memakai `ring-2 ring-white`.
  - Entrance navbar tidak lagi menunda tampil di halaman non-intro (`initial={false}` saat `introDone`), hanya homepage dengan intro yang menganimasikan masuk (`y -16 → 0`, 0.55 dtk).
  - Saat bottom nav dimatikan di HP, tombol akun/admin otomatis muncul di top bar (sebelumnya hanya keranjang + hamburger).
- **Drawer mobile dirombak:**
  - Panel dipindah keluar `<header>` menjadi panel melayang fixed di bawah top bar (`top-[4.5rem]`, `rounded-3xl`, shadow besar); backdrop sibling di luar header. Header tetap setinggi ±69px sehingga backdrop selalu terlihat & dapat diklik bahkan di layar pendek 360×640.
  - Fokus & aksesibilitas modal diperbaiki: fokus awal masuk ke item pertama panel; logo & kelompok aksi top bar di-`inert`; hamburger tetap aktif; `main`, `footer`, bottom nav, dan skip link di-`inert` lewat helper `inertOtherBodyChildren`; Esc/backdrop mengembalikan fokus ke hamburger.
  - Scroll lock mengompensasi scrollbar pada body dan `paddingRight` header agar layout tidak bergeser.
  - Isi drawer dipoles: kartu switch "Navigasi bawah" dengan ikon, tombol aksi `rounded-2xl`, tautan/akordeon lebih rapi.
- **Bottom nav & bottom sheet Aksi Cepat dipoles:**
  - Bar lebih premium: radius besar, border/ring/shadow berlapis, `bg-white/90 backdrop-blur-xl`, label 11px, ikon pill active dengan ring primary, stroke width menyesuaikan state aktif.
  - Tombol tengah "Aksi Cepat" memakai gradient `primary → primary-dark`, ring putih, shadow berwarna, animasi `Zap` saat sheet terbuka.
  - Bottom sheet: handle drag-down-to-close memakai Pointer Events + GSAP (threshold `min(120px, 22% tinggi panel)`, revert halus bila di bawah ambang, durasi 0 saat reduced motion); kartu kiri-kanan sejajar per baris (`h-full`, `min-h-[5.25rem]`), ikon dalam kotak putih ber-ring, badge jumlah keranjang, divider sebelum tombol WhatsApp, `aria-describedby` pada dialog.
  - Seluruh latar di-`inert` selama sheet terbuka (termasuk header, bottom nav, skip link).
  - Offset bawah body & CTA lengket `/tools` disesuaikan dengan tinggi bar baru (`6rem` / `5.5rem`).
- **Test:** E2E `e2e/nav.spec.ts` **19 → 23**, `e2e/mobile-bottom-nav.spec.ts` **8 → 11**; seluruh test lama tetap dipertahankan.

## 2. Baseline & temuan audit

Audit Chrome (produksi lokal `next start`) pada 320/360/390/430/640/768/1024/1279/1280/1440/1920px — homepage (top & scrolled), `/tentang`, `/tools`, drawer (360×640, 390×844, 844×390, 568×320), dropdown pendek 1280×420, bottom sheet 320/390 (termasuk drag), bottom nav off, serta pemeriksaan label 320px tanpa truncate/overflow:

| Temuan | Dampak |
| --- | --- |
| Drawer berada di dalam `<header>` | Header membesar mengikuti panel dan `backdrop-filter` menjadi containing block backdrop → backdrop hanya setinggi panel, sulit/tak terklik di layar pendek |
| Logo & keranjang tetap dapat difokus saat drawer terbuka | Fokus keyboard/AT bocor ke latar dialog |
| `main`/footer/bottom nav tidak `inert` saat drawer/sheet terbuka | Screen reader & Tab tetap mencapai konten belakang |
| Logo hanya setinggi 32px | Target sentuh di bawah 44px |
| Dropdown Layanan 394px tanpa batas tinggi | Terpotong di viewport pendek |
| Header baru muncul setelah intro di halaman dalam | Terasa lambat karena menunggu animasi entrance |
| Bottom nav off menghilangkan akses akun di `<640px` | Akun hanya bisa diakses lewat drawer |
| Struktur drawer belum konsisten + sheet belum punya drag-to-close | Kurang terasa profesional/alami di perangkat sentuh |

## 3. Keputusan desain

| Keputusan | Alasan | Alternatif ditolak |
| --- | --- | --- |
| Drawer melayang fixed di luar `<header>` | Header tetap ringkas; backdrop menutupi seluruh sisa viewport & selalu terklik | Tetap di dalam header (menutupi backdrop di layar pendek) |
| Helper `inertOtherBodyChildren(keep)` | Menandai semua anak `<body>` di luar modal sebagai `inert` dan memulihkan hanya yang diubahnya; aman untuk React/komponen lain | Manual satu per satu tiap modal (mudah terlewat) |
| Fokus awal ke item pertama panel | Pengguna keyboard langsung berada di konten dialog; hamburger tetap bagian siklus fokus untuk menutup | Fokus tetap di hamburger (Tab berikutnya harus melewati beberapa elemen) |
| Navbar non-intro langsung tampil (`initial={false}`) | Menghilangkan keterlambatan entrance di halaman dalam tanpa mengubah homepage ber-intro | Menghapus animasi intro homepage |
| Tombol akun muncul kondisional saat bottom nav off | Menjaga akses akun di HP tanpa mengubah tata letak saat bottom nav aktif | Selalu tampil (top bar 320px terlalu padat) |
| Drag-to-close hanya di handle | Area konten sheet tetap dapat di-scroll/diklik normal | Drag seluruh panel (bentrok dengan scroll internal) |
| Threshold `min(120px, 22% tinggi panel)` | Proporsional untuk layar pendek & tinggi; mencegah tutup tak sengaja | Threshold tetap (terlalu sensitif di layar pendek) |

## 4. Perubahan implementasi

### 4.1 `src/lib/background-inert.ts` (baru)

- `inertOtherBodyChildren(keep)` menaik dari elemen `keep` ke anak langsung `<body>`, lalu menandai anak langsung lainnya (kecuali `SCRIPT`/`STYLE`/`LINK`/`TEMPLATE`/`NEXT-ROUTE-ANNOUNCER`) sebagai `inert`.
- Mengembalikan fungsi pemulih yang hanya mengembalikan elemen yang tadinya aktif.

### 4.2 `src/components/sections/navbar.tsx`

- Link desktop pill; dropdown `w-[21rem]`, scrollable `max-h-[min(65dvh,27rem)] overflow-y-auto overscroll-contain`, shadow `shadow-2xl` & border `slate-200/80`.
- Entrance: `initial={introDone || reduced ? false : { y: -16, opacity: 0 }}`, durasi 0.55 dtk.
- Logo dibungkus wrapper `inert={open || undefined}` dengan `min-h-11`; grup aksi top bar dibungkus wrapper `inert` terpisah; hamburger tetap aktif dan berubah warna saat terbuka.
- Tombol akun/admin: `bottomNavEnabled ? "hidden sm:grid" : "grid"`.
- Drawer:
  - `backdropRef` selalu ter-mount di luar header (`top-[4.25rem]`, `z-[90]`), opacity animasi Framer Motion, klik memanggil `closeMobile(true)`.
  - Panel `#menu-mobile` di dalam wrapper fixed `top-[4.5rem] z-[95] max-w-xl mx-auto`, `rounded-3xl`, scroller `max-h-[calc(100dvh-5.75rem)]`.
  - Efek baru: fokus awal item pertama panel; `inertOtherBodyChildren([header, panel, backdrop])`; scroll lock + kompensasi `body.paddingRight` & `header.paddingRight`.
  - Focus trap menyertakan hamburger + item panel terlihat; Tab maju dari hamburger masuk ke item pertama panel; Shift+Tab dari item pertama ke hamburger.
- Isi drawer: kartu switch "Navigasi bawah" dengan ikon `PanelBottom`, tombol aksi `rounded-2xl`, spacing & hover dirapikan.
- Akordeon submenu mobile: baris grid tertutup memakai `minmax(0,0fr)` + `min-h-0` + padding vertikal kondisional sehingga tinggi tertutup benar-benar **0px** (sebelumnya menyisakan celah 8px dari padding).

### 4.3 `src/components/sections/mobile-bottom-nav.tsx`

- Item nav: label 11px, gap 1, pill ikon active `bg-primary-50 ring-1 ring-primary/15`, stroke width 2.4/1.9, label aktif `font-semibold`.
- Bar: `rounded-[1.9rem]`, `bg-white/90`, `ring-1 ring-white/70`, shadow dalam, padding `px-2 py-1.5` (`px-1.5` + padding item lebih rapat di bawah 360px agar label tidak terpotong di 320px).
- Tombol tengah: gradient `from-primary to-primary-dark`, `ring-[3px] ring-white`, hover/active scale, ikon `Zap` fill 0.22 + rotasi/skala saat sheet terbuka.
- Bottom sheet:
  - `aria-describedby="quick-actions-desc"` + paragraf deskripsi ber-id.
  - Zona handle `data-drag-handle` (`touch-none`, `cursor-grab`, `select-none`) dengan pointer handler `onDragStart/onDragMove/onPointerUp/onPointerCancel`.
  - Drag memakai `gsap.set(panel, { y })` + meredupkan backdrop proporsional; di bawah ambang kembali `gsap.to(panel, { y: 0 })`; di atas ambang `setSheetOpen(false)` sehingga timeline tutup GSAP menganimasikan `yPercent → 100` dan mereset `y`; durasi 0 saat reduced motion.
  - Kartu `h-full min-h-[5.25rem]`, ikon kotak putih ber-ring, badge jumlah keranjang di ikon, `active:scale-[0.98]`, divider `border-t border-slate-100 pt-3` sebelum WhatsApp.
  - Efek `inertOtherBodyChildren([sheetRootRef.current])` saat sheet terbuka; timeline & efek fokus/Esc/scroll lock tetap dipertahankan.

### 4.4 `src/app/globals.css`

- `body.lk-has-bottom-nav` padding bawah `calc(6rem + env(safe-area-inset-bottom))`; `.tools-sticky-cta` bottom `calc(5.5rem + env(safe-area-inset-bottom))` agar tidak tertutup bar yang lebih tinggi.

### 4.5 Test E2E

- `e2e/nav.spec.ts` (+4): dropdown scrollable di viewport pendek 1280×420; drawer di luar header + klik backdrop + fokus kembali di 360×640; fokus awal panel + `inert` logo/keranjang/main/footer/bottom nav; logo target ≥44px di mobile & desktop.
- `e2e/mobile-bottom-nav.spec.ts` (+3): `aria-describedby` + kartu sejajar per baris + latar inert; drag handle menutup/mengembalikan sheet; bottom nav off memunculkan tombol akun di top bar; assertion overflow horizontal sheet di 320px.

## 5. Daftar file

| File | Peran | Status |
| --- | --- | --- |
| `src/lib/background-inert.ts` | Helper inert anak `<body>` untuk modal | baru |
| `src/components/sections/navbar.tsx` | Polish navbar, drawer melayang, inert/fokus/scroll-lock | diubah |
| `src/components/sections/mobile-bottom-nav.tsx` | Polish bottom nav & bottom sheet, drag-to-close GSAP | diubah |
| `src/app/globals.css` | Offset bawah body & CTA lengket Tools | diubah |
| `e2e/nav.spec.ts` | Regresi navbar tambahan | diubah |
| `e2e/mobile-bottom-nav.spec.ts` | Regresi bottom nav/sheet tambahan | diubah |
| `docs/README.md`, `TASK-SELANJUTNYA.md` | Indeks & log sesi | diubah |

## 6. Hasil verifikasi & gate

- `npm run lint` — ✅ lulus
- `npx tsc --noEmit` — ✅ lulus
- `npm run test:unit` — ✅ **1265/1265** lulus
- `npm run build` — ✅ lulus (hanya warning chunk circular dependensi bawaan)
- E2E target (nav 23 + bottom nav 11 + CTA 3) Chrome — ✅ **37/37** lulus
- E2E publik Chrome penuh — ✅ **76/76** lulus (69 baseline + 7 test regresi baru; admin auth E2E tetap opt-in emulator)
- QA visual Chrome 320–1920px (audit skrip + screenshot) — ✅ tidak ada overflow horizontal; header 69px; bottom nav tersembunyi ≥640px; label 320px tidak terpotong; drawer/sheet muat & fokus/inert sesuai.

## 7. QA manual lanjutan (opsional owner)

- Uji perangkat nyata iOS Safari & Android Chrome: safe-area, drag handle bottom sheet, scroll hide/show, orientasi landscape.
- Uji screen reader nyata & zoom 200% (drawer & bottom sheet, `inert` + focus trap).
- Uji lintas browser Firefox/Safari (QA manual lama tetap terbuka).
- Verifikasi nonce CSP & mode Upstash setelah deploy; advisory dev-only `glob`/`minimatch` via `firebase-tools`.

## 8. Out of scope

- Mengubah alur autentikasi/dashboard.
- Mengubah konten/section homepage F0–F9 selain navbar bersama.
- Menjadikan bottom nav tersedia di ≥640px.
- Menambah item bottom nav atau aksi cepat baru.
