# Upgrade CTA Kontak Responsif & Navigasi Bawah Mobile (GSAP)

**Tanggal:** 2026-12-30
**Status:** Selesai (kode + gate lokal)
**Cakupan:** Section CTA Kontak bersama (`src/components/sections/cta-contact.tsx`), navigasi bawah mobile + bottom sheet "Aksi Cepat" (`src/components/sections/mobile-bottom-nav.tsx`, `src/lib/mobile-nav.ts`, `src/lib/bottom-nav-preference.ts`), integrasi di `navbar.tsx`, penyesuaian CTA lengket `/tools`, unit test, dan E2E. Autentikasi tidak diubah; homepage F0–F9 tidak diubah selain navbar bersama. Dependensi baru: **`gsap`** (diminta pemilik untuk animasi navigasi mobile).

## 1. Ringkasan eksekutif

- **CTA Kontak (`CtaContact`, `section#kontak`) dipoles untuk mobile:**
  - `<640px` menjadi **full-bleed 100%** tanpa radius/margin samping; padding dalam 20px; section `py-14`.
  - Badge **"Siap Memulai?"** dihapus (terasa template/AI-slop).
  - Heading mobile ~26px `text-balance`; tombol **stacked full-width** (tinggi 48px), tidak pecah dua baris; baris email `break-words`.
  - Mulai `sm` (≥640px) kembali kartu rounded `2.5rem` dengan padding lega seperti sebelumnya.
  - Animasi masuk + blob dekoratif menghormati `prefers-reduced-motion` lewat `useReducedMotionPreference`.
  - Karena komponen dipakai bersama, perbaikan otomatis berlaku di **semua halaman** pemakai `CtaContact` (`/`, `/layanan`, `/layanan/[slug]`, `/layanan/[slug]/[kota]`, `/harga`, `/promo`, `/tentang`, `/blog/[slug]`, `/portofolio/[slug]`).
- **Navigasi bawah mobile (khusus `<640px`):**
  - Default **top bar + bottom nav tampil bersamaan**; bottom nav bisa dimatikan lewat switch **"Navigasi bawah"** di drawer mobile (preferensi `localStorage`, default aktif).
  - Item: **Beranda · Layanan | Aksi Cepat | Produk · Saya** (floating bar ala aplikasi mobile, target sentuh ≥44px, safe-area bawah).
  - **Aksi Cepat** membuka bottom sheet modern dari bawah (GSAP) berisi 6 tautan cepat + tombol WhatsApp; mendukung Esc, klik backdrop, focus trap, scroll lock, dan pengembalian fokus.
  - **Saya** mengarah ke `/akun` bila user login, `/admin` bila admin login, atau `/masuk` bila belum login.
  - **Scroll hide/show (GSAP):** saat scroll ke bawah di HP, top bar dan bottom nav sembunyi; scroll ke atas sedikit langsung muncul lagi; selalu tampil di dekat puncak halaman, saat drawer terbuka, atau saat fokus keyboard masuk area navigasi.
  - Body diberi padding bawah saat bottom nav aktif agar konten/footer tidak tertutup; CTA lengket `/tools` otomatis terangkat di atas bottom nav.
- **Test:** unit `test:mobile-nav` **6/6** (total unit **1265/1265**); E2E baru `e2e/cta-contact.spec.ts` (3) + `e2e/mobile-bottom-nav.spec.ts` (8).

## 2. Baseline & temuan audit CTA

Audit Chrome pada 320/360/390/768/1280px:

| Temuan | Bukti sebelum perbaikan |
| --- | --- |
| Konten terasa kejepit di HP | Di 320px padding section 24px + padding kartu 32px = 56px per sisi; konten efektif hanya 208px |
| Heading & tombol pecah | Heading 30px jadi 4 baris; label tombol pecah 2 baris ("Mulai / Konsultasi", "Chat via / WhatsApp") |
| Badge terasa template | Badge uppercase "Siap Memulai?" menambah tinggi dan terasa AI-slop |
| Kartu rounded besar di layar sempit | Radius 40px + lebar 272px di 320px memperparah kesan sempit |

## 3. Keputusan desain

