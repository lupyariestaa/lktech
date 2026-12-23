/**
 * Pembangun header Content-Security-Policy (ADM-05).
 *
 * CSP produksi kini memakai NONCE per request untuk `script-src` (tanpa
 * `'unsafe-inline'`), sehingga inline script Next.js/JSON-LD/GA hanya berjalan
 * bila membawa nonce request tersebut. Konsekuensinya (Next 16 CSP guide):
 * seluruh halaman dirender dinamis karena nonce dibuat di Proxy dan dibaca
 * root layout. `'strict-dynamic'` meloloskan script yang dimuat oleh script
 * terpercaya (chunk Next, analytics Vercel yang diinjeksi klien).
 *
 * `style-src` sengaja tetap `'unsafe-inline'`: React/framer-motion memakai
 * atribut `style="..."` (~260 di beranda) dan attribute style tidak menerima
 * nonce/hash. Ini kompromi terdokumentasi yang disetujui.
 *
 * Modul ini murni (tanpa impor server-only) agar dapat dipakai Proxy dan diuji.
 */

/** Origin loopback Firebase Emulator hanya untuk build E2E auth. */
const EMULATOR_AUTH_ORIGIN = "http://127.0.0.1:9099";
const EMULATOR_FIRESTORE_ORIGIN = "http://127.0.0.1:8080";
const EMULATOR_FIRESTORE_WS_ORIGIN = "ws://127.0.0.1:8080";

/** CSP minimal untuk dev; Fast Refresh React membutuhkan eval. */
export const MINIMAL_CSP = "frame-ancestors 'none'; base-uri 'self'; object-src 'none'";

/** `true` bila build eksplisit memakai emulator auth untuk E2E. */
export function cspEmulatorEnabled(): boolean {
  return process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR === "1";
}

/**
 * Buat nonce acak 128-bit (base64) untuk satu request.
 * Memakai Web Crypto agar kompatibel Node maupun Edge runtime.
 */
export function generateCspNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/**
 * CSP produksi yang di-enforce. `nonce` wajib unik per request.
 * Origin emulator hanya disisipkan bila `emulator` true.
 */
export function buildProductionCsp(
  nonce: string,
  emulator: boolean = cspEmulatorEnabled(),
): string {
  const emulatorConnectSrc = emulator
    ? ` ${EMULATOR_AUTH_ORIGIN} ${EMULATOR_FIRESTORE_ORIGIN} ${EMULATOR_FIRESTORE_WS_ORIGIN}`
    : "";
  const emulatorFrameSrc = emulator ? ` ${EMULATOR_AUTH_ORIGIN}` : "";

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "manifest-src 'self'",
    "worker-src 'self' blob:",
    "img-src 'self' data: blob: https://res.cloudinary.com https://images.unsplash.com https://lh3.googleusercontent.com https://www.google-analytics.com https://www.googletagmanager.com",
    "media-src 'self' https://res.cloudinary.com",
    "font-src 'self' data:",
    // Nonce per request untuk semua script inline; tanpa 'unsafe-inline'.
    // Decoder/encoder WASM lokal (pdf.js & AVIF) tetap butuh 'wasm-unsafe-eval'
    // dan tanpa 'unsafe-eval'. 'strict-dynamic' mengizinkan script turunan
    // yang dimuat oleh script ber-nonce (mis. analytics Vercel).
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'wasm-unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://www.gstatic.com https://apis.google.com https://va.vercel-scripts.com https://*.sentry.io`,
    // Atribut style React/framer-motion tidak mendukung nonce/hash.
    "style-src 'self' 'unsafe-inline'",
    "connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://*.firebaseapp.com wss://*.firebaseio.com https://www.google-analytics.com https://region1.google-analytics.com https://vitals.vercel-insights.com https://*.ingest.sentry.io https://api.cloudinary.com" +
      emulatorConnectSrc,
    "frame-src 'self' https://accounts.google.com https://*.firebaseapp.com https://www.youtube.com https://www.youtube-nocookie.com https://www.google.com" +
      emulatorFrameSrc,
    // Kumpulkan pelanggaran nyata lewat endpoint aman (ADM-05).
    "report-uri /api/csp-report",
  ].join("; ");
}

/** CSP yang dipakai untuk request berdasarkan lingkungan runtime. */
export function buildCsp(nonce: string, production: boolean): string {
  return production ? buildProductionCsp(nonce) : MINIMAL_CSP;
}
