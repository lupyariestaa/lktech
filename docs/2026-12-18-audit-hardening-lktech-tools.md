# Audit Hardening LKTech Tools — Fase 6

**Tanggal:** 2026-12-18 (diperbarui 2026-12-19: upgrade `firebase-tools@16.0.1` + Java 25)
**Cakupan:** hardening LKTech Tools (Color Studio, konverter gambar batch, PDF Composer, PDF Render Studio, Text & Data Formatter), audit dependency/lisensi, review privasi/CSP/asset caching, dan QA lintas browser/low-memory.
**Status:** audit dependency/lisensi dan review keamanan selesai; E2E desktop Chrome, Edge, dan constrained-heap 512 MB lulus; `firebase-tools@16.0.1` aktif dengan Java 25. QA Firefox, Safari/iOS, Android nyata, dan screen reader/zoom 200% masih terbuka (lihat §6).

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
- **CSP tetap report-only:** `next.config.ts` tetap mengirim `Content-Security-Policy-Report-Only` di produksi (bukan enforce penuh; menunggu nonce/hash + verifikasi runtime). `worker-src 'self' blob:` sudah tersedia untuk worker pdf.js; ditambahkan `'wasm-unsafe-eval'` di `script-src` untuk WASM lokal pdf.js/AVIF, tanpa membuka `'unsafe-eval'`. Assertion regresi ditambahkan di `scripts/csp-report.test.ts`.
- **Asset caching:** worker/aset pdf.js (`public/pdfjs`, worker ±1,2 MB) dan codec AVIF (`public/avif-codec`, WASM ±3,4 MB) di-self-host melalui `predev`/`prebuild`, tanpa CDN. Tidak ditambahkan header cache immutable berumur panjang karena nama aset tidak ber-hash (risiko worker/WASM lama vs bundle baru setelah deploy); `/sw.js` tetap `no-store`. Chunk terbesar aplikasi yang ada di `.next/static/chunks` ±423 KB; worker/codec tetap aset terpisah, bukan bagian bundle awal route.

## 3. Sinkronisasi dokumentasi & batas publik

- Panduan publik (`src/lib/tools-guides-pure.ts`) dan registry (`src/lib/tools-registry-pure.ts`) sudah mencakup seluruh mode Formatter Teks P0–P2 (JSON, teks, CSV, daftar URL, Base64 encode/decode) serta batas yang sama dengan implementasi: 30 gambar WebP / 20 gambar PDF, PDF 25 MB & 30 halaman, teks 2 juta karakter, Base64 1.500.000 byte.
- Build produksi menghasilkan 6 halaman `/tools/[slug]` dan 6 halaman `/tools/panduan/[slug]`; tidak ada tool baru pada Fase 6 sehingga sitemap/static params tidak berubah.
- Roadmap Fase 6 (§8 dokumen planning) dan log `TASK-SELANJUTNYA.md` diperbarui dengan hasil audit dan sisa QA yang jujur.

## 4. Gate verifikasi

| Pemeriksaan | Hasil |
|---|---|
| `npx tsc --noEmit --incremental false` | lulus |
| `npm run lint` (ESLint penuh) | lulus |
| `npm run test:unit` | **1228/1228 lulus** |
| `npx tsc --noEmit --incremental false`, ESLint file berubah | lulus |
| Targeted unit tools + `csp-report` + `admin-p1` | **73/73 lulus** |
| `npm run build` (Next 16.5.3, webpack) | lulus; warning circular chunk webpack dan log Next yang sudah diketahui |
| `npm audit --omit=dev` | **0 kerentanan** |
| `npm audit` (penuh) | 0 high/critical; **7 moderate dev-only** (`firebase-tools@16.0.1` chain) |
| Emulator Auth+Firestore + seed (`firebase-tools@16.0.1`, OpenJDK 25.0.5.1) | lulus |
| E2E Auth Emulator — Chrome 159.0.8154.108 (channel `chrome`) | **26/26 lulus** |
| E2E Auth Emulator — Edge 159.0.4402.55 (channel `msedge`) | **26/26 lulus** |
| E2E Auth Emulator — Chrome 159.0.8154.108 constrained heap 512 MB | **26/26 lulus** |
| E2E via `npm run test:e2e:auth` (firebase-tools 16.0.1 + Java 25, `E2E_CHANNEL=chrome`) | **26/26 lulus** |

