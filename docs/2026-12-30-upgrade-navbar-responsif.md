# Upgrade Navbar — Responsif, Drawer Mobile & Aksesibilitas

**Tanggal:** 2026-12-30
**Status:** Selesai (kode + gate lokal)
**Cakupan:** Navbar publik (`src/components/sections/navbar.tsx`), model menu murni (`src/lib/nav.ts`), komponen logo (`src/components/logo.tsx`), unit test menu, dan E2E navbar. Homepage F0–F9 tidak diubah selain navbar bersama; autentikasi tidak disentuh; tanpa dependensi baru.

## 1. Ringkasan eksekutif

Audit kode + QA Chrome pada 320–1920px menemukan 3 masalah kritis, 4 masalah penting, dan beberapa gap polish pada navbar. Semua fase perbaikan (P0–P2) disetujui dan diimplementasikan:

- **Breakpoint desktop penuh dipindah ke `xl` (≥1280px).** Rentang 1024–1279px kini memakai hamburger + CTA "Konsultasi" yang terlihat; logo tidak lagi tertekan flex (`shrink-0`).
- **Drawer mobile dapat di-scroll** (`max-h-[calc(100dvh-4.25rem)] overflow-y-auto overscroll-contain`), body terkunci saat terbuka, header solid, backdrop klik-untuk-menutup, Esc menutup & mengembalikan fokus ke hamburger, focus trap di hamburger + panel.
- **Menu tertutup `inert` + `aria-hidden`**; submenu akordeon tertutup juga `inert`, sehingga tidak ada lagi tautan tersembunyi yang masuk urutan Tab.
- **Active state diperbaiki:** FAQ bertanda `matchActive: false` tidak lagi menandai "Harga" aktif di homepage maupun `/kontak`; `aria-current` (`page`/`true`) ditambahkan di desktop & mobile; tautan aktif di-highlight di mobile dan dropdown.
- **CTA "Konsultasi" terlihat mulai `sm` (≥640px)** — tablet tidak lagi kehilangan jalur konversi utama.
- **Reduced motion dihormati** lewat `useReducedMotionPreference` (entrance navbar & animasi tinggi drawer durasi 0).
- **Test diperluas:** unit `test:nav-menu` 13/13 (active state, FAQ, Tools, helper murni) dan E2E navbar 19 test (desktop, mobile, responsif, drawer scroll, inert, Esc/backdrop, reduced motion).

## 2. Baseline & temuan audit/QA (sebelum perbaikan)

Metode: review `navbar.tsx`/`nav.ts`/`nav-menu.test.ts`/`e2e/nav.spec.ts`, lalu QA Chrome headless pada 15 lebar (320–1920px), tinggi 640/844/390, keyboard, Esc, klik luar, dan `prefers-reduced-motion: reduce`.

| Severity | Temuan | Bukti QA |
| --- | --- | --- |
| P0 | Logo tertekan flex di 1024–1094px | Logo 125×32 (rasio natural 3,94) menjadi 54×32 (rasio 1,68) di 1024px; navbar penuh baru muat ±1095px |
| P0 | Menu mobile tidak dapat di-scroll | Di 360×640 & landscape 844×390, panel setelah Layanan dibuka setinggi 699px; tombol bawah di luar viewport; scroll halaman menggerakkan body (scrollY 800) sementara panel tetap fixed |
| P0 | Menu tertutup tetap dapat difokus | `#menu-mobile` tinggi 1px, `visibility: visible`, tanpa `inert`/`aria-hidden`; Tab dari hamburger masuk Beranda/Layanan/anak submenu walau akordeon tertutup |
| P1 | Active state salah | Di `/` Beranda **dan** Harga aktif (FAQ `/#faq` dianggap `/`); di `/kontak` Harga aktif (FAQ `/kontak`); `aria-current` = 0 di semua rute; mobile tanpa style active |
| P1 | Perilaku drawer kurang | Klik luar & Esc tidak menutup; body tidak terkunci; header transparan saat menu dibuka di posisi atas; `openIdx` dipakai bersama desktop/mobile |
| P1 | Reduced motion diabaikan | Framer Motion tetap menganimasikan entrance 0,7 dtk & tinggi menu; hook `useReducedMotionPreference` sudah ada tetapi belum dipakai |
| P1 | CTA hilang di tablet & target sentuh | CTA hanya tampil ≥1024px; sub-link akordeon mobile 36px (<44px) |
| P2 | Polish desktop | Dropdown tanpa Esc, `aria-haspopup` belum sesuai pola disclosure, child aktif tidak di-highlight, panel tertutup belum `inert` |
| P2 | Cakupan test sempit | E2E hanya 1280px & 390px happy-path; unit belum menjaga regresi FAQ/Tools |

Yang sudah baik sebelumnya: menu satu sumber di `nav.ts`, dropdown desktop bisa hover + fokus keyboard, target item utama mobile 44px, focus-visible global, skip link, dan tidak ada overflow horizontal 320–1920px.

## 3. Keputusan desain