| Keputusan | Alasan | Alternatif ditolak |
| --- | --- | --- |
| CTA mobile full-bleed 100% tanpa radius | Memanfaatkan lebar layar penuh; konten 320px di layar 360px terasa lega | Tetap kartu dengan margin (konten makin sempit) |
| Badge "Siap Memulai?" dihapus | Mengurangi kesan template/AI-slop dan tinggi section | Mempertahankan badge dengan gaya lain |
| Tombol stacked full-width di `<640px` | Mudah dijangkau ibu jari, label tidak pecah | Tetap `flex-wrap` (label pecah dua baris di 320px) |
| Bottom nav hanya `<640px` | Sesuai keputusan pemilik; tablet 640–1279px tetap top bar + CTA + hamburger | Tampil sampai `<1280px` (termasuk tablet) |
| Default bottom nav aktif + switch di drawer | "Default keduanya ada"; pengguna tetap bisa mematikan; preferensi disimpan | Selalu tampil tanpa opsi matikan |
| Animasi baru memakai GSAP | Permintaan pemilik; timeline bottom sheet & hide/show scroll lebih terkontrol | Framer Motion untuk semua (tidak sesuai permintaan) |
| Scroll ke bawah sembunyikan top bar + bottom nav, scroll ke atas tampilkan keduanya | Membebaskan ruang baca di HP; muncul lagi dengan gerakan ke atas sedikit | Hanya bottom nav yang sembunyi (top bar tetap memakan ruang) |
| `Saya` → `/akun` / `/admin` / `/masuk` | Mengikuti perilaku ikon profil navbar yang sudah ada | Selalu `/akun` (user belum login tetap dilempar ke guard) |
| Toggle `localStorage` + store `useSyncExternalStore` | Preferensi konsisten antar komponen (drawer, bottom nav, CTA lengket Tools) dan aman SSR | Context baru di root layout (menyentuh layout global) |

## 4. Perubahan implementasi

### 4.1 `src/components/sections/cta-contact.tsx`

- Section: `py-14 sm:px-6 sm:py-20 lg:py-24`; kartu: `rounded-none px-5 py-12 sm:rounded-[2.5rem] sm:px-10 sm:py-14 lg:px-14 lg:py-16`.
- Badge dihapus; heading `text-[1.625rem] leading-[1.15] sm:text-4xl lg:text-[2.6rem]`.
- Tombol: `flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:justify-center`; masing-masing `w-full sm:w-auto whitespace-nowrap`.
- Email `break-words`; ikon dekoratif `aria-hidden`.
- `useReducedMotionPreference()` mematikan animasi masuk & denyut blob.

### 4.2 `src/lib/mobile-nav.ts` (murni, teruji)

- `BOTTOM_NAV_ITEMS` (Beranda, Layanan, Produk, Saya) & `QUICK_ACTIONS` (6 tautan: Konsultasi Gratis, Lihat Harga, Promo & Kupon, Keranjang, LKTech Tools, Portofolio).
- `resolveAccountHref(isSignedIn, isAdmin)` → `/admin` / `/akun` / `/masuk`.
- `isBottomNavActive(pathname, id)` untuk active state termasuk rute turunan.
- `BOTTOM_NAV_STORAGE_KEY` + `parseBottomNavEnabled(raw)` (default tampil).
- `nextMobileChromeHidden({ lastY, y, hidden })` — keputusan sembunyi/muncul saat scroll (ambang aman 32px, sembunyi setelah y > 96 & delta > 8, muncul saat delta < -4).

### 4.3 `src/lib/bottom-nav-preference.ts`

- Store preferensi `useBottomNavEnabled()` berbasis `useSyncExternalStore` + `setBottomNavEnabled()`; mendengarkan event `storage` lintas tab; fallback aman bila `localStorage` diblokir.

### 4.4 `src/components/sections/mobile-bottom-nav.tsx`

- Floating bar `fixed` bawah `z-[80]`, hanya `sm:hidden`; 4 tautan + tombol tengah "Aksi Cepat" (ikon `Zap`, elevated circle).
- Active state + `aria-current` (`page`/`true`); `aria-label="Navigasi bawah"`.
- Bottom sheet `#quick-actions-sheet` (`role="dialog"`, `aria-modal`, `aria-labelledby`): grid 2 kolom aksi cepat + tombol WhatsApp (`TrackedWaButton`, lokasi `bottom-nav-quick-actions`).
- GSAP:
  - Entrance bar setelah `introDone` (inner bar, tidak bentrok dengan transform scroll-hide).
  - Buka/tutup sheet: timeline opacity backdrop + `yPercent` panel; durasi 0 saat reduced motion.
- Aksesibilitas sheet: root `inert`/`aria-hidden` saat tertutup, fokus awal ke tombol tutup, Esc menutup, focus trap Tab/Shift+Tab, klik backdrop menutup, fokus kembali ke tombol "Aksi Cepat", body scroll lock + kompensasi scrollbar, tutup otomatis saat rute berubah / layar melebar ≥640px.
- Efek `document.body.classList.add("lk-has-bottom-nav")` saat aktif untuk padding bawah & offset CTA lengket Tools.

### 4.5 `src/components/sections/navbar.tsx`

- Integrasi `MobileBottomNav` (props `enabled`, `signedIn`, `isAdmin`, `cartCount`, `introDone`, `reduced`, `navRef`, `inert` saat drawer terbuka).
- Switch `role="switch"` **"Navigasi bawah"** di drawer mobile (`sm:hidden`) untuk mengaktifkan/menonaktifkan bottom nav.
- Scroll hide/show GSAP pada `headerRef` (`yPercent -100/0`) dan `bottomNavRef` (`yPercent 160/0`) hanya di `(max-width: 639px)`; listener scroll di-throttle `requestAnimationFrame`; reset saat rute berubah, drawer dibuka, layar melebar, atau fokus masuk header/bottom nav.
- Transisi header diubah dari `transition-all` ke `transition-[background-color,border-color,box-shadow]` agar tidak bentrok dengan transform GSAP.

