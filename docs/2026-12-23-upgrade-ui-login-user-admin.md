# Upgrade UI Halaman Login User (`/masuk`) & Admin (`/admin/login`)

**Tanggal:** 2026-12-23
**Status:** Selesai (kode + gate lokal)
**Cakupan:** desain ulang split-screen login User & Admin mengikuti referensi desktop, panel media video background dengan fallback poster, adaptasi mobile, a11y/reduced-motion/hemat data, serta penyesuaian alur autentikasi aktual repo (Google untuk user; email/password + Google untuk admin).

## 1. Ringkasan

- **Shell bersama** `src/components/auth/auth-shell.tsx`: split-screen 2 kolom di desktop (kiri putih untuk form, kanan penuh untuk panel media), single-column di mobile dengan form lebih dulu lalu band media ringkas. Header berisi logo LKTech (tautan ke `/`) + chip bahasa `ID` statis (situs hanya berbahasa Indonesia), footer `© 2026 LKTech Digital Solutions` + tautan `Butuh bantuan?` ke `/kontak`.
- **Panel media** `src/components/auth/auth-media-panel.tsx`:
  - Latar gambar poster `public/login/login-background-poster.webp` (turunan teroptimasi ±51 KB dari `background-login-page.png`, sumber asli tetap di `public/login/login-background.png`).
  - Video `public/login/login-background.mp4` (`autoPlay loop muted playsInline poster=...`) **hanya** dimuat di desktop (`min-width: 1024px`), motion normal (`prefers-reduced-motion: no-preference`), dan bukan koneksi hemat data (`navigator.connection.saveData` / `2g`), ditunda ±350 ms setelah mount agar form/poster tampil lebih dulu. Di mobile, reduced-motion, hemat data, atau saat video gagal (`onError`), panel tetap menampilkan poster.
  - Tombol **Jeda/Mainkan video latar belakang** berlabel ARIA saat video aktif (WCAG 2.2.2); video dekoratif `aria-hidden` dan tidak masuk urutan tab.
  - Overlay biru gelap menjaga kontras teks; konten panel menyesuaikan varian (`user` vs `admin`).
- **Konten jujur (tanpa klaim menyesatkan):** badge/statistik fiktif referensi (`ISO 27001 Certified`, `99.99% SLA Uptime`, `250+ Klien Korporat`, `24/7 Dukungan Teknis`, `v4.2 Enterprise`) **tidak** dipakai karena tidak terverifikasi di repo. Diganti dengan fakta produk: `Akses Terlindungi`/`Akses Tim Internal`, `Portal Klien`/`Konsol Admin`, serta statistik nyata:
  - User: `HTTPS` (koneksi terenkripsi), `Lokal` (tools diproses 100% di browser), `Google` (autentikasi akun).
  - Admin: `RBAC` (akses berbasis peran), `Audit` (riwayat perubahan), `CSP` (nonce per request).
- **Adaptasi alur auth aktual:**
  - **User (`/masuk`)** tetap **Google-only** (tidak ada field email/password atau SSO fiktif). Eyebrow `AKSES KLIEN & TIM`, heading `Selamat Datang Kembali`, subcopy referensi, info bahwa login pelanggan memakai akun Google, checkbox `Pertahankan sesi masuk`, tautan `Lupa kata sandi?` ke pemulihan akun Google, tombol utama biru `Lanjutkan dengan Google`, tombol sekunder `Masuk sebagai Admin` -> `/admin/login`.
  - **Admin (`/admin/login`)** memakai form lengkap: eyebrow `KONSOL ADMIN`, heading `Selamat Datang Kembali`, field `Email Kerja` + `Kata Sandi` (toggle tampilkan/sembunyikan kata sandi), tautan `Lupa kata sandi?` yang memanggil `sendPasswordResetEmail` Firebase dengan pesan generik anti-enumerasi, checkbox `Pertahankan sesi masuk`, tombol utama biru `Masuk Sekarang`, pemisah `atau`, dan tombol sekunder `Masuk dengan Google` (gate RBAC/`ADMIN_EMAILS` tetap lewat `startAdminSession()`).
  - **Persistensi sesi nyata:** `setAuthPersistence(remember)` di `src/lib/auth.ts` memakai `browserLocalPersistence` (checkbox dicentang, default) atau `browserSessionPersistence` (tidak dicentang) sebelum sign-in Google/email-password. Default tidak berubah dari perilaku Firebase sebelumnya sehingga E2E emulator tetap kompatibel.
  - Logika Google popup, `redirectTo` internal (`safeRedirectPath` / validasi `/admin`), gate admin `startAdminSession()`, dan simpan profil best-effort tidak diubah.
  - Komponen lama `login-steps-carousel.tsx` dihapus karena tidak lagi dipakai.
