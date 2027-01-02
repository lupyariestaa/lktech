import { test, expect } from "@playwright/test";

/**
 * Regresi loading boundary beranda (`/`).
 *
 * Route group `(landing)` memberi skeleton khusus homepage. Dengan jaringan
 * diperlambat, HTML beranda yang di-stream harus sempat menampilkan skeleton
 * (role="status", aria-busy, shimmer) sebelum konten hero menggantikannya.
 * Rute publik lain tidak boleh memakai skeleton landing ini.
 */
test.describe("skeleton loading beranda", () => {
  test("memuat / menampilkan skeleton beranda lalu konten", async ({
    page,
    context,
  }) => {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 60,
      downloadThroughput: 25 * 1024,
      uploadThroughput: 25 * 1024,
      connectionType: "cellular3g",
    });

    let navigation: Promise<unknown> | null = null;
    try {
      navigation = page.goto("/", {
        waitUntil: "domcontentloaded",
        timeout: 45_000,
      });

      const skeleton = page.locator("[data-landing-skeleton]");
      await expect(skeleton).toBeVisible({ timeout: 20_000 });
      await expect(skeleton).toHaveAttribute("role", "status");
      await expect(skeleton).toHaveAttribute("aria-live", "polite");
      await expect(skeleton).toHaveAttribute("aria-busy", "true");
      await expect(skeleton).toContainText("Memuat halaman beranda LKTech…");
      await expect(skeleton.locator(".lk-skeleton").first()).toHaveCSS(
        "animation-name",
        "lk-skeleton-shimmer",
      );
    } finally {
      await cdp.send("Network.emulateNetworkConditions", {
        offline: false,
        latency: 0,
        downloadThroughput: -1,
        uploadThroughput: -1,
        connectionType: "none",
      });
    }

    await navigation;
    await expect(page.locator("#beranda")).toBeVisible({ timeout: 20_000 });
    await expect(page.locator("[data-landing-skeleton]")).toHaveCount(0);
    await expect(page).toHaveURL(/\/$/);
  });

  test("rute non-beranda tidak memakai skeleton landing", async ({ page }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    await expect(page.locator("main#konten")).toBeVisible();
    await expect(page.locator("[data-landing-skeleton]")).toHaveCount(0);
  });
});
