# Audit Hardening LKTech Tools — Fase 6

**Tanggal:** 2026-12-18 (diperbarui 2026-12-19: upgrade `firebase-tools@16.0.1` + Java 25; 2026-12-20: hardening a11y, keyboard/ARIA, reduced motion, reflow 320/640 CSS px, dan CSP penuh enforced; 2026-12-21: verifikasi runtime CSP di produksi; 2026-12-23: CSP nonce per request + cache dashboard Upstash Redis)
**Cakupan:** hardening LKTech Tools (Color Studio, konverter gambar batch, PDF Composer, PDF Render Studio, Text & Data Formatter), audit dependency/lisensi, review privasi/CSP/asset caching, QA lintas browser/low-memory, hardening aksesibilitas, dan enforce CSP.
**Status:** audit dependency/lisensi, review keamanan, CSP penuh enforced + nonce per request, cache dashboard Upstash Redis (fallback memori), dan hardening a11y selesai; E2E desktop Chrome/Edge, constrained-heap 512 MB, unit, serta regresi a11y/reflow 320/640 CSS px lulus; `firebase-tools@16.0.1` aktif dengan Java 25. QA Firefox, Safari/iOS, Android nyata, screen reader nyata, dan zoom 200% manual masih terbuka (lihat §7).

## 1. Audit dependency & kerentanan

### 1.1 Kondisi awal

- `npm audit --omit=dev` melaporkan **19 kerentanan produksi** (3 critical, 7 high, 9 moderate); audit penuh **36**.
- Temuan langsung antara lain `next@16.3.6` (critical), `zod@4.6.5` (high), dan `firebase@12.19.0` (high melalui `@grpc/grpc-js@1.9.16` nested).
- `next` dan `zod` dinaikkan ke patch/minor aman; `firebase` tetap `^12.19.0` karena `firebase@13.5.1` mensyaratkan Node `>=24.12.0`, sedangkan repo memakai `engines.node >=22` dan environment lokal Node `v22.23.2`.

### 1.2 Perubahan dependency

| Paket | Sebelum | Sesudah | Alasan |
|---|---|---|---|
| `next` | `^16.3.6` | `^16.5.3` | patch keamanan |
| `eslint-config-next` | `^16.3.6` | `^16.5.3` | selaras `next` |
| `zod` | `^4.6.5` | `^4.6.7` | patch keamanan |
| `@sentry/nextjs` | `^11.4.0` | `^11.28.0` | menutup advisory chain `glob`/`minimatch` |
| `firebase-admin` | `^14.5.0` | `^14.7.0` | `@google-cloud/storage@8.4.0` memakai `gaxios@^7.1.4` yang aman |
| `firebase-tools` (dev) | `^15.34.1` | `^16.0.1` | menutup advisory `tar` high; mewajibkan Java 25 |
| override `@grpc/grpc-js` | — | `^1.14.7` | mengganti `1.9.16` nested milik Firebase 12 |
| override `jose` | `^5.10.0` | `^5.10.0` | tetap dipertahankan |

Catatan kompatibilitas:

- `firebase-tools@16.0.1` mewajibkan Java 25 (Java 21 ditolak). JDK 25.0.5.1 (Microsoft Build of OpenJDK) dipasang user-local dan disetel sebagai `JAVA_HOME` user; `scripts/run-firebase-emulators.mjs` memprioritaskan `$JAVA_HOME/bin` saat `npm run test:e2e:auth` agar `java` di PATH sistem (JDK 21) tidak menang. Emulator Auth+Firestore dan seluruh E2E auth lulus dengan kombinasi ini.
- `package-lock.json` diregenerasi dan `npm ls --depth=0` bersih (tidak ada paket invalid/missing). Beberapa advisory transitif non-breaking juga terselesaikan lewat `npm audit fix` (antara lain `cross-spawn`, `fast-xml-parser`, `re2js`, `source-map-js`, `semver`, `websocket-driver`, `ws`).

### 1.3 Hasil audit akhir