- **Aksesibilitas:** `<main id="konten" aria-labelledby=...>` untuk skip link, heading tunggal `h1` per halaman, error `role="alert" aria-live="assertive"`, status reset `role="status" aria-live="polite"`, label eksplisit via `htmlFor`, focus ring konsisten, target sentuh tombol ≥ 40–48 px, reflow 320 px tanpa overflow horizontal, dan video menghormati reduced motion.

## 2. Aset

| Aset | Lokasi | Catatan |
| --- | --- | --- |
| Video background | `public/login/login-background.mp4` | Dipindah dari root; 8,5 MB; dimuat hanya desktop non-hemat-data secara tertunda |
| Gambar asli | `public/login/login-background.png` | Dipindah dari root (fallback/sumber) |
| Poster teroptimasi | `public/login/login-background-poster.webp` | 896×1200, ±51 KB, dibuat via `sharp` |
| Referensi desain | `docs/assets/login-page-referensi-design.png` | Dipindah dari root ke dokumentasi (tidak disajikan publik) |

## 3. File yang diubah/ditambah

- Baru: `src/components/auth/auth-shell.tsx`, `src/components/auth/auth-media-panel.tsx`, `e2e/login.spec.ts`, dokumen ini.
- Diubah: `src/app/masuk/page.tsx`, `src/app/admin/login/page.tsx`, `src/components/auth/user-login-form.tsx`, `src/components/admin/login-form.tsx`, `src/lib/auth.ts`, `e2e/auth/tools-dashboard.spec.ts` (heading baru `Selamat Datang Kembali`), `e2e/security-headers.spec.ts` (tambah `/admin/login` di sweep CSP).
- Dihapus: `src/components/auth/login-steps-carousel.tsx`.

## 4. Gate & verifikasi

- `npm run lint` lulus (termasuk file login/E2E yang diubah).
- `npx tsc --noEmit` lulus.
- `npm run test:unit` lulus **1237/1237**.
- `npm run build` lulus (220 halaman, semua rute app dinamis).
- E2E publik Chrome (`E2E_CHANNEL=chrome`): **42/42** lulus — termasuk `e2e/login.spec.ts` **5/5** (desktop `/masuk` + `/admin/login`, mobile 390px, reduced-motion, reflow 320px) dan sweep CSP **7 rute** (tambah `/admin/login`) nol violation.
- E2E auth emulator Chrome: **29/29** lulus (heading login baru `Selamat Datang Kembali` di `/tools/ruang`, CSP emulator ber-nonce, seluruh alur auth/RBAC/tools). Dijalankan memakai build emulator yang sudah dibangun terpisah + `E2E_AUTH_BASE_URL` karena `webServer` auth (yang membangun ulang di dalam) melewati timeout 600 dtk pada mesin ini.

## 5. Catatan operasional

- Video 8,5 MB hanya diunduh pada desktop dengan preferensi motion normal dan bukan hemat data; pengguna mobile/reduced-data mendapat poster ±51 KB. Bila ingin lebih hemat di desktop, video dapat dikompres ulang (mis. H.264 720p, target < 2 MB) tanpa mengubah kode karena path tetap.
- `media-src 'self'` dan `img-src 'self'` di CSP sudah mengizinkan video/poster lokal; tidak ada origin baru.
- Sumber asli PNG disimpan untuk regenerasi poster; tidak dirujuk langsung oleh halaman.
