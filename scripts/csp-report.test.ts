import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import {
  CSP_REPORT_MAX_ENTRIES,
  parseCspReports,
} from "../src/lib/csp-report-pure.ts";
import {
  MINIMAL_CSP,
  buildCsp,
  buildProductionCsp,
  generateCspNonce,
} from "../src/lib/csp.ts";

/**
 * Uji pengumpul laporan pelanggaran CSP (ADM-05) — parser murni (privasi:
 * hanya origin) + wiring CSP penuh yang di-enforce di produksi. Ini bukan
 * pengganti E2E. Jalankan: `npm run test:csp`
 */

const here = dirname(fileURLToPath(import.meta.url));

function read(rel: string): string {
  return readFileSync(resolve(here, "..", rel), "utf8");
}

test("parseCspReports: format application/csp-report (origin-only, tanpa query)", () => {
  const out = parseCspReports({
    "csp-report": {
      "effective-directive": "script-src",
      "blocked-uri": "https://evil.example.com/track.js?token=secret",
      "document-uri":
        "https://situssaya.example/unduhan/RAHASIA-Token?utm=abc#frag",
    },
  });
  assert.equal(out.length, 1);
  assert.deepEqual(out[0], {
    directive: "script-src",
    blocked: "https://evil.example.com",
    document: "https://situssaya.example",
  });
  // Path/query/token TIDAK boleh ikut.
  const serialized = JSON.stringify(out);
  for (const forbidden of ["secret", "RAHASIA", "utm", "track.js", "unduhan"]) {
    assert.equal(serialized.includes(forbidden), false, `bocor: ${forbidden}`);
  }
});

test("parseCspReports: format application/reports+json (array) & dedupe", () => {
  const out = parseCspReports([
    {
      type: "csp-violation",
      body: {
        effectiveDirective: "img-src",
        blockedURL: "https://cdn.example.com",
        documentURL: "https://situssaya.example/produk",
      },
    },
    {
      type: "csp-violation",
      body: {
        effectiveDirective: "img-src",
        blockedURL: "https://other.example.com",
        documentURL: "https://situssaya.example/lain",
      },
    },
  ]);
  assert.equal(out.length, 2);
  assert.equal(out[0].directive, "img-src");
  assert.equal(out[0].document, "https://situssaya.example");

  // Dua pelanggaran identik (origin sama) → satu entri (dedupe).
  const dupes = parseCspReports([
    { body: { effectiveDirective: "img-src", blockedURL: "https://cdn.example.com", documentURL: "https://situssaya.example/a" } },
    { body: { effectiveDirective: "img-src", blockedURL: "https://cdn.example.com", documentURL: "https://situssaya.example/b" } },
  ]);
  assert.equal(dupes.length, 1);
});

test("parseCspReports: keyword CSP (inline/eval) tetap dibaca, tak dianggap URL", () => {
  const out = parseCspReports({
    "csp-report": { "violated-directive": "style-src", "blocked-uri": "inline" },
  });
  assert.deepEqual(out, [{ directive: "style-src", blocked: "inline", document: "" }]);
});

test("parseCspReports: payload rusak/aneh tidak melempar", () => {
  assert.deepEqual(parseCspReports(null), []);
  assert.deepEqual(parseCspReports("bukan objek"), []);
  assert.deepEqual(parseCspReports({}), []);
  assert.deepEqual(parseCspReports({ "csp-report": { } }), []);
  assert.deepEqual(parseCspReports([{ body: 5 }, null, "x"]), []);
});

test("parseCspReports: membatasi jumlah entri", () => {
  const many = Array.from({ length: CSP_REPORT_MAX_ENTRIES + 10 }, (_, i) => ({
    "csp-report": {
      "effective-directive": "script-src",
      "blocked-uri": `https://host${i}.example.com`,
      "document-uri": "https://situssaya.example",
    },
  }));
  const out = parseCspReports(many);
  assert.equal(out.length, CSP_REPORT_MAX_ENTRIES);
});

test("CSP builder: nonce per request, strict-dynamic, tanpa unsafe-inline script", () => {
  const nonceA = generateCspNonce();
  const nonceB = generateCspNonce();
  assert.notEqual(nonceA, nonceB, "nonce harus unik per request");
  assert.match(nonceA, /^[A-Za-z0-9+/]{22}==$/, "nonce 128-bit base64");

  const csp = buildProductionCsp("NONCE123", false);
  assert.match(csp, /report-uri \/api\/csp-report/);
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /base-uri 'self'/);
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /form-action 'self'/);
  assert.match(csp, /manifest-src 'self'/);
  assert.match(csp, /worker-src 'self' blob:/);
  // Script inline hanya lolos lewat nonce + strict-dynamic; tanpa unsafe-inline
  // dan tanpa unsafe-eval (WASM lokal tetap diizinkan lewat wasm-unsafe-eval).
  assert.match(
    csp,
    /script-src 'self' 'nonce-NONCE123' 'strict-dynamic' 'wasm-unsafe-eval'/,
  );
  assert.doesNotMatch(csp, /script-src[^;]*'unsafe-inline'/);
  assert.doesNotMatch(csp, /script-src[^;]*'unsafe-eval'/);
  // Style tetap mengizinkan inline style React/framer-motion (kompromi disetujui).
  assert.match(csp, /style-src 'self' 'unsafe-inline'/);
  assert.match(csp, /frame-src[^;]*https:\/\/www\.google\.com/);
  // Origin emulator hanya muncul saat flag build E2E auth aktif.
  assert.doesNotMatch(csp, /127\.0\.0\.1:9099/);
  assert.doesNotMatch(csp, /ws:\/\/127\.0\.0\.1:8080/);
  const emulatorCsp = buildProductionCsp("NONCE123", true);
  assert.match(emulatorCsp, /http:\/\/127\.0\.0\.1:9099/);
  assert.match(emulatorCsp, /http:\/\/127\.0\.0\.1:8080/);
  assert.match(emulatorCsp, /ws:\/\/127\.0\.0\.1:8080/);

  // Dev memakai policy minimal; produksi memakai builder nonce.
  assert.equal(buildCsp("NONCE123", false), MINIMAL_CSP);
  assert.equal(buildCsp("NONCE123", true), buildProductionCsp("NONCE123"));
});