### 4.6 `src/app/globals.css` & `src/components/tools/landing/tools-sticky-cta.tsx`

- `body.lk-has-bottom-nav` di `<640px`: `padding-bottom: calc(5.5rem + env(safe-area-inset-bottom))`.
- `.tools-sticky-cta` diangkat ke `bottom: calc(5rem + env(safe-area-inset-bottom))` saat bottom nav aktif; class penanda ditambahkan di komponen.

### 4.7 Test

- `scripts/mobile-nav.test.ts` (**6 test**): urutan item, 6 aksi cepat unik, resolusi tujuan Saya, active state, parsing preferensi, keputusan hide/show scroll.
- `e2e/cta-contact.spec.ts` (**3 test**): mobile 320/360/390 full-bleed tanpa badge + tombol full-width; ≥640px kartu rounded; CTA hadir di 7 rute publik.
- `e2e/mobile-bottom-nav.spec.ts` (**8 test**): tampil <640px/sembunyi ≥640px + target sentuh; bottom sheet + fokus + Esc/backdrop + scroll lock; navigasi aksi cepat; toggle drawer tersimpan setelah reload; `Saya` → `/masuk` + active state; scroll hide/show; 320px tanpa overflow; reduced motion.
- `tsconfig.json`: `scripts/mobile-nav.test.ts` ditambahkan ke `exclude` (pola yang sama dengan test murni lain); `package.json`: script `test:mobile-nav`.

## 5. Daftar file

| File | Peran | Status |
| --- | --- | --- |
| `src/components/sections/cta-contact.tsx` | Polish CTA responsif mobile + hapus badge | diubah |
| `src/components/sections/mobile-bottom-nav.tsx` | Bottom nav + bottom sheet Aksi Cepat (GSAP) | baru |
| `src/components/sections/navbar.tsx` | Integrasi bottom nav, toggle drawer, scroll hide/show GSAP | diubah |
| `src/lib/mobile-nav.ts` | Model & logika murni bottom nav/aksi cepat | baru |
| `src/lib/bottom-nav-preference.ts` | Store preferensi bottom nav | baru |
| `src/components/tools/landing/tools-sticky-cta.tsx` | Class penanda offset di atas bottom nav | diubah |
| `src/app/globals.css` | Padding bawah mobile + offset CTA lengket Tools | diubah |
| `scripts/mobile-nav.test.ts` | Unit test logika mobile nav | baru |
| `e2e/cta-contact.spec.ts` | E2E responsif CTA | baru |
| `e2e/mobile-bottom-nav.spec.ts` | E2E bottom nav & bottom sheet | baru |
| `package.json`, `package-lock.json` | Dependensi `gsap` + script `test:mobile-nav` | diubah |
| `tsconfig.json` | Exclude unit test murni baru | diubah |
| `docs/README.md`, `TASK-SELANJUTNYA.md` | Indeks & log sesi | diubah |

## 6. Hasil verifikasi & gate

- `npm run lint` — ✅ lulus
- `npx tsc --noEmit` — ✅ lulus
- `npm run test:unit` — ✅ **1265/1265** lulus (termasuk `test:mobile-nav` 6/6)
- `npm run build` — ✅ lulus (build produksi; warning circular chunk pre-existing)
- E2E CTA + bottom nav Chrome — ✅ **11/11** lulus (`cta-contact` 3 + `mobile-bottom-nav` 8)
- E2E publik Chrome penuh (`$env:E2E_CHANNEL="chrome"; npx playwright test`) — ✅ **69/69** lulus (3.6 menit)

## 7. QA manual lanjutan (opsional owner)

- Uji di perangkat nyata iOS Safari & Android Chrome: safe-area bawah, scroll hide/show, buka/tutup bottom sheet, orientasi landscape.
- Uji keyboard mobile/desktop: Tab di bottom sheet, Esc, Shift+Tab trap, fokus kembali ke tombol Aksi Cepat.
- Uji `prefers-reduced-motion`: bottom sheet & hide/show tanpa animasi.
- Uji screen reader & zoom 200% (QA manual lama tetap terbuka).
- QA lintas browser Firefox/Safari tetap menjadi tindak lanjut manual yang sudah tercatat.

## 8. Out of scope

- Mengubah alur autentikasi/dashboard user/admin.
- Menambah item bottom nav di luar 4 item + Aksi Cepat yang disepakati.
- Mengubah konten/section homepage F0–F9 selain navbar bersama.
- Menjadikan bottom nav tersedia di tablet ≥640px.