- **Produksi (`npm audit --omit=dev`): 0 kerentanan** (0 critical/high/moderate/low).
- **Penuh (`npm audit`): 0 high/critical; 7 kerentanan moderate dev-only** melalui `firebase-tools@16.0.1` (tidak ikut ke bundle browser/runtime produksi):
  `archiver`, `archiver-utils`, `exegesis`, `glob`, `minimatch`, `zip-stream`, `firebase-tools`.
  Sisa utama adalah `glob@10.5.0` dan `minimatch@9.0.9` (dipakai `archiver-utils`/`exegesis` di rantai dev `firebase-tools`; advisories glob/minimatch CWE-400/CWE-20/CWE-116); `npm audit fix --force` hanya menawarkan downgrade ke `firebase-tools@13.11.2` (tidak aman untuk fitur saat ini), jadi tidak diterapkan. Mitigasi: tooling emulator hanya dijalankan di mesin developer/CI tepercaya.
- Sejak update 2026-12-19, tidak ada lagi advisory `tar` high; `firebase-tools@16.0.1` sudah dipakai untuk emulator E2E dan seed.

### 1.4 Lisensi

- Dependency produksi langsung: **16 MIT, 6 Apache-2.0, 1 ISC** (`lucide-react`), semuanya permisif.
- Lockfile mencatat 1.225 entri (389 jalur produksi termasuk binary opsional semua platform; 836 dev-only). Temuan non-permisif yang perlu dicatat:
  - `@img/sharp-libvips-*` opsional (native libvips untuk `sharp`, dipakai server-side): **LGPL-3.0-or-later**. `sharp` sendiri Apache-2.0; redistribution binary server perlu review kewajiban LGPL.
  - `sentry@0.50.0` (CLI build-time melalui `@sentry/bundler-plugins`): **FSL-1.1-Apache-2.0** (source-available yang berubah ke Apache-2.0 setelah masa berlaku; bukan runtime klien).
  - `limiter@1.1.5` tidak punya field `license` di metadata lock, tetapi `LICENSE.txt` berisi MIT.
  - Tidak ada GPL/AGPL di dependency produksi. Lisensi permisif lain yang muncul: BlueOak-1.0.0, BSD-3-Clause, 0BSD, ISC, CC-BY-4.0, `(MIT AND Zlib)`.

## 2. Review privasi, observability, dan CSP

