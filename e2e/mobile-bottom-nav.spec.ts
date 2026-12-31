import { test, expect, type Locator, type Page } from "@playwright/test";

/**
 * Regresi navigasi bawah mobile (<640px) + bottom sheet "Aksi Cepat".
 *
 * Catatan ketangguhan: halaman di-`goto` dengan `domcontentloaded`; handler
 * React baru aktif setelah hidrasi, jadi klik dibungkus retry idempoten
 * (`clickUntil`) seperti di `e2e/nav.spec.ts`. Animasi GSAP (hide/show scroll
 * & bottom sheet) ditunggu lewat polling posisi/atribut, bukan timeout tetap.
 */

async function clickUntil(locator: Locator, isDone: () => Promise<boolean>) {
  await expect(async () => {
    if (!(await isDone())) {
      await locator.click({ timeout: 2000 });
    }
    expect(await isDone()).toBe(true);
  }).toPass({ timeout: 15_000 });
}

function bottomNav(page: Page) {
  return page.locator('nav[aria-label="Navigasi bawah"]');
}

async function openDrawer(page: Page) {
  const hamburger = page.getByRole("button", { name: /menu navigasi/i });
  await clickUntil(
    hamburger,
    async () => (await hamburger.getAttribute("aria-expanded")) === "true",
  );
  const menu = page.locator("#menu-mobile");
  await expect
    .poll(async () => (await menu.boundingBox())?.height ?? 0, {
      timeout: 5000,
    })
    .toBeGreaterThan(200);
  return menu;
}

async function openQuickActions(page: Page) {
  const nav = bottomNav(page);
  const trigger = nav.getByRole("button", { name: "Aksi Cepat" });
  const panel = page.locator("#quick-actions-sheet");
  await clickUntil(
    trigger,
    async () => (await panel.getAttribute("aria-modal")) === "true",
  );
  await expect
    .poll(async () => (await panel.boundingBox())?.y ?? 9999, {
      timeout: 5000,
    })
    .toBeLessThan(500);
  return { nav, trigger, panel };
}