test("wiring: CSP nonce dipasang Proxy + script inline membawa nonce", () => {
  const config = read("next.config.ts");
  const cspSource = read("src/lib/csp.ts");
  const proxy = read("src/proxy.ts");

  // Header CSP dipindah dari next.config ke Proxy (butuh nonce per request).
  assert.doesNotMatch(config, /key:\s*"Content-Security-Policy"/);
  assert.doesNotMatch(cspSource, /Content-Security-Policy-Report-Only/);
  assert.doesNotMatch(proxy, /Content-Security-Policy-Report-Only/);
  assert.match(cspSource, /report-uri \/api\/csp-report/);
  assert.match(cspSource, /NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR === "1"/);
  assert.match(cspSource, /generateCspNonce/);
  assert.match(cspSource, /'nonce-\$\{nonce\}' 'strict-dynamic'/);

  // Proxy menyisipkan nonce ke header REQUEST (dibaca Next utk auto-nonce) dan
  // header RESPONSE (dibaca browser), termasuk jalur rewrite maintenance.
  assert.match(proxy, /requestHeaders\.set\("x-nonce", nonce\)/);
  assert.match(proxy, /requestHeaders\.set\("Content-Security-Policy", csp\)/);
  assert.match(proxy, /res\.headers\.set\("Content-Security-Policy", csp\)/);
  assert.match(proxy, /NextResponse\.rewrite\(url,/);
  assert.match(proxy, /NextResponse\.redirect\(url\)/);
  // Matcher hanya rute dokumen HTML: API, `_next/*`, dan aset berekstensi
  // tidak lewat Proxy (hindari fetch maintenance-status per aset + latensi API).
  assert.ok(
    proxy.includes('matcher: ["/((?!api|_next|.*\\\\..*).*)"]'),
    "matcher Proxy harus mengecualikan api, _next, dan aset berekstensi",
  );

  // Root layout membaca nonce (memicu dynamic rendering) dan meneruskannya.
  const layout = read("src/app/layout.tsx");
  assert.match(layout, /getCspNonce\(\)/);
  assert.match(layout, /<StructuredData settings=\{settings\} nonce=\{nonce\} \/>/);
  assert.match(layout, /<GoogleAnalytics nonce=\{nonce\} \/>/);

  const jsonLd = read("src/components/json-ld-script.tsx");
  assert.match(jsonLd, /getCspNonce\(\)/);
  assert.match(jsonLd, /nonce=\{nonce\}/);
  const structured = read("src/components/structured-data.tsx");
  assert.match(structured, /nonce=\{nonce\}/);
  const ga = read("src/components/google-analytics.tsx");
  assert.ok((ga.match(/nonce=\{nonce\}/g) ?? []).length >= 2, "GA external + inline perlu nonce");

  // Script JSON-LD yang ditulis langsung di halaman juga membawa nonce.
  const directPages = [
    "src/app/blog/[slug]/page.tsx",
    "src/app/blog/tag/[tag]/page.tsx",
    "src/app/blog/kategori/[category]/page.tsx",
    "src/app/promo/page.tsx",
    "src/app/portofolio/[slug]/page.tsx",
  ];
  for (const file of directPages) {
    const src = read(file);
    assert.match(src, /getCspNonce\(\)/, `${file}: harus membaca nonce`);
    const scripts = src.match(/<script[\s\S]*?>/g) ?? [];
    assert.ok(scripts.length > 0, `${file}: harus punya script JSON-LD`);
    for (const tag of scripts) {
      assert.match(tag, /nonce=\{nonce\}/, `${file}: script JSON-LD tanpa nonce`);
    }
  }

  // Zod v4 probe `new Function("")` saat schema dibuat harus dimatikan lebih
  // dulu agar CSP tanpa `'unsafe-eval'` tidak menghasilkan violation.
  const leadSchema = read("src/lib/lead-schema.ts");
  assert.match(leadSchema, /z\.config\(\{ jitless: true \}\)/);
  assert.ok(
    leadSchema.indexOf("z.config({ jitless: true })") <
      leadSchema.indexOf("z.object("),
    "jitless harus disetel sebelum schema dibuat",
  );

  const route = read("src/app/api/csp-report/route.ts");
  assert.match(route, /parseCspReports\(raw\)/);
  assert.match(route, /logEvent\("csp_violation"/);
  assert.match(route, /MAX_BODY_BYTES/);
  assert.match(route, /status: 204/);
  // Endpoint publik: TIDAK boleh memakai requireAdmin.
  assert.doesNotMatch(route, /requireAdmin/);
});