- **Tanpa request upload dari tool:** pencarian di `src/components/tools` dan `src/lib/tools` tidak menemukan `fetch(`, `XMLHttpRequest`, `sendBeacon`, `FormData`, `WebSocket`, atau `EventSource`. Mode daftar URL hanya memvalidasi sintaks lokal (tanpa fetch).
- **Tanpa log mentah di komponen tool:** tidak ada `console.*` di `src/components/tools`; error ditangani lokal per item dan tidak memuat isi file/teks pengguna.
- **Analytics aman:** event Tools di `src/lib/analytics.ts` hanya memakai slug tool, konteks/lokasi, bucket durasi, kode error, atau boolean bantuan — tanpa nama file, isi input/output, URL, atau hasil proses.
- **Preferensi lokal:** `src/lib/tools-storage.ts` hanya menyimpan slug favorit/terakhir dan statistik pemakaian (`slug`, jumlah, waktu); tidak ada berkas, teks, hasil, atau nama file. Semua akses `localStorage` dibungkus `try/catch` dan fallback in-memory.
- **Sentry konservatif:** `baseSentryOptions` tidak mengaktifkan `sendDefaultPii`, tidak memakai Session Replay, dan DSN opsional. Komponen tool tidak memanggil Sentry.
- **CSP penuh di-enforce dengan nonce per request:** `src/proxy.ts` membuat nonce 128-bit unik untuk setiap request halaman (matcher mengecualikan `/api`, `/_next/*`, dan aset berekstensi agar tidak ada overhead/fetch maintenance per aset), menyisipkan `x-nonce` + `Content-Security-Policy` ke header request (dibaca Next untuk auto-nonce script framework) dan header response, termasuk jalur redirect admin dan rewrite maintenance. Policy dibangun `src/lib/csp.ts`: `default-src 'self'`, `frame-ancestors 'none'`, `base-uri 'self'`, `object-src 'none'`, `form-action 'self'`, `manifest-src 'self'`, `worker-src 'self' blob:`, `script-src 'self' 'nonce-…' 'strict-dynamic' 'wasm-unsafe-eval'` + origin GA/Google/Vercel/Sentry tanpa `'unsafe-inline'`/`'unsafe-eval'`, `style-src 'self' 'unsafe-inline'`, `img-src`/`media-src`/`font-src` sesuai aset, `connect-src` untuk Firebase/GA/Vercel/Sentry/Cloudinary, `frame-src` termasuk `https://www.google.com` untuk embed peta `/kontak`, dan `report-uri /api/csp-report`. Header `Content-Security-Policy-Report-Only` dihapus. Origin loopback Firebase Emulator (`http://127.0.0.1:9099`, `http://127.0.0.1:8080`, `ws://127.0.0.1:8080`) hanya disisipkan bila build memakai `NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR=1` (E2E auth); build produksi normal tidak membawa origin loopback.
- **Nonce & dynamic rendering:** root layout membaca nonce (`getCspNonce()` → `headers()`), sehingga semua halaman dirender dinamis per request agar nonce selalu cocok; data Firestore publik tetap di-cache `unstable_cache` (bukan ikut dinamis). Script inline aplikasi membawa nonce: `StructuredData`, `JsonLdScript` (async server component yang membaca nonce sendiri), GA `<Script>` (eksternal + init), dan JSON-LD langsung di halaman blog/promo/portofolio. `'strict-dynamic'` meloloskan script turunan tepercaya (chunk Next, Vercel Analytics/SpeedInsights yang diinjeksi klien). `style-src 'unsafe-inline'` dipertahankan karena atribut `style` React/framer-motion tidak menerima nonce/hash — kompromi terdokumentasi.
- **Zod tanpa eval probe:** `src/lib/lead-schema.ts` memanggil `z.config({ jitless: true })` sebelum schema dibuat, sehingga chunk Kontak yang di-prefetch tidak memicu probe `new Function("")` dan `securitypolicyviolation` saat CSP tanpa `'unsafe-eval'`.
- **Regresi CSP:** `scripts/csp-report.test.ts` menguji builder nonce (unik, `'strict-dynamic'`, tanpa `'unsafe-inline'` script, `style-src` tetap inline, origin emulator kondisional) dan wiring Proxy/layout/script inline (`test:csp` 7/7); `e2e/security-headers.spec.ts` memeriksa header build normal, nonce unik per request + nonce di JSON-LD, dan nol `securitypolicyviolation` di 6 rute publik; `e2e/auth/tools-dashboard.spec.ts` memeriksa CSP emulator ber-nonce dan nol violation di `/masuk` serta `/tools/ruang`. E2E publik penuh **37/37 lulus** setelah matcher Proxy dipersempit ke rute dokumen HTML (aset statis & API dikecualikan agar tidak memicu `fetch` maintenance-status per aset), dan E2E auth emulator **29/29 lulus** (Chrome, Java 25).
- **Cache dashboard lintas instance:** `src/lib/server-cache.ts` menyimpan agregat dashboard (`sales-analytics`, `orders:summary`, `orders:attention`, `coupons:stats`, `admin-users:summary`, TTL 60–120 dtk) ke **Upstash Redis REST** via `fetch` `/pipeline` (tanpa dependensi baru) bila `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` valid (HTTPS, host `*.upstash.io`, tanpa userinfo). Timeout 1,5 dtk, circuit breaker 30 dtk, dedupe `inflight`, dan fallback otomatis ke memori lokal; nilai hanya agregat tanpa PII dan kunci tanpa PII. Invalidasi eksplisit async (order/coupon/backup) di-`await`; `POST /api/admin/settings/cache` menghapus namespace `lktech:cache:v1:*` lewat index set (tanpa `FLUSHDB`), `GET` mengembalikan mode cache, dan UI Settings > Lanjutan menampilkan mode + peringatan bila Upstash gagal. Detail di [`2026-12-23-csp-nonce-dan-cache-dashboard.md`](2026-12-23-csp-nonce-dan-cache-dashboard.md).
- **Verifikasi runtime produksi (2026-12-21):** `https://lktech.vercel.app` mengirim `Content-Security-Policy` enforced tanpa `Content-Security-Policy-Report-Only` di 11 rute publik/auth (`/`, `/produk`, `/kontak`, `/tools`, `/tools/panduan`, panduan `image-to-webp`/`pdf-to-image`/`text-formatter`, `/blog`, `/masuk`, redirect workspace ke `/masuk?next=...`); 0 `securitypolicyviolation`, 0 request gagal, dan 0 respons 4xx/5xx aplikasi. Iframe Google Maps `/kontak` termuat (tile Google 200), popup login Google terbuka ke `accounts.google.com`, kompilasi WASM dan blob worker lolos di origin produksi, module worker `pdf.js`/AVIF dapat dibuat, serta `GET /api/csp-report` membalas 200. Eksekusi tool terautentikasi (encode WASM/AVIF dan unduh ZIP setelah login) tetap perlu smoke manual pemilik karena butuh akun Google nyata.
- **Asset caching:** worker/aset pdf.js (`public/pdfjs`, worker ±1,2 MB) dan codec AVIF (`public/avif-codec`, WASM ±3,4 MB) di-self-host melalui `predev`/`prebuild`, tanpa CDN. Tidak ditambahkan header cache immutable berumur panjang karena nama aset tidak ber-hash (risiko worker/WASM lama vs bundle baru setelah deploy); `/sw.js` tetap `no-store`. Chunk terbesar aplikasi yang ada di `.next/static/chunks` ±423 KB; worker/codec tetap aset terpisah, bukan bagian bundle awal route.

