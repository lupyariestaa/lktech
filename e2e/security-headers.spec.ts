import { test, expect } from "@playwright/test";

/**
 * Regresi header keamanan & CSP enforced (ADM-05).
 * Dijalankan terhadap build produksi (`npm run test:e2e`).
 */
test("header proteksi clickjacking, CSP penuh enforced, dan HSTS", async ({ request }) => {
  const res = await request.get("/");
  expect(res.status()).toBe(200);

  const headers = res.headers();
  const csp = headers["content-security-policy"];

  expect(headers["x-frame-options"]).toBe("DENY");
  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).toContain("base-uri 'self'");
  expect(csp).toContain("object-src 'none'");
  expect(csp).toContain("form-action 'self'");
  expect(csp).toContain("manifest-src 'self'");
  expect(csp).toContain("worker-src 'self' blob:");
  expect(csp).toContain("script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'");
  expect(csp).not.toContain("'unsafe-eval'");
  expect(csp).toContain("connect-src 'self'");
  expect(csp).toContain("frame-src 'self'");
  expect(csp).toContain("https://www.google.com");
  expect(csp).toContain("report-uri /api/csp-report");
  // Build publik normal tidak boleh membawa origin loopback emulator.
  expect(csp).not.toContain("127.0.0.1:9099");
  expect(csp).not.toContain("127.0.0.1:8080");
  // CSP penuh kini enforced; header report-only lama tidak dikirim lagi.
  expect(headers["content-security-policy-report-only"]).toBeUndefined();

  expect(headers["strict-transport-security"]).toContain("max-age=31536000");
  expect(headers["x-content-type-options"]).toBe("nosniff");
});

test("CSP enforced tidak menghasilkan securitypolicyviolation di rute publik", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const store = window as typeof window & {
      __cspViolations?: Array<{ directive: string; blocked: string }>;
    };
    store.__cspViolations = [];
    document.addEventListener("securitypolicyviolation", (event) => {
      store.__cspViolations?.push({
        directive: event.effectiveDirective || event.violatedDirective,
        blocked: event.blockedURI,
      });
    });
  });

  const violations: Array<{ route: string; directive: string; blocked: string }> = [];
  for (const route of ["/", "/produk", "/kontak", "/tools", "/tools/panduan", "/masuk"]) {
    await page.goto(route, { waitUntil: "domcontentloaded", timeout: 15_000 });
    await page.waitForTimeout(1000);
    const found = await page.evaluate(
      () =>
        (
          window as typeof window & {
            __cspViolations?: Array<{ directive: string; blocked: string }>;
          }
        ).__cspViolations ?? [],
    );
    violations.push(...found.map((item) => ({ route, ...item })));
  }

  expect(violations).toEqual([]);
});
