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
  // Script memakai nonce per request + strict-dynamic; inline tanpa nonce ditolak.
  const scriptSrc = csp.split(";").map((d) => d.trim()).find((d) => d.startsWith("script-src "));
  expect(scriptSrc).toBeTruthy();
  expect(scriptSrc).toMatch(/'nonce-[A-Za-z0-9+/=]+'/);
  expect(scriptSrc).toContain("'strict-dynamic'");
  expect(scriptSrc).toContain("'wasm-unsafe-eval'");
  expect(scriptSrc).not.toContain("'unsafe-inline'");
  expect(csp).not.toContain("'unsafe-eval'");
  expect(csp).toContain("style-src 'self' 'unsafe-inline'");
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

test("CSP nonce unik per request dan dipakai script inline (JSON-LD)", async ({
  request,
}) => {
  const nonceOf = (csp: string | undefined): string | undefined =>
    /'nonce-([^']+)'/.exec(csp ?? "")?.[1];

  const resA = await request.get("/");
  const resB = await request.get("/");
  const nonceA = nonceOf(resA.headers()["content-security-policy"]);
  const nonceB = nonceOf(resB.headers()["content-security-policy"]);

  expect(nonceA).toBeTruthy();
  expect(nonceB).toBeTruthy();
  expect(nonceA).not.toBe(nonceB);

  const html = await resA.text();
  const escaped = (nonceA ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  expect(html).toContain(`nonce="${nonceA}"`);
  expect(html).toMatch(
    new RegExp(
      `<script(?=[^>]*type="application/ld\\+json")(?=[^>]*nonce="${escaped}")`,
      "i",
    ),
  );
});

test("CSP enforced tidak menghasilkan securitypolicyviolation di rute publik", async ({
  page,
}) => {
  test.setTimeout(90_000);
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
  for (const route of [
    "/",
    "/produk",
    "/kontak",
    "/tools",
    "/tools/panduan",
    "/masuk",
    "/admin/login",
  ]) {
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