## 3. Sinkronisasi dokumentasi & batas publik

- Panduan publik (`src/lib/tools-guides-pure.ts`) dan registry (`src/lib/tools-registry-pure.ts`) sudah mencakup seluruh mode Formatter Teks P0–P2 (JSON, teks, CSV, daftar URL, Base64 encode/decode) serta batas yang sama dengan implementasi: 30 gambar WebP / 20 gambar PDF, PDF 25 MB & 30 halaman, teks 2 juta karakter, Base64 1.500.000 byte.
- Build produksi menghasilkan 6 halaman `/tools/[slug]` dan 6 halaman `/tools/panduan/[slug]`; tidak ada tool baru pada Fase 6 sehingga sitemap/static params tidak berubah.
- Roadmap Fase 6 (§8 dokumen planning) dan log `TASK-SELANJUTNYA.md` diperbarui dengan hasil audit dan sisa QA yang jujur.

## 4. Hardening aksesibilitas, keyboard, dan reflow

Audit a11y dilakukan pada seluruh halaman publik `/tools`, `/tools/panduan`, 6 panduan publik, dan seluruh workspace (`/tools/ruang` + 6 tool) pada lebar 320/640/1280 CSS px. Temuan yang diperbaiki:

- **Skip link & landmark:** `ToolsShell` tidak lagi membuat skip link duplikat (`#tools-main`); `main` workspace memakai `id="konten"` dan halaman publik `/tools` + panduan memakai `<main id="konten" tabIndex={-1}>`, sehingga skip link global menuju target fokus yang benar.
- **Tab demo (`ToolsDemo`):** roving `tabIndex`, navigasi `ArrowLeft`/`ArrowRight`/`Home`/`End`, kedua panel dirender dengan `hidden` + `aria-controls`/`aria-labelledby` yang valid.
- **PDF Render Studio:** kontrol rentang tidak lagi membungkus `<button>` di dalam `<label>`; markup dipecah menjadi `div` + `<label htmlFor>`/`<input id>` via `useId`, tombol `Pakai` tetap terpisah.
- **Fokus & kontras:** focus ring kontrol tools dan shared `Button` memakai `ring-primary` solid (bukan opasitas rendah); placeholder, badge hitungan, dan teks sekunder yang rendah dikontraskan ke `slate-500/600`; textarea output Formatter Teks dan label HEX Color Studio mendapat focus ring.
- **Status & drawer:** backdrop drawer mobile ditandai `aria-hidden="true"`; fallback loading `UserGuard` memakai `role="status"` + `aria-live="polite"`.
- **Reduced motion:** selain durasi 0,001 ms, delay animasi/transisi kini dinolkan dan `scroll-behavior: auto` ditegakkan saat `prefers-reduced-motion: reduce`.

Regresi otomatis:

- `e2e/helpers/a11y.ts`: helper bersama pemeriksa overflow horizontal, id duplikat, kontrol tanpa nama, `<img>` tanpa alt, lompatan level heading, landmark `main#konten`, dan tepat satu skip link `#konten` yang targetnya ada.
- `e2e/tools-accessibility.spec.ts` (4 test): fokus/navigasi skip link; roving tabindex + keyboard + relasi panel ARIA; reduced motion; reflow 320 px untuk 8 rute publik dan 640 px untuk 4 rute.
- `e2e/auth/tools-dashboard.spec.ts` (+2 test): reflow/a11y 320 px untuk `/tools/ruang` + 6 workspace, dan asosiasi label `Rentang` tanpa tombol bersarang.
- `scripts/tools-pages.test.ts` (17 test): assertion statis untuk target `#konten`, hapus skip link duplikat, wiring tab keyboard/ARIA, `htmlFor` rentang PDF, backdrop drawer, dan focus ring solid.
- `playwright.config.ts` kini juga menerima `E2E_CHANNEL` opsional agar suite publik bisa dijalankan dengan browser sistem (Chrome/Edge).