| Keputusan | Alasan | Alternatif ditolak |
| --- | --- | --- |
| Breakpoint nav penuh `xl` (≥1280px) | Ruang lega; logo utuh; 1024–1279px tetap punya CTA + hamburger | Memaksa nav penuh di 1024px (logo gepeng/terlalu rapat) atau breakpoint kustom 1100px (tidak standar) |
| CTA "Konsultasi" tampil mulai `sm` (≥640px), tinggi 44px | Tablet & laptop kecil tidak kehilangan CTA; target sentuh nyaman | Menyembunyikan CTA sampai ≥1024px (tablet tanpa CTA) |
| Logo `shrink-0` di navbar | Mencegah flex menekan rasio logo | Menurunkan ukuran logo secara responsif (mengubah identitas visual) |
| Drawer mobile scrollable + backdrop + scroll lock | Semua tautan & CTA terjangkau di layar pendek/landscape; fokus tidak bocor ke background | Panel `overflow-hidden` (tombol bawah tak terjangkau) atau dropdown tanpa backdrop |
| `inert` + `aria-hidden` untuk panel/akordeon tertutup | Menghapus tautan tersembunyi dari urutan Tab & accessibility tree sambil mempertahankan animasi | `display: none` (kehilangan animasi) atau hanya `opacity: 0` (tetap bisa difokus) |
| `matchActive: false` untuk FAQ | FAQ adalah tautan pintas (`/#faq` atau `/kontak`), bukan milik menu Harga | Mengubah `isActiveHref` global (memengaruhi `/#beranda`) atau menghapus FAQ dari menu |
| `useReducedMotionPreference` untuk motion navbar | Konsisten dengan section lain yang sudah menghormati preferensi pengguna | Membiarkan Framer Motion beranimasi penuh |
| Esc + klik backdrop + focus trap + restore fokus | Pola dialog/drawer mobile yang dapat diakses keyboard | Esc/klik luar tidak menutup (fokus terperangkap) |
| Child aktif di-highlight di dropdown & mobile | Kejelasan lokasi di rute turunan (`/layanan/...`, `/promo`) | Hanya item induk yang berubah warna |

## 4. Perubahan implementasi

### 4.1 `src/lib/nav.ts` (murni, teruji)

- Tambah `NavChild.matchActive?: boolean`; FAQ diberi `matchActive: false`.
- Tambah helper murni:
  - `isExactHref(pathname, href)` — path persis tanpa hash/query (untuk `aria-current="page"`).
  - `isNavChildActive(pathname, child)` — menghormati `matchActive: false`.
  - `isNavItemActive(pathname, item)` — item atau salah satu anak aktif.
- `isActiveHref` tetap dipertahankan (kompatibilitas test lama).

### 4.2 `src/components/sections/navbar.tsx`

- **Tier responsif:**
  - `<640px`: logo + keranjang + hamburger.
  - `640–1279px`: logo + keranjang + akun/admin + CTA "Konsultasi" (44px) + hamburger.
  - `≥1280px`: logo + nav penuh 8 item + keranjang + akun/admin + CTA; hamburger disembunyikan.
- **Logo** memakai `className="shrink-0"`; `Logo` menerima prop opsional `onClick` untuk menutup menu mobile saat navigasi.
- **Header** memakai latar solid (`bg-white/95 backdrop-blur-md`) saat `scrolled || open`; state menu desktop (`desktopOpenIdx`) dan mobile (`mobileOpenIdx`) dipisah; state di-reset saat `pathname` berubah dan saat breakpoint `min-width: 1280px` berubah (mencegah body terkunci saat melebar ke desktop).
- **Drawer mobile:**
  - Panel `role="dialog"` + `aria-modal` saat terbuka, `inert` + `aria-hidden` saat tertutup.
  - Inner scroller `max-h-[calc(100dvh-4.25rem)] overflow-y-auto overscroll-contain`; padding bawah `env(safe-area-inset-bottom)`.
  - Backdrop `fixed` di bawah bar (`top-[4.25rem]`) dengan `aria-hidden="true"` dan klik menutup; dirender sebagai sibling di luar `<header>` karena `backdrop-filter` pada header menjadikan header containing block untuk `position: fixed` (backdrop di dalam header hanya setinggi panel dan tidak menutupi sisa viewport — ditemukan saat E2E).
  - Body scroll lock + kompensasi scrollbar; listener `keydown` untuk Esc dan focus trap (hamburger + tautan/tombol panel yang tidak `inert`); fokus kembali ke hamburger saat Esc.
  - Akordeon tertutup `inert` + `aria-hidden` + `aria-controls`; tautan anak `min-h-11` (44px); active state + `aria-current`; ikon dekoratif `aria-hidden`.
- **Desktop dropdown:**
  - Trigger `aria-expanded` + `aria-controls`; panel punya `id`, `inert` + `aria-hidden` saat tertutup.
  - Esc menutup dan mengembalikan fokus ke trigger; `onMouseLeave` tidak menutup jika fokus keyboard ada di dalam item; child aktif di-highlight + `aria-current`.
  - `aria-current` pada tautan aktif (`page` bila path persis, `true` untuk item section/induk).
