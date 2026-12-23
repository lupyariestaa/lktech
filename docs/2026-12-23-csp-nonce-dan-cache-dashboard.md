# CSP Nonce per Request + Cache Dashboard Upstash Redis

**Tanggal:** 2026-12-23  
**Status:** Selesai (kode + gate lokal)  
**Cakupan:** migrasi `script-src` CSP dari `'unsafe-inline'` ke nonce per request, cache server Upstash Redis untuk agregat dashboard/analitik lintas instance, dan pemantauan advisory dev-only `glob`/`minimatch` via `firebase-tools`.

## 1. CSP nonce per request

### Perubahan

- **`src/lib/csp.ts`** (baru) — builder CSP murni:
  - `generateCspNonce()`: 16 byte acak (Web Crypto) → base64 128-bit, unik per request.
  - `buildProductionCsp(nonce, emulator)`: `script-src 'self' 'nonce-<nonce>' 'strict-dynamic' 'wasm-unsafe-eval'` + origin GA/Google/Vercel/Sentry, **tanpa** `'unsafe-inline'` dan tanpa `'unsafe-eval'`; `style-src 'self' 'unsafe-inline'` dipertahankan; `worker-src 'self' blob:`; `frame-src` termasuk Google Maps; `report-uri /api/csp-report`; origin emulator loopback hanya bila `NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR=1`.
  - `buildCsp(nonce, production)`: produksi memakai builder nonce, dev memakai `MINIMAL_CSP`.
- **`src/lib/csp-nonce.ts`** (baru) — `getCspNonce()` membaca header request `x-nonce` via `headers()` (server-only).
- **`src/proxy.ts`** — setiap request halaman membuat konteks CSP (`x-nonce` + `Content-Security-Policy` di header request agar Next menempelkan nonce ke script framework, dan header CSP di response). Jalur redirect admin dan rewrite maintenance juga membawa CSP response; redirect gate admin memakai policy yang sama. Matcher dibatasi ke rute dokumen HTML: `api`, `_next/*`, dan semua aset berekstensi (`.svg`/`.js`/`.png`/`.wasm`/dll.) dikecualikan agar aset tidak memicu `fetch` internal `maintenance-status` per berkas dan API tidak menanggung overhead Proxy; header keamanan lain tetap dari `next.config.ts`.
- **`next.config.ts`** — header CSP statis dihapus dari `headers()` (kini dibangun per request di Proxy); header keamanan lain/HSTS tetap.
- **Nonce untuk script inline aplikasi:**
  - `src/app/layout.tsx` membaca nonce dan meneruskan ke `StructuredData` & `GoogleAnalytics`.
  - `src/components/structured-data.tsx` menerima prop `nonce` dan memasangnya pada `<script type="application/ld+json">`.
  - `src/components/google-analytics.tsx` menerima prop `nonce` dan meneruskannya ke `<Script>` eksternal + inline init.
  - `src/components/json-ld-script.tsx` menjadi async server component yang membaca nonce sendiri (pemakai `JsonLdScript` tidak perlu diubah satu per satu).
  - JSON-LD langsung di `src/app/blog/[slug]`, `blog/tag/[tag]`, `blog/kategori/[category]`, `promo`, dan `portofolio/[slug]` membaca `getCspNonce()` dan memasang `nonce={nonce}`.

### Tradeoff & keputusan

- **Semua halaman dinamis:** nonce unik per request menuntut dynamic rendering (`headers()` di root layout). Data Firestore publik tetap memakai `unstable_cache` + `revalidateTag`, jadi cache data tidak hilang; yang berubah adalah HTML dirender per request, bukan di-prerender/ISR. Perlu dipantau performa TTFB/LCP dan pemakaian fungsi setelah deploy.
- **`'strict-dynamic'`:** memungkinkan script yang dimuat oleh script tepercaya (chunk Next, Vercel Analytics/SpeedInsights yang diinjeksi via `document.createElement`), tanpa membuka `'unsafe-inline'`.
- **`style-src 'unsafe-inline'`:** dipertahankan karena atribut `style="..."` React/framer-motion tidak mendukung nonce/hash (kompromi risiko style injection yang disetujui).
- **Dev:** CSP dev tetap minimal (Fast Refresh butuh eval); nonce tetap dibuat dan diteruskan, tidak membatasi script.
- **Regresi:** `scripts/csp-report.test.ts` (builder nonce, wiring Proxy/layout/JSON-LD/GA, tanpa `'unsafe-inline'` script), `e2e/security-headers.spec.ts` (nonce unik + nonce JSON-LD + nol violation), dan `e2e/auth/tools-dashboard.spec.ts` (CSP emulator ber-nonce).