Catatan cakupan: reflow 320/640 CSS px adalah baseline otomatis WCAG 1.4.10 (setara area tampilan zoom 200% pada jendela 1280 px). Ini bukan pengganti uji zoom 200% browser nyata maupun smoke screen reader, yang tetap tercatat di §7.

## 5. Gate verifikasi

| Pemeriksaan | Hasil |
|---|---|
| `npx tsc --noEmit --incremental false` | lulus |
| `npm run lint` (ESLint penuh) | lulus |
| `npm run test:unit` | **1229/1229 lulus** |
| `npm run test:csp` | **6/6 lulus** |
| `npm run test:tools-pages` | **17/17 lulus** |
| `npm run build` (Next 16.5.3, webpack) | lulus; warning circular chunk webpack dan log Next yang sudah diketahui |
| `npm audit --omit=dev` | **0 kerentanan** |
| `npm audit` (penuh) | 0 high/critical; **7 moderate dev-only** (`firebase-tools@16.0.1` chain) |
| Emulator Auth+Firestore + seed (`firebase-tools@16.0.1`, OpenJDK 25.0.5.1) | lulus |
| E2E publik via `npm run test:e2e` (`E2E_CHANNEL=chrome`, build normal) | **36/36 lulus** (termasuk 2 test CSP enforced + 4 test a11y publik) |
| E2E a11y publik (`e2e/tools-accessibility.spec.ts`, Chrome) | **4/4 lulus** |
| E2E a11y publik (`e2e/tools-accessibility.spec.ts`, Edge `msedge`) | **4/4 lulus** |
| E2E via `npm run test:e2e:auth` (Chrome, `E2E_CHANNEL=chrome`, build emulator) | **29/29 lulus** (termasuk 2 test a11y workspace + 1 test CSP emulator) |
| E2E Auth Emulator — Edge 159.0.4402.55 (`msedge`, sebelum 2 test a11y workspace + CSP) | **26/26 lulus** |
| E2E Auth Emulator — Chrome constrained heap 512 MB (sebelum 2 test a11y workspace + CSP) | **26/26 lulus** |

Catatan setup E2E lokal: `firebase-tools@16.0.1` wajib Java 25+; `JAVA_HOME` user diarahkan ke OpenJDK 25.0.5.1 dan `scripts/run-firebase-emulators.mjs` (dipanggil `npm run test:e2e:auth`) memprioritaskan `$JAVA_HOME/bin` agar tidak memakai JDK 21 di PATH sistem. `playwright.auth.config.ts` dan `playwright.config.ts` menerima `E2E_CHANNEL` opsional untuk browser sistem; config sementara `playwright.auth.local.config.ts` dihapus setelah QA. Build E2E tetap harus dibuat dengan env emulator (variabel `NEXT_PUBLIC_FIREBASE_*`, `FIREBASE_ADMIN_*`, `FIRESTORE_EMULATOR_HOST`) agar `NEXT_PUBLIC_*` ter-inline saat build.

Low-memory diuji dengan `--js-flags=--max-old-space-size=512` pada Chrome sistem. Ini smoke test batas heap V8, bukan benchmark perangkat mobile nyata (memori native/WASM dan GPU tidak dibatasi oleh flag tersebut).

## 6. Temuan yang ditutup

