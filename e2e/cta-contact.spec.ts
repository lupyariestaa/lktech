import { test, expect } from "@playwright/test";

/**
 * Regresi section CTA Kontak (`CtaContact`, `section#kontak`).
 *
 * Mobile (<640px) kini full-bleed 100% tanpa badge "Siap Memulai?", tombol
 * tersusun vertikal full-width; mulai `sm` kembali kartu rounded. Komponen
 * dipakai bersama di semua halaman publik, jadi satu perbaikan berlaku global.
 */

test.describe("CTA Kontak responsif", () => {
  test("mobile 320/360/390: kartu full-bleed, tanpa badge, tombol full-width", async ({
    page,
  }) => {
    for (const width of [320, 360, 390]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/tentang", { waitUntil: "domcontentloaded" });
      const section = page.locator("section#kontak");
      await expect(section.locator("h2")).toBeVisible();
      await section.scrollIntoViewIfNeeded();

      const metrics = await section.evaluate((sec) => {
        const card = sec.querySelector(":scope > div > div") as HTMLElement;
        const cardRect = card.getBoundingClientRect();
        const cardStyle = getComputedStyle(card);
        const buttons = Array.from(sec.querySelectorAll("a"))
          .filter((a) =>
            /Mulai Konsultasi|Chat via WhatsApp/.test(a.textContent ?? ""),
          )
          .map((a) => {
            const rect = a.getBoundingClientRect();
            return {
              text: a.textContent?.trim() ?? "",
              width: rect.width,
              height: rect.height,
            };
          });
        return {
          viewport: window.innerWidth,
          card: {
            x: cardRect.x,
            width: cardRect.width,
            radius: cardStyle.borderRadius,
            paddingLeft: cardStyle.paddingLeft,
          },
          hasBadge: /Siap Memulai\?/.test(sec.textContent ?? ""),
          overflowX: document.documentElement.scrollWidth - window.innerWidth,
          buttons,
        };
      });

      expect(metrics.viewport).toBe(width);
      expect(Math.abs(metrics.card.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(metrics.card.width - width)).toBeLessThanOrEqual(1);
      expect(metrics.card.radius).toBe("0px");
      expect(metrics.card.paddingLeft).toBe("20px");
      expect(metrics.hasBadge).toBe(false);
      expect(metrics.overflowX).toBeLessThanOrEqual(0);
      expect(metrics.buttons).toHaveLength(2);
      for (const button of metrics.buttons) {
        expect(button.width).toBeGreaterThanOrEqual(width - 41);
        expect(button.height).toBeGreaterThanOrEqual(44);
        expect(button.height).toBeLessThanOrEqual(60);
      }
    }
  });

  test("≥640px: kembali kartu rounded dengan lebar maksimum", async ({
    page,
  }) => {
    for (const viewport of [
      { width: 768, height: 900 },
      { width: 1280, height: 900 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/tentang", { waitUntil: "domcontentloaded" });
      const section = page.locator("section#kontak");
      await expect(section.locator("h2")).toBeVisible();
      await section.scrollIntoViewIfNeeded();

      const metrics = await section.evaluate((sec) => {
        const card = sec.querySelector(":scope > div > div") as HTMLElement;
        const rect = card.getBoundingClientRect();
        return {
          x: rect.x,
          width: rect.width,
          radius: parseFloat(getComputedStyle(card).borderRadius),
          viewport: window.innerWidth,
        };
      });
      expect(metrics.x).toBeGreaterThan(0);
      expect(metrics.width).toBeLessThanOrEqual(1152);
      expect(metrics.width).toBeLessThan(metrics.viewport);
      expect(metrics.radius).toBeGreaterThan(0);
    }
  });

  test("section CTA hadir di semua halaman publik pemakainya", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1280, height: 900 });
    const routes = [
      "/",
      "/layanan",
      "/layanan/pembuatan-website",
      "/layanan/pembuatan-website/tasikmalaya",
      "/harga",
      "/promo",
      "/tentang",
    ];
    for (const route of routes) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      const section = page.locator("section#kontak");
      await expect(section, `CTA hilang di ${route}`).toHaveCount(1);
      await expect(section.locator("h2")).toContainText(
        "Wujudkan ide digital Anda bersama LKTech",
      );
      await expect(
        section.getByRole("link", { name: /Mulai Konsultasi/ }),
      ).toHaveAttribute("href", "/kontak");
      await expect(section.getByText("Siap Memulai?")).toHaveCount(0);
    }
  });
});