## 2. Cache server Upstash Redis untuk dashboard/analitik

### Arsitektur

- **`src/lib/server-cache.ts`** (baru):
  - **Upstash Redis REST** via `fetch` ke `/pipeline` — tanpa dependensi baru. Validasi URL: HTTPS, host `upstash.io`/`*.upstash.io`, tanpa userinfo (sejalan dengan `checkTrustedUrl(..., "upstash")`), sehingga token tidak pernah terkirim ke host asing.
  - **Timeout 1,5 detik** per panggilan + **circuit breaker 30 detik** setelah kegagalan agar dashboard tidak menunggu timeout berulang.
  - **Fallback memori lokal** bila env kosong/tidak valid/Upstash gagal; API tidak pernah melempar error.
  - **Dedupe `inflight`** per kunci dan **generation guard** agar hasil compute lama tidak menulis ulang cache setelah invalidasi/clear.
  - **Namespace `lktech:cache:v1:*`** + Redis SET index `lktech:cache:v1:__index__`; clear menghapus hanya kunci ber-prefix kita (tidak memakai `FLUSHDB`, aman berbagi database dengan rate-limit).
  - Nilai yang disimpan hanya **agregat dashboard tanpa PII mentah**; kunci tidak memuat PII.
- **Integrasi 5 cache dashboard:**
  - `getSalesAnalytics` (`sales-analytics:days:mode`, 6 kunci, TTL 120 dtk).
  - `getOrdersSummary` (`orders:summary`, TTL 60 dtk).
  - `getOrdersAttentionSummary` (`orders:attention`, TTL 60 dtk).
  - `getCouponStats` (`coupons:stats`, TTL 60 dtk).
  - `getAdminUsersSummary` (`admin-users:summary`, TTL 60 dtk).
- **Invalidasi eksplisit async (di-`await`):**
  - `orders.ts`: `invalidateOrderDerivedCaches()` menggabungkan `orders:summary`, `orders:attention`, dan seluruh kunci analitik dalam satu pipeline — dipanggil di create/update status/markPaid/resolveLatePayment/delete/markExpired; `invalidateOrdersAttentionCache()` di path terkait.
  - `coupons.ts`: `redeemCoupon` & `restoreCouponUsage` (dan delete order yang mengembalikan kuota) meng-`await` `invalidateCouponStatsCache()`.
  - `backup-restore.ts` & `api/admin/backup/route.ts`: `await invalidateSalesAnalyticsCache()`.
  - `admin-users.ts`: `invalidateAdminUsersSummaryCache()` tersedia; clear namespace mencakup kunci ini.
- **Endpoint & UI admin:**
  - `GET /api/admin/settings/cache` → status mode (`upstash`/`memory`, `configured`, `memoryEntries`) tanpa rahasia/URL.
  - `POST /api/admin/settings/cache` → `clearDashboardCaches()` + `revalidateTag` semua tag publik + audit `settings.cache_clear`, mengembalikan `{ ok, cache: { mode, configured, memoryEntries, clearedKeys, upstreamOk } }`.
  - `src/lib/admin-settings-api.ts` + `src/components/admin/settings/settings-lanjutan.tsx`: menampilkan mode cache dashboard dan peringatan bila Upstash gagal saat clear.

### Operasional & privasi