1. **Critical/high produksi** pada Next, Zod, Firebase Admin/Sentry chain → 0 temuan produksi.
2. **Vulnerable nested gRPC** (`@grpc/grpc-js@1.9.16`) → override `1.14.7`; E2E Auth+Firestore emulator menjalankan Firebase Admin SDK dan klien Firebase terhadap emulator tanpa regresi.
3. **CSP belum sadar WASM & masih report-only** → `'wasm-unsafe-eval'` ditambahkan ke policy dengan regression test, tanpa `'unsafe-eval'`; policy kemudian dipromosikan menjadi `Content-Security-Policy` enforced setelah audit runtime.
4. **QA lintas browser desktop** → Chrome dan Edge sama-sama lulus seluruh 26 test E2E saat QA awal, termasuk Formatter, PDF Render Studio, PDF Composer, batch gambar, ZIP, auth, dan RBAC; setelah penambahan 2 test a11y workspace, Chrome lulus 28/28 dan suite publik Chrome lulus 35/35.
5. **Uji memori rendah** → seluruh suite E2E lulus pada heap V8 512 MB.
6. **Dev dependency `firebase-tools` tertahan di 15.40.0 (14 advisory, termasuk `tar` high)** → upgrade ke `firebase-tools@16.0.1` + JDK 25 dengan wrapper `JAVA_HOME`; advisory high hilang, tersisa 7 moderate dev-only, dan emulator/E2E tetap lulus.
7. **Skip link workspace duplikat dan target salah (`#tools-main`)** → skip link lokal dihapus, `main` workspace dan halaman publik memakai `id="konten"` + `tabIndex={-1}`; skip link keyboard terverifikasi E2E.
8. **Tab demo, label rentang PDF, fokus/kontras, reduced motion, drawer/loading** → roving tabindex + navigasi keyboard + panel `hidden`/ARIA valid; rentang PDF dipecah tanpa tombol bersarang; focus ring solid dan kontras teks dinaikkan; delay animasi/transisi dinolkan; backdrop drawer `aria-hidden`; loading `UserGuard` diumumkan; seluruhnya dilindungi test statis/E2E, dan reflow 320/640 CSS px bersih.
9. **CSP masih report-only dan memicu pelanggaran tersembunyi** → audit runtime 24 rute menemukan probe `eval` zod (12 rute via prefetch chunk Kontak) dan iframe Google Maps `/kontak`; `z.config({ jitless: true })` + `frame-src https://www.google.com` menutup keduanya, policy penuh dipromosikan menjadi header enforced, origin emulator dibatasi ke build E2E (`NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR=1`), dan E2E publik/auth memverifikasi nol `securitypolicyviolation`.
10. **`'unsafe-inline'` pada `script-src` dan cache dashboard hanya per-instance** → migrasi CSP ke nonce 128-bit per request via Proxy + `'strict-dynamic'` (script inline aplikasi membawa nonce; `style-src` tetap `'unsafe-inline'`), dan cache agregat dashboard dipindah ke Upstash Redis lintas instance dengan TTL pendek, invalidasi async yang di-`await`, circuit breaker, fallback memori, serta status/clear di UI admin.

## 7. Sisa QA / tindak lanjut (belum diklaim selesai)

- **Firefox desktop, Safari macOS/iOS, dan Android Chrome nyata**: belum dijalankan; tidak ada browser sistem Firefox/Safari di mesin lokal dan unduhan browser Playwright tidak tersedia/timeout. Regresi a11y/reflow otomatis sudah lulus di Chrome/Edge, tetapi QA browser lain tetap perlu dijalankan saat environment tersedia (checklist §7.3 planning: canvas/clipboard/download/ZIP, picker gambar, PDF worker, AVIF fallback, cleanup memori, multi-file picker mobile).
- **Screen reader nyata, zoom 200% browser, dan keyboard-only menyeluruh**: baseline otomatis sudah mencakup skip link, roving tabindex tab demo, drawer Escape + pemulihan fokus, label PDF, reflow 320/640 CSS px, dan reduced motion; smoke pembaca layar nyata, zoom 200% manual, dan uji keyboard-only menyeluruh tetap belum diklaim selesai.
- **CSP nonce & tradeoff dynamic rendering**: script kini ber-nonce per request tanpa `'unsafe-inline'`; `style-src 'unsafe-inline'` masih dipertahankan untuk atribut style React/framer-motion. Karena nonce per request, semua halaman dirender dinamis (data publik tetap ber-`unstable_cache`); pantau LCP/TTFB/kuota fungsi setelah deploy, dan refactor inline style tetap kandidat peningkatan lanjutan.
- **Cache Upstash dashboard**: opsional lewat env yang sama dengan rate-limit (tanpa env → fallback memori lokal). Bila Upstash gagal/timeout, cache otomatis cooldown 30 dtk + fallback memori; pantau pemakaian command Upstash dan pilih region dekat deployment agar latensi GET rendah. Smoke UI tombol "Bersihkan cache" di produksi setelah login tetap perlu verifikasi manual pemilik.
- **Advisory dev-only sisa `glob`/`minimatch` di `firebase-tools@16.0.1`**: pantau rilis `firebase-tools` berikutnya yang menaikkan `glob`/`minimatch`; jangan pakai `npm audit fix --force` karena hanya downgrade ke `13.11.2`.
- **Review legal lisensi**: konfirmasi kewajiban LGPL untuk binary libvips jika server artifact didistribusikan, dan FSL untuk CLI Sentry build-time.