- **Motion:** entrance navbar memakai `initial={reduced ? false : ...}` dan durasi `0` saat reduced motion; drawer/backdrop juga durasi `0`; navbar `pointer-events-none` selama menunggu intro selesai di landing.
- **CTA:** `ButtonAnchor` `/kontak` tampil `hidden h-11 sm:inline-flex`; semua tautan header menutup menu mobile saat diklik.

### 4.3 `src/components/logo.tsx`

- Tambah prop opsional `onClick?: () => void` diteruskan ke `Link`; tidak mengubah pemakaian logo lain.

### 4.4 Test

- `scripts/nav-menu.test.ts`: dari 6 menjadi **13 test** — menu inti + Tools, `isExactHref`, FAQ `matchActive`, homepage hanya Beranda, `/kontak` tanpa Harga, Layanan di rute turunan, Harga/Promo, Tools di `/tools/panduan`.
- `e2e/nav.spec.ts`: dari 5 menjadi **19 test** — desktop (hover, submenu, keyboard/Esc, navigasi, active state di `/`, `/kontak`, `/layanan/...`, `/promo`), mobile (akordeon, regresi "Semua Layanan" ganda, active mobile, inert/urutan Tab, Esc/backdrop/scroll lock), responsif (1024–1279px logo utuh + CTA + hamburger, ≥1280px nav penuh, 320px tanpa overflow, drawer 360×640 & 844×390 scroll sampai CTA terakhir), reduced motion.

## 5. Daftar file

| File | Peran | Status |
| --- | --- | --- |
| `src/components/sections/navbar.tsx` | Implementasi utama tier responsif, drawer, backdrop, inert, fokus, active state, reduced motion | diubah |
| `src/lib/nav.ts` | `matchActive`, helper active murni | diubah |
| `src/components/logo.tsx` | Prop opsional `onClick` | diubah |
| `scripts/nav-menu.test.ts` | Regresi active state & helper menu | diubah |
| `e2e/nav.spec.ts` | E2E navbar diperluas | diubah |
| `docs/2026-12-30-upgrade-navbar-responsif.md` | Dokumen ini | baru |
| `docs/README.md`, `TASK-SELANJUTNYA.md`, `docs/2026-10-14-upgrade-navbar-bertingkat.md` | Indeks, log sesi, referensi | diubah |

## 6. Hasil verifikasi & gate

- `npm run lint` — ✅ lulus.
- `npx tsc --noEmit` — ✅ lulus.
- `npm run test:unit` — ✅ **1259/1259** lulus (termasuk `test:nav-menu` 13/13).
- `npm run build` — ✅ lulus (220 halaman; warning circular chunk pre-existing).
- E2E navbar Chrome (`$env:E2E_CHANNEL="chrome"; npx playwright test e2e/nav.spec.ts`) — ✅ **19/19** lulus.
- E2E publik Chrome penuh (`$env:E2E_CHANNEL="chrome"; npx playwright test`) — ✅ **58/58** lulus (3,4 menit).
- Catatan stabilisasi E2E: navigasi navbar memakai `domcontentloaded` + helper/retry (bukan `networkidle`), `logoBox` menunggu logo ter-render sebelum mengukur, dan uji drawer mengulang scroll sampai CTA terakhir masuk viewport setelah transisi akordeon selesai.
- E2E auth tidak dijalankan karena autentikasi tidak disentuh.
- Homepage F0–F9 tidak diubah selain navbar bersama.

## 7. QA manual lanjutan (opsional owner)

- Uji di perangkat nyata iOS Safari & Android Chrome: buka/tutup drawer, scroll di dalam drawer pada layar pendek, safe-area bawah, orientasi landscape.
- Uji keyboard desktop: Tab ke dropdown, Esc, Tab di drawer mobile, Shift+Tab dari hamburger.
- Uji `prefers-reduced-motion` (OS atau DevTools): entrance & drawer langsung tampil tanpa animasi.
- Uji screen reader & zoom 200% (QA manual lama tetap terbuka).
- QA lintas browser Firefox/Safari tetap menjadi tindak lanjut QA manual yang sudah tercatat.

## 8. Out of scope

- Mengubah isi/struktur menu (tetap 8 item + dropdown Layanan/Harga; Tools sudah ada sebelumnya).
- Mengubah section homepage F0–F9 selain navbar bersama.
- Autentikasi, dashboard admin, halaman lain, dependensi baru.
- Menambah pencarian di navbar atau redesign visual besar.

## 9. Referensi

- `docs/2026-10-14-upgrade-navbar-bertingkat.md` — baseline navbar bertingkat (dropdown/akordeon).
- `src/lib/nav.ts`, `src/components/sections/navbar.tsx` — sumber menu & komponen.
- `scripts/nav-menu.test.ts`, `e2e/nav.spec.ts` — regresi unit & E2E.