test.describe("navigasi bawah mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("tampil <640px dengan 4 item + Aksi Cepat, sembunyi ≥640px", async ({
    page,
  }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const nav = bottomNav(page);
    await expect(nav).toBeVisible();
    for (const label of ["Beranda", "Layanan", "Produk", "Saya"]) {
      await expect(
        nav.getByRole("link", { name: label, exact: true }),
      ).toBeVisible();
    }
    await expect(
      nav.getByRole("button", { name: "Aksi Cepat" }),
    ).toBeVisible();

    const box = await nav.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y).toBeGreaterThan(700);
    expect(box!.y + box!.height).toBeLessThanOrEqual(845);

    const heights = await nav
      .locator("a, button")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    expect(heights.length).toBe(5);
    for (const height of heights) {
      expect(height).toBeGreaterThanOrEqual(44);
    }

    await expect
      .poll(
        async () =>
          page.evaluate(() =>
            parseFloat(getComputedStyle(document.body).paddingBottom),
          ),
        { timeout: 10_000 },
      )
      .toBeGreaterThanOrEqual(80);

    await page.setViewportSize({ width: 640, height: 800 });
    await expect(nav).toBeHidden();
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(nav).toBeHidden();
  });

  test("Aksi Cepat: bottom sheet, fokus, Esc & backdrop, scroll lock", async ({
    page,
  }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const { trigger, panel } = await openQuickActions(page);

    await expect(panel).toBeVisible();
    await expect(panel).toHaveAttribute("aria-modal", "true");
    await expect(
      page.getByRole("dialog", { name: "Aksi Cepat" }),
    ).toBeVisible();
    for (const label of [
      "Konsultasi Gratis",
      "Lihat Harga",
      "Promo & Kupon",
      "Keranjang",
      "LKTech Tools",
      "Portofolio",
    ]) {
      await expect(
        panel.getByRole("link", { name: new RegExp(label) }),
      ).toBeVisible();
    }
    await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
    await expect(
      panel.getByRole("button", { name: "Tutup Aksi Cepat" }),
    ).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(panel).not.toHaveAttribute("aria-modal", "true");
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
    await expect(trigger).toBeFocused();

    await openQuickActions(page);
    await page.mouse.click(10, 80);
    await expect(panel).not.toHaveAttribute("aria-modal", "true");
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  });

  test("aksi cepat menavigasi ke halaman tujuan", async ({ page }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const { panel } = await openQuickActions(page);
    await panel.getByRole("link", { name: /Lihat Harga/ }).click();
    await expect(page).toHaveURL(/\/harga$/);
    await expect(page.locator("#quick-actions-sheet")).not.toHaveAttribute(
      "aria-modal",
      "true",
    );
  });

  test("toggle Navigasi bawah di drawer tersimpan setelah reload", async ({
    page,
  }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const nav = bottomNav(page);
    await expect(nav).toBeVisible();

    const menu = await openDrawer(page);
    const toggle = menu.getByRole("switch", { name: "Navigasi bawah" });
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-checked", "true");

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await expect(nav).toBeHidden();
    await expect(page.locator("body")).not.toHaveClass(/lk-has-bottom-nav/);

    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("button", { name: /menu navigasi/i }),
    ).toHaveAttribute("aria-expanded", "false");

    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(bottomNav(page)).toBeHidden();
    const menuAfterReload = await openDrawer(page);
    const toggleAfterReload = menuAfterReload.getByRole("switch", {
      name: "Navigasi bawah",
    });
    await expect(toggleAfterReload).toHaveAttribute("aria-checked", "false");
    await toggleAfterReload.click();
    await expect(toggleAfterReload).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("Escape");
    await expect(bottomNav(page)).toBeVisible();
  });

  test("Saya menuju /masuk saat belum login; active state mengikuti rute", async ({
    page,
  }) => {
    await page.goto("/layanan", { waitUntil: "domcontentloaded" });
    const nav = bottomNav(page);
    await expect(
      nav.getByRole("link", { name: "Layanan", exact: true }),
    ).toHaveAttribute("aria-current", "page");
    await expect(
      nav.getByRole("link", { name: "Beranda", exact: true }),
    ).not.toHaveAttribute("aria-current", /./);

    await page.goto("/layanan/pembuatan-website", {
      waitUntil: "domcontentloaded",
    });
    await expect(
      bottomNav(page).getByRole("link", { name: "Layanan", exact: true }),
    ).toHaveAttribute("aria-current", "true");

    await page.goto("/produk", { waitUntil: "domcontentloaded" });
    await expect(
      bottomNav(page).getByRole("link", { name: "Produk", exact: true }),
    ).toHaveAttribute("aria-current", "page");

    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const saya = bottomNav(page).getByRole("link", {
      name: "Saya",
      exact: true,
    });
    await expect(saya).toHaveAttribute("href", "/masuk");
    await clickUntil(saya, async () => /\/masuk$/.test(page.url()));
    await expect(page).toHaveURL(/\/masuk$/);
  });

  test("scroll ke bawah menyembunyikan top bar + bottom nav; scroll ke atas menampilkan lagi", async ({
    page,
  }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const nav = bottomNav(page);
    await expect(nav).toBeVisible();
    const header = page.locator("header").first();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight,
      ),
    ).toBeGreaterThan(900);

    // Scroll turun setelah hidrasi (listener scroll baru aktif setelahnya).
    await expect(async () => {
      await page.evaluate(() => window.scrollTo(0, 300));
      await page.waitForTimeout(120);
      await page.evaluate(() => window.scrollTo(0, 1000));
      await page.waitForTimeout(500);
      const box = await header.boundingBox();
      expect(box?.y ?? 0).toBeLessThan(0);
    }).toPass({ timeout: 15_000 });

    await expect
      .poll(async () => (await nav.boundingBox())?.y ?? 0, { timeout: 5000 })
      .toBeGreaterThan(844);

    await page.evaluate(() => window.scrollTo(0, 930));
    await expect
      .poll(async () => (await header.boundingBox())?.y ?? -1, {
        timeout: 5000,
      })
      .toBeGreaterThanOrEqual(0);
    await expect
      .poll(
        async () => {
          const box = await nav.boundingBox();
          return box ? box.y + box.height : 9999;
        },
        { timeout: 5000 },
      )
      .toBeLessThanOrEqual(845);
  });

  test("320px: bottom nav & bottom sheet muat tanpa overflow horizontal", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    await expect(bottomNav(page)).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(0);

    const { panel } = await openQuickActions(page);
    const box = await panel.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeLessThanOrEqual(320);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(0);

    // Konten sheet sendiri juga tidak overflow horizontal di 320px.
    const sheetOverflow = await panel.evaluate(
      (el) => el.scrollWidth - el.clientWidth,
    );
    expect(sheetOverflow).toBeLessThanOrEqual(0);
  });

  test("bar responsif 320–639px: label sejajar, utuh, & Aksi Cepat tidak tumpang tindih", async ({
    page,
  }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const nav = bottomNav(page);
    await expect(nav).toBeVisible();

    for (const width of [320, 360, 390, 440, 639]) {
      await page.setViewportSize({ width, height: 820 });
      await expect
        .poll(async () => {
          const box = await nav.boundingBox();
          return box ? Math.abs(box.x + box.width / 2 - width / 2) : 999;
        })
        .toBeLessThan(1);

      const metrics = await nav.evaluate((el) => {
        const bar = el.firstElementChild as HTMLElement;
        const barRect = bar.getBoundingClientRect();
        const button = bar.querySelector("button") as HTMLElement;
        const buttonRect = button.getBoundingClientRect();
        const centerLabel = button.parentElement!
          .parentElement!.querySelector(":scope > span:last-child") as HTMLElement;
        const centerLabelRect = centerLabel.getBoundingClientRect();
        const linkLabels = Array.from(
          bar.querySelectorAll("a > span:last-child"),
        ) as HTMLElement[];
        return {
          bar: {
            left: barRect.left,
            right: barRect.right,
            top: barRect.top,
            bottom: barRect.bottom,
            width: barRect.width,
          },
          buttonBottom: buttonRect.bottom,
          buttonHeight: buttonRect.height,
          centerLabel: {
            text: centerLabel.textContent?.trim(),
            top: centerLabelRect.top,
            bottom: centerLabelRect.bottom,
            scrollWidth: centerLabel.scrollWidth,
            clientWidth: centerLabel.clientWidth,
          },
          linkLabels: linkLabels.map((label) => {
            const r = label.getBoundingClientRect();
            return {
              text: label.textContent?.trim(),
              top: r.top,
              bottom: r.bottom,
              scrollWidth: label.scrollWidth,
              clientWidth: label.clientWidth,
            };
          }),
          linkHeights: Array.from(bar.querySelectorAll("a")).map(
            (a) => a.getBoundingClientRect().height,
          ),
          overflowX: document.documentElement.scrollWidth - innerWidth,
        };
      });

      expect(metrics.overflowX).toBeLessThanOrEqual(0);
      expect(metrics.bar.right).toBeLessThanOrEqual(width);
      expect(metrics.bar.width).toBeLessThanOrEqual(448);
      expect(metrics.bar.left).toBeGreaterThanOrEqual(0);
      expect(metrics.overflowX).toBeLessThanOrEqual(0);

      // Label tengah tidak menumpuk tombol dan semua label satu garis.
      expect(metrics.centerLabel.text).toBe("Aksi Cepat");
      expect(metrics.centerLabel.top).toBeGreaterThanOrEqual(
        metrics.buttonBottom,
      );
      expect(metrics.buttonHeight).toBeGreaterThanOrEqual(44);
      expect(metrics.centerLabel.bottom).toBeLessThanOrEqual(
        metrics.bar.bottom,
      );
      expect(metrics.centerLabel.scrollWidth).toBeLessThanOrEqual(
        metrics.centerLabel.clientWidth + 1,
      );

      const allLabels = [metrics.centerLabel, ...metrics.linkLabels];
      for (const label of allLabels) {
        expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth + 1);
        expect(
          Math.abs(label.top - metrics.centerLabel.top),
        ).toBeLessThanOrEqual(1);
        expect(label.bottom).toBeLessThanOrEqual(metrics.bar.bottom);
      }
      for (const height of metrics.linkHeights) {
        expect(height).toBeGreaterThanOrEqual(44);
      }
    }

    // Viewport pendek (landscape): bar tetap utuh di dalam layar.
    await page.setViewportSize({ width: 568, height: 320 });
    const shortBox = await nav.boundingBox();
    expect(shortBox).not.toBeNull();
    expect(shortBox!.y + shortBox!.height).toBeLessThanOrEqual(320.5);
  });

  test("sheet: aria-describedby, kartu sejajar per baris, dan latar inert", async ({
    page,
  }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const { panel } = await openQuickActions(page);
    await expect(panel).toHaveAttribute(
      "aria-describedby",
      "quick-actions-desc",
    );
    await expect(panel.locator("#quick-actions-desc")).toHaveText(
      /langkah cepat/i,
    );

    const cards = panel.locator("ul > li > a");
    await expect(cards).toHaveCount(6);
    const heights = await cards.evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().height)),
    );
    for (let i = 0; i < heights.length; i += 2) {
      expect(Math.abs(heights[i] - (heights[i + 1] ?? heights[i]))).toBeLessThanOrEqual(
        1,
      );
    }

    // Seluruh latar (header, main, footer, bottom nav, skip link) inert;
    // sheet sendiri tetap interaktif.
    for (const sel of [
      "header",
      "main",
      "footer",
      'nav[aria-label="Navigasi bawah"]',
    ]) {
      expect(
        await page
          .locator(sel)
          .first()
          .evaluate((el) => (el as HTMLElement & { inert: boolean }).inert),
      ).toBe(true);
    }
    expect(
      await panel.evaluate((el) => (el as HTMLElement & { inert: boolean }).inert),
    ).toBe(false);

    await page.keyboard.press("Escape");
    await expect(panel).not.toHaveAttribute("aria-modal", "true");
    await expect
      .poll(async () =>
        page
          .locator("header")
          .evaluate((el) => (el as HTMLElement & { inert: boolean }).inert),
      )
      .toBe(false);
  });

  test("Aksi Cepat: drag handle ke bawah menutup sheet, drag kecil kembali", async ({
    page,
  }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const { panel, trigger } = await openQuickActions(page);
    // Tunggu animasi buka GSAP selesai (posisi panel stabil) sebelum mengukur.
    let lastY = -1;
    await expect
      .poll(
        async () => {
          const y = (await panel.boundingBox())?.y ?? 0;
          const stable = Math.abs(y - lastY) < 0.5;
          lastY = y;
          return stable;
        },
        { intervals: [120] },
      )
      .toBe(true);

    const handle = panel.locator("[data-drag-handle]");
    const hb = await handle.boundingBox();
    expect(hb).not.toBeNull();
    const startX = hb!.x + hb!.width / 2;
    const startY = hb!.y + hb!.height / 2;

    const settled = await panel.boundingBox();
    expect(settled).not.toBeNull();

    // Drag kecil di bawah ambang → posisi kembali seperti semula.
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX, startY + 30, { steps: 4 });
    await page.mouse.up();
    await expect(panel).toHaveAttribute("aria-modal", "true");
    await expect
      .poll(async () => {
        const box = await panel.boundingBox();
        return box ? Math.abs(box.y - settled!.y) : 999;
      })
      .toBeLessThan(2);

    // Drag melewati ambang → sheet tertutup & fokus kembali ke trigger.
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX, startY + 180, { steps: 6 });
    await page.mouse.up();
    await expect(panel).not.toHaveAttribute("aria-modal", "true");
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
    await expect(trigger).toBeFocused();
  });

  test("bottom nav off: tombol akun di top bar muncul kembali (<640px)", async ({
    page,
  }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const accountLink = page.locator('header a[href="/masuk"]');
    await expect(accountLink).toBeHidden();

    const menu = await openDrawer(page);
    const toggle = menu.getByRole("switch", { name: "Navigasi bawah" });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await expect(bottomNav(page)).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(accountLink).toBeVisible();
  });
});

test.describe("navigasi bawah reduced motion", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });

  test("bottom sheet terbuka langsung tanpa animasi", async ({ page }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const nav = bottomNav(page);
    const trigger = nav.getByRole("button", { name: "Aksi Cepat" });
    const panel = page.locator("#quick-actions-sheet");
    await clickUntil(
      trigger,
      async () => (await panel.getAttribute("aria-modal")) === "true",
    );
    await page.waitForTimeout(80);
    const box = await panel.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height).toBeLessThanOrEqual(845);
  });
});