Catatan setup E2E lokal: `firebase-tools@16.0.1` wajib Java 25+; `JAVA_HOME` user diarahkan ke OpenJDK 25.0.5.1 dan `scripts/run-firebase-emulators.mjs` (dipanggil `npm run test:e2e:auth`) memprioritaskan `$JAVA_HOME/bin` agar tidak memakai JDK 21 di PATH sistem. `playwright.auth.config.ts` menerima `E2E_CHANNEL` opsional untuk browser sistem; config sementara `playwright.auth.local.config.ts` dihapus setelah QA. Build E2E tetap harus dibuat dengan env emulator (variabel `NEXT_PUBLIC_FIREBASE_*`, `FIREBASE_ADMIN_*`, `FIRESTORE_EMULATOR_HOST`) agar `NEXT_PUBLIC_*` ter-inline saat build.

Low-memory diuji dengan `--js-flags=--max-old-space-size=512` pada Chrome sistem. Ini smoke test batas heap V8, bukan benchmark perangkat mobile nyata (memori native/WASM dan GPU tidak dibatasi oleh flag tersebut).

## 5. Temuan yang ditutup

1. **Critical/high produksi** pada Next, Zod, Firebase Admin/Sentry chain → 0 temuan produksi.
2. **Vulnerable nested gRPC** (`@grpc/grpc-js@1.9.16`) → override `1.14.7`; E2E Auth+Firestore emulator menjalankan Firebase Admin SDK dan klien Firebase terhadap emulator tanpa regresi.
3. **CSP belum sadar WASM** → `'wasm-unsafe-eval'` ditambahkan ke policy report-only dengan regression test, tanpa `'unsafe-eval'`.
4. **QA lintas browser desktop** → Chrome dan Edge sama-sama lulus seluruh 26 test E2E, termasuk Formatter, PDF Render Studio, PDF Composer, batch gambar, ZIP, auth, dan RBAC.
5. **Uji memori rendah** → seluruh suite E2E lulus pada heap V8 512 MB.
6. **Dev dependency `firebase-tools` tertahan di 15.40.0 (14 advisory, termasuk `tar` high)** → upgrade ke `firebase-tools@16.0.1` + JDK 25 dengan wrapper `JAVA_HOME`; advisory high hilang, tersisa 7 moderate dev-only, dan emulator/E2E tetap lulus.

## 6. Sisa QA / tindak lanjut (belum diklaim selesai)

- **Firefox desktop, Safari macOS/iOS, dan Android Chrome nyata**: belum dijalankan; tidak ada browser sistem Firefox/Safari di mesin lokal dan unduhan browser Playwright tidak tersedia/timeout. Perlu QA manual atau CI lintas browser saat environment tersedia (checklist §7.3 planning: canvas/clipboard/download/ZIP, picker gambar, PDF worker, AVIF fallback, cleanup memori, multi-file picker mobile).
- **Screen reader nyata, zoom 200%, dan keyboard-only menyeluruh**: drawer/keyboard sudah tercakup E2E; pemeriksaan pembaca layar dan zoom 200% tetap manual.
- **Enforce CSP penuh**: pindahkan `REPORT_ONLY_CSP` menjadi header enforce setelah nonce/hash dan verifikasi origin runtime selesai; sampai itu, policy hanya report-only.
- **Advisory dev-only sisa `glob`/`minimatch` di `firebase-tools@16.0.1`**: pantau rilis `firebase-tools` berikutnya yang menaikkan `glob`/`minimatch`; jangan pakai `npm audit fix --force` karena hanya downgrade ke `13.11.2`.
- **Review legal lisensi**: konfirmasi kewajiban LGPL untuk binary libvips jika server artifact didistribusikan, dan FSL untuk CLI Sentry build-time.