- Memakai env yang sama dengan rate-limit terdistribusi: `UPSTASH_REDIS_REST_URL` dan `UPSTASH_REDIS_REST_TOKEN` (opsional; kosong → memori lokal per instance). `.env.example` diperbarui.
- Data yang di-cache hanya angka agregat (ringkasan pesanan, hitungan perhatian, statistik kupon, analitik penjualan termasuk nama produk terlaris, ringkasan jumlah user). Tidak ada email/nama/WhatsApp pembeli, isi tool, atau token.
- Pilih region Upstash dekat deployment untuk menekan latensi GET; TTL pendek (60–120 dtk) adalah jaring pengaman bila invalidasi terlewat.
- Regresi: `scripts/server-cache.test.ts` (validasi host, TTL/bypass/invalidasi/dedupe memori, pipeline GET/SET/PX/SADD, invalidasi + clear namespace tanpa menyentuh kunci asing, fallback + circuit breaker saat jaringan gagal, loader error tidak di-cache).

## 3. Advisory dev-only `glob`/`minimatch`

- `npm view firebase-tools dist-tags` tetap `latest: 16.0.1`; advisory moderate dev-only via rantai `firebase-tools` belum memiliki perbaikan upstream. Tidak dijalankan `npm audit fix --force` (hanya downgrade breaking ke `13.11.2`); `npm audit --omit=dev` tetap 0 kerentanan produksi. Lanjutkan pemantauan rilis `firebase-tools` berikutnya.

## 4. Verifikasi

| Pemeriksaan | Hasil |
|---|---|
| `npx tsc --noEmit` | lulus |
| `npm run test:csp` | **7/7 lulus** |
| `npm run test:server-cache` | **6/6 lulus** |
| `npm run test:cache-wiring` | **4/4 lulus** |
| `npm run test:admin-p1` / `test:admin-dynamic` | **9/9** · **2/2 lulus** |
| `npm run test:unit` | **1237/1237 lulus** |
| `npm run lint` | lulus (0 error) |
| `npm run build` | lulus (220 halaman; semua rute app dinamis `ƒ`, robots/sitemap/rss/aset tetap statis `○`; 2 warning circular chunk webpack, non-fatal) |
| E2E CSP nonce (`e2e/security-headers.spec.ts`, `E2E_CHANNEL=chrome`) | **3/3 lulus** (termasuk nonce unik per request, JSON-LD ber-nonce, nol `securitypolicyviolation` di 6 rute) |
| E2E publik penuh (`npx playwright test`, `E2E_CHANNEL=chrome`) | **37/37 lulus** (3.0m) — termasuk nav hover, `/kontak` peta, `/masuk`, `/tools`, a11y publik, security headers |
| E2E auth emulator (`npm run test:e2e:auth`, Chrome, Java 25) | **29/29 lulus** (11.1m) — termasuk CSP emulator ber-nonce tanpa violation di `/masuk` & `/tools/ruang`, alur tools, RBAC admin, restore snapshot |

Catatan temuan: percobaan pertama E2E publik sempat gagal 2 test timeout (hover navbar tidak terhidrasi & `/masuk` melewati batas 30 dtk). Penyebabnya Proxy ikut berjalan pada semua aset statis publik (`/tech/*.svg`, `/logo/*.svg`) sehingga tiap aset memicu `fetch` internal `/api/maintenance-status` dan memperlambat pemuatan chunk JS. Matcher Proxy dipersempit ke rute dokumen HTML (`api`, `_next/*`, dan path berekstensi dikecualikan) + regression guard di `scripts/csp-report.test.ts`; build ulang lalu E2E publik 37/37 lulus. Header keamanan non-CSP tetap dari `next.config.ts`; aset statis tidak lagi membawa header CSP (tidak diperlukan).

## 5. Sisa / tindak lanjut

- Smoke manual produksi setelah login: buka Settings > Lanjutan & Sistem untuk memastikan mode **Upstash Redis** terbaca dan tombol "Bersihkan cache" berhasil (butuh sesi admin nyata), serta verifikasi nonce CSP di `https://lktech.vercel.app` setelah deploy.
- Pantau TTFB/LCP dan pemakaian fungsi karena semua halaman menjadi dinamis (data publik tetap ber-cache).
- QA manual yang masih terbuka dari Fase 6: Firefox/Safari/iOS/Android nyata, screen reader nyata, zoom 200%, smoke tool terautentikasi.
- Advisory dev-only `firebase-tools` tetap dipantau.
