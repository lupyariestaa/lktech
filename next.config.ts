import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

const isProd = process.env.NODE_ENV === "production";
const isFirebaseEmulatorBuild =
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR === "1";

/** Origin loopback Firebase Emulator hanya untuk build E2E auth. */
const EMULATOR_AUTH_ORIGIN = "http://127.0.0.1:9099";
const EMULATOR_FIRESTORE_ORIGIN = "http://127.0.0.1:8080";
const EMULATOR_FIRESTORE_WS_ORIGIN = "ws://127.0.0.1:8080";

// Emulator hanya diizinkan bila build eksplisit memakai env E2E auth; build
// produksi normal tidak pernah membawa origin loopback di CSP.
const EMULATOR_CONNECT_SRC = isFirebaseEmulatorBuild
  ? ` ${EMULATOR_AUTH_ORIGIN} ${EMULATOR_FIRESTORE_ORIGIN} ${EMULATOR_FIRESTORE_WS_ORIGIN}`
  : "";
const EMULATOR_FRAME_SRC = isFirebaseEmulatorBuild
  ? ` ${EMULATOR_AUTH_ORIGIN}`
  : "";

/**
 * CSP penuh yang di-ENFORCE di produksi (ADM-05).
 *
 * Nonce/hash inline belum dipakai: Next.js menyisipkan inline Flight
 * bootstrap script + JSON-LD dan React memakai inline style; nonce menuntut
 * seluruh rute statis/ISR menjadi dinamis (Next 16 CSP guide). Policy ini
 * tetap mengunci origin eksternal, memblokir `eval`/`object`, dan
 * mengizinkan WASM lokal (`'wasm-unsafe-eval'`, tanpa `'unsafe-eval'`).
 * `'unsafe-inline'` pada script/style adalah kompromi terdokumentasi sampai
 * migrasi nonce/dynamic rendering disetujui.
 */
const PRODUCTION_CSP = [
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
  // Decoder/encoder WASM lokal (pdf.js & AVIF) butuh izin WebAssembly, tetap
  // tanpa 'unsafe-eval' agar string eval/Function tidak diizinkan CSP.
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://www.gstatic.com https://apis.google.com https://va.vercel-scripts.com https://*.sentry.io",
  "style-src 'self' 'unsafe-inline'",
  "connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://*.firebaseapp.com wss://*.firebaseio.com https://www.google-analytics.com https://region1.google-analytics.com https://vitals.vercel-insights.com https://*.ingest.sentry.io https://api.cloudinary.com" +
    EMULATOR_CONNECT_SRC,
  "frame-src 'self' https://accounts.google.com https://*.firebaseapp.com https://www.youtube.com https://www.youtube-nocookie.com https://www.google.com" +
    EMULATOR_FRAME_SRC,
  // Kumpulkan pelanggaran nyata lewat endpoint aman (ADM-05) meskipun policy
  // sudah di-enforce, agar regresi origin terdeteksi tanpa membocorkan data.
  "report-uri /api/csp-report",
].join("; ");

/** CSP minimal untuk dev; production memakai policy penuh yang di-enforce. */
const MINIMAL_CSP = "frame-ancestors 'none'; base-uri 'self'; object-src 'none'";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Sembunyikan header "X-Powered-By: Next.js".
  poweredByHeader: false,

  // Biarkan paket server-only besar tetap external (jangan di-bundle).
  // Kombinasi ini + `overrides.jose` di package.json menyelesaikan
  // konflik ESM (jwks-rsa require() jose) yang muncul di Vercel.
  serverExternalPackages: ["firebase-admin", "cloudinary"],

  // Optimasi import paket besar (tree-shaking per-ikon).
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        // Avatar akun Google (photoURL dari Firebase Auth).
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
  },

  // Header keamanan & performa dasar.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          // Mitigasi clickjacking (ADM-05). XFO untuk browser lama;
          // frame-ancestors untuk browser modern.
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Content-Security-Policy",
            // Di produksi ini CSP penuh yang di-enforce (ADM-05); di dev hanya
            // directive minimal agar React Fast Refresh/eval tidak terblokir.
            value: isProd ? PRODUCTION_CSP : MINIMAL_CSP,
          },
          // HSTS hanya di produksi; header pada HTTP diabaikan browser.
          ...(isProd
            ? [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=31536000; includeSubDomains",
                },
              ]
            : []),
        ],
      },
      {
        // PWA (B2): service worker tidak boleh di-cache lama agar update
        // cepat terpasang. Browser modern juga mem-bypass HTTP cache untuk SW.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  // Tanpa `org`/`project`, langkah upload source map dilewati otomatis.
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  // Token hanya perlu bila ingin upload source map (opsional).
  authToken: process.env.SENTRY_AUTH_TOKEN,

  // Jangan tampilkan log build Sentry yang berisik.
  silent: true,

  // Sembunyikan source map dari publik (aman) bila diupload.
  widenClientFileUpload: true,

  // Jika tidak ada auth token, jangan gagal build saat upload source map.
  // (Sentry otomatis skip bila org/project/token tidak lengkap.)
  telemetry: false,
});
