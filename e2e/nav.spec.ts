import { test, expect, type Locator, type Page } from "@playwright/test";

/**
 * Smoke & regresi navbar (dropdown desktop + drawer/akordeon mobile).
 *
 * Berjalan terhadap build produksi (`npm run test:e2e`) atau dev server
 * (`E2E_BASE_URL=... npx playwright test e2e/nav.spec.ts`).
 *
 * Catatan:
 * - Label "Semua Layanan" muncul dua kali (dropdown desktop & akordeon mobile)
 *   → tiap test di-scope ke kontainernya agar tak ambigu.
 * - Playwright menganggap elemen `opacity: 0` tetap "visible", jadi status
 *   buka/tutup diperiksa lewat `aria-expanded` (bukan visibilitas).
 * - **Ketangguhan (anti-flaky):** halaman di-`goto` dengan `domcontentloaded`,
 *   sedangkan handler React baru aktif SETELAH hidrasi. Interaksi yang terjadi
 *   sebelum hidrasi "hilang" (klik/hover tak berpengaruh) → test flaky. Karena
 *   itu interaksi dibungkus retry idempoten (`clickUntil`), bukan sekali klik.
 * - Breakpoint navbar penuh: `xl` (≥1280px). Di bawah itu memakai hamburger.
 */

/** Klik `locator` sampai `isDone()` benar. Idempoten: klik dilewati bila state
 *  sudah tercapai (mencegah toggle balik saat retry). */
async function clickUntil(locator: Locator, isDone: () => Promise<boolean>) {
  await expect(async () => {
    if (!(await isDone())) {
      await locator.click({ timeout: 2000 });
    }
    expect(await isDone()).toBe(true);
  }).toPass({ timeout: 15_000 });
}

/** Buka menu mobile (klik hamburger) lalu tunggu kontainer menu benar-benar
 *  terbuka — `#menu-mobile` beranimasi tinggi `0 → auto`, jadi kita tunggu
 *  tingginya bertambah (bukan sekadar `aria-expanded`). */
async function openMobileMenu(page: Page) {
  const menu = page.locator("#menu-mobile");
  const hamburger = page.getByRole("button", { name: /menu navigasi/ });
  await clickUntil(
    hamburger,
    async () => (await hamburger.getAttribute("aria-expanded")) === "true",
  );
  await expect
    .poll(async () => (await menu.boundingBox())?.height ?? 0, {
      timeout: 5000,
    })
    .toBeGreaterThan(200);
  return menu;
}

/** Logo navbar (link aria-label LKTech) — dipakai cek tidak tertekan flex.
 *  Tunggu logo benar-benar ter-render (SVG + `width: auto` bisa 0 sebelum
 *  gambar selesai dimuat saat `domcontentloaded`). */
async function logoBox(page: Page) {
  const logo = page.locator('header nav a[aria-label="LKTech"]');
  await expect(logo).toBeVisible();
  return logo.boundingBox();
}

function konsultasiLink(page: Page) {
  return page.locator('header a[href="/kontak"]').filter({ hasText: "Konsultasi" });
}

test.describe("navbar bertingkat (desktop)", () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test("hover 'Layanan' memunculkan dropdown sub-menu", async ({ page }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });

    const desktopNav = page.locator("header nav > ul");
    const trigger = desktopNav
      .getByRole("link", { name: "Layanan", exact: true })
      .first();

    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");

    // Hover bisa jatuh sebelum hidrasi → retry idempoten sampai aria-expanded
    // true. Penting: pindahkan mouse dulu tiap percobaan, karena `mouseenter`
    // hanya menyala saat pointer MASUK — hover ulang di posisi sama tak memicu.
    await expect(async () => {
      await page.mouse.move(0, 0);
      await trigger.hover();
      await expect(trigger).toHaveAttribute("aria-expanded", "true", {
        timeout: 1500,
      });
    }).toPass({ timeout: 15_000 });

    await expect(
      desktopNav.getByRole("link", { name: "Semua Layanan" }),
    ).toBeVisible();
  });

  test("sub-menu 'Layanan' menautkan ke halaman detail", async ({ page }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const desktopNav = page.locator("header nav > ul");
    const trigger = desktopNav
      .getByRole("link", { name: "Layanan", exact: true })
      .first();

    // Panel tertutup kini `inert`/`aria-hidden`, jadi sub-menu harus dibuka
    // dulu (hover bisa jatuh sebelum hidrasi → retry idempoten).
    await expect(async () => {
      await page.mouse.move(0, 0);
      await trigger.hover();
      await expect(trigger).toHaveAttribute("aria-expanded", "true", {
        timeout: 1500,
      });
    }).toPass({ timeout: 15_000 });

    await expect(
      desktopNav.getByRole("link", { name: "Pembuatan Website" }),
    ).toHaveAttribute("href", "/layanan/pembuatan-website");
  });

  test("keyboard: fokus membuka dropdown, Esc menutup & fokus kembali ke trigger", async ({
    page,
  }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const desktopNav = page.locator("header nav > ul");
    const trigger = desktopNav
      .getByRole("link", { name: "Layanan", exact: true })
      .first();

    await expect(async () => {
      await desktopNav.locator("a").first().focus();
      await trigger.focus();
      await expect(trigger).toHaveAttribute("aria-expanded", "true", {
        timeout: 1500,
      });
    }).toPass({ timeout: 15_000 });

    await expect(
      desktopNav.getByRole("link", { name: "Semua Layanan" }),
    ).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toBeFocused();
  });

  test("tautan 'Tentang' membawa ke /tentang", async ({ page }) => {
    await page.goto("/kontak", { waitUntil: "domcontentloaded" });
    const link = page
      .locator("header nav > ul")
      .getByRole("link", { name: "Tentang", exact: true });
    // Klik bisa jatuh sebelum hidrasi → retry idempoten sampai URL berpindah.
    await clickUntil(link, async () => /\/tentang$/.test(page.url()));
    await expect(page).toHaveURL(/\/tentang$/);
  });

  test("active state: homepage hanya Beranda (Harga tidak ikut aktif)", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const desktopNav = page.locator("header nav > ul");
    await expect(
      desktopNav.getByRole("link", { name: "Beranda", exact: true }),
    ).toHaveAttribute("aria-current", "page");
    await expect(
      desktopNav.getByRole("link", { name: "Harga", exact: true }),
    ).not.toHaveAttribute("aria-current", /./);
  });

  test("active state: /kontak tidak menandai Harga", async ({ page }) => {
    await page.goto("/kontak", { waitUntil: "domcontentloaded" });
    const harga = page
      .locator("header nav > ul")
      .getByRole("link", { name: "Harga", exact: true });
    await expect(harga).not.toHaveAttribute("aria-current", /./);
    await expect(page.locator("header nav > ul [aria-current]")).toHaveCount(0);
  });

  test("active state: Layanan & anak aktif di rute turunan", async ({
    page,
  }) => {
    await page.goto("/layanan/pembuatan-website", {
      waitUntil: "domcontentloaded",
    });
    const desktopNav = page.locator("header nav > ul");
    const trigger = desktopNav
      .getByRole("link", { name: "Layanan", exact: true })
      .first();
    await expect(trigger).toHaveAttribute("aria-current", "true");

    await expect(async () => {
      await page.mouse.move(0, 0);
      await trigger.hover();
      await expect(trigger).toHaveAttribute("aria-expanded", "true", {
        timeout: 1500,
      });
    }).toPass({ timeout: 15_000 });

    await expect(
      desktopNav.getByRole("link", { name: "Pembuatan Website" }),
    ).toHaveAttribute("aria-current", "page");
  });

  test("active state: Harga & Promo & Kupon di /promo", async ({ page }) => {
    await page.goto("/promo", { waitUntil: "domcontentloaded" });
    const desktopNav = page.locator("header nav > ul");
    const trigger = desktopNav
      .getByRole("link", { name: "Harga", exact: true })
      .first();
    await expect(trigger).toHaveAttribute("aria-current", "true");

    await expect(async () => {
      await page.mouse.move(0, 0);
      await trigger.hover();
      await expect(trigger).toHaveAttribute("aria-expanded", "true", {
        timeout: 1500,
      });
    }).toPass({ timeout: 15_000 });

    await expect(
      desktopNav.getByRole("link", { name: "Promo & Kupon" }),
    ).toHaveAttribute("aria-current", "page");
  });

  test("dropdown Layanan muat & dapat di-scroll di viewport pendek", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 420 });
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const desktopNav = page.locator("header nav > ul");
    const trigger = desktopNav
      .getByRole("link", { name: "Layanan", exact: true })
      .first();

    await expect(async () => {
      await page.mouse.move(0, 0);
      await trigger.hover();
      await expect(trigger).toHaveAttribute("aria-expanded", "true", {
        timeout: 1500,
      });
    }).toPass({ timeout: 15_000 });

    const panelId = await trigger.getAttribute("aria-controls");
    expect(panelId).toBeTruthy();
    const panel = page.locator(`#${panelId}`);
    const list = panel.locator("ul");
    const metrics = await list.evaluate((el) => ({
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
      overflowY: getComputedStyle(el).overflowY,
    }));
    expect(metrics.overflowY).toBe("auto");
    expect(metrics.scrollHeight).toBeGreaterThan(metrics.clientHeight);

    // Panel (termasuk padding) tetap berada di dalam viewport pendek.
    const panelBox = await panel.boundingBox();
    expect(panelBox).not.toBeNull();
    expect(panelBox!.y + panelBox!.height).toBeLessThanOrEqual(420);

    // Item terakhir tetap dapat dijangkau dengan scroll di dalam panel.
    await expect(async () => {
      await list.evaluate((el) => el.scrollTo(0, el.scrollHeight));
      const last = panel.locator("ul > li > a").last();
      await last.scrollIntoViewIfNeeded();
      const box = await last.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.y + box!.height).toBeLessThanOrEqual(420);
    }).toPass({ timeout: 5000 });
  });
});

test.describe("navbar bertingkat (mobile)", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("akordeon Layanan di menu mobile", async ({ page }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const menu = await openMobileMenu(page);

    const toggle = menu.getByRole("button", { name: "Layanan", exact: true });
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");

    await clickUntil(
      toggle,
      async () => (await toggle.getAttribute("aria-expanded")) === "true",
    );
    await expect(menu.getByRole("link", { name: "Semua Layanan" })).toBeVisible();
  });

  test("'Semua Layanan' tak tampil ganda di menu mobile (regresi)", async ({
    page,
  }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const menu = await openMobileMenu(page);
    const toggle = menu.getByRole("button", { name: "Layanan", exact: true });
    await clickUntil(
      toggle,
      async () => (await toggle.getAttribute("aria-expanded")) === "true",
    );

    // Bug lama: komponen menambah "Semua Layanan" sendiri padahal sudah ada di
    // `children` → muncul dua kali. Kini harus tepat satu.
    await expect(
      menu.getByRole("link", { name: "Semua Layanan", exact: true }),
    ).toHaveCount(1);
  });

  test("active state mobile + aria-current di rute layanan", async ({ page }) => {
    await page.goto("/layanan/pembuatan-website", {
      waitUntil: "domcontentloaded",
    });
    const menu = await openMobileMenu(page);
    const toggle = menu.getByRole("button", { name: "Layanan", exact: true });
    await clickUntil(
      toggle,
      async () => (await toggle.getAttribute("aria-expanded")) === "true",
    );

    await expect(
      menu.getByRole("link", { name: "Pembuatan Website", exact: true }),
    ).toHaveAttribute("aria-current", "page");
  });

  test("menu tertutup inert, tidak bisa difokus, akordeon tertutup juga inert", async ({
    page,
  }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const menu = page.locator("#menu-mobile");
    await expect(menu).toHaveAttribute("aria-hidden", "true");
    expect(
      await menu.evaluate((el) => (el as HTMLElement & { inert: boolean }).inert),
    ).toBe(true);

    // Tab dari hamburger tidak boleh masuk ke menu yang tertutup.
    const hamburger = page.getByRole("button", { name: /menu navigasi/i });
    await hamburger.focus();
    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(
        () => !!document.activeElement?.closest("#menu-mobile"),
      ),
    ).toBe(false);

    await openMobileMenu(page);
    const submenu = page.locator("#mobile-submenu-1");
    expect(
      await submenu.evaluate(
        (el) => (el as HTMLElement & { inert: boolean }).inert,
      ),
    ).toBe(true);
    const toggle = menu.getByRole("button", { name: "Layanan", exact: true });
    await clickUntil(
      toggle,
      async () => (await toggle.getAttribute("aria-expanded")) === "true",
    );
    await expect(submenu).not.toHaveAttribute("inert", /.*/);
  });

  test("Esc & klik backdrop menutup menu, fokus kembali, scroll body terbuka", async ({
    page,
  }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const menu = await openMobileMenu(page);
    const hamburger = page.getByRole("button", { name: /menu navigasi/i });
    await expect(page.locator("body")).toHaveCSS("overflow", "hidden");

    await page.keyboard.press("Escape");
    await expect(hamburger).toHaveAttribute("aria-expanded", "false");
    await expect(hamburger).toBeFocused();
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");

    await openMobileMenu(page);
    // Klik area backdrop di bawah panel (panel y 68..~551 di 390x844).
    await page.mouse.click(10, 800);
    await expect(hamburger).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toHaveAttribute("aria-hidden", "true");
  });

  test("drawer melayang di luar header & backdrop menutup di 360x640", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const menu = await openMobileMenu(page);
    expect(await menu.evaluate((el) => el.closest("header") === null)).toBe(
      true,
    );

    // Header tetap setinggi top bar, tidak ikut membesar bersama panel.
    const headerBox = await page.locator("header").first().boundingBox();
    expect(headerBox?.height ?? 999).toBeLessThanOrEqual(76);

    // Panel dibatasi setinggi viewport & masih menyisakan area backdrop.
    const box = await menu.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y + box!.height).toBeLessThanOrEqual(640);

    const hamburger = page.getByRole("button", { name: /menu navigasi/i });
    // Klik di sisi kanan panel (masih di dalam viewport) → backdrop.
    await page.mouse.click(356, 300);
    await expect(hamburger).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toHaveAttribute("aria-hidden", "true");
    await expect(hamburger).toBeFocused();
  });

  test("drawer: fokus awal di panel, latar & aksi top bar inert", async ({
    page,
  }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const menu = await openMobileMenu(page);

    // Fokus awal masuk ke item pertama panel (bukan tertinggal di hamburger).
    await expect(menu.locator("a").first()).toBeFocused();

    // Logo & aksi top bar tidak dapat difokus/diklik selama drawer terbuka.
    for (const sel of [
      'header nav a[aria-label="LKTech"]',
      'header a[href="/keranjang"]',
    ]) {
      expect(
        await page
          .locator(sel)
          .evaluate((el) => el.closest("[inert]") !== null),
      ).toBe(true);
    }
    for (const sel of ["main", "footer", 'nav[aria-label="Navigasi bawah"]']) {
      expect(
        await page
          .locator(sel)
          .first()
          .evaluate((el) => (el as HTMLElement & { inert: boolean }).inert),
      ).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(menu).toHaveAttribute("aria-hidden", "true");
    expect(
      await page
        .locator("main")
        .first()
        .evaluate((el) => (el as HTMLElement & { inert: boolean }).inert),
    ).toBe(false);
  });
});

test.describe("navbar responsif", () => {
  test("1024–1279px: logo utuh, nav penuh tersembunyi, CTA & hamburger tampil", async ({
    page,
  }) => {
    for (const width of [1024, 1100, 1279]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/tentang", { waitUntil: "domcontentloaded" });
      const logo = await logoBox(page);
      expect(logo?.width ?? 0).toBeGreaterThan(120);
      await expect(page.locator("header nav > ul")).toBeHidden();
      await expect(
        page.getByRole("button", { name: /menu navigasi/i }),
      ).toBeVisible();
      await expect(konsultasiLink(page)).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
    }
  });

  test("≥1280px: nav penuh tampil, hamburger tersembunyi, logo utuh", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    await expect(page.locator("header nav > ul")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /menu navigasi/i }),
    ).toBeHidden();
    const logo = await logoBox(page);
    expect(logo?.width ?? 0).toBeGreaterThan(120);
    await expect(konsultasiLink(page)).toBeVisible();
  });

  test("320px: tanpa overflow horizontal, logo tidak tertekan", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const logo = await logoBox(page);
    expect(logo?.width ?? 0).toBeGreaterThan(120);
    await expect(konsultasiLink(page)).toBeHidden();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(0);
  });

  test("logo punya target sentuh ≥44px di mobile & desktop", async ({
    page,
  }) => {
    for (const vp of [
      { width: 390, height: 844 },
      { width: 1280, height: 900 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto("/tentang", { waitUntil: "domcontentloaded" });
      const logo = await logoBox(page);
      expect(logo?.height ?? 0).toBeGreaterThanOrEqual(44);
      expect(logo?.width ?? 0).toBeGreaterThan(120);
    }
  });

  for (const vp of [
    { width: 360, height: 640 },
    { width: 844, height: 390 },
  ]) {
    test(`drawer ${vp.width}x${vp.height}: dapat di-scroll hingga CTA terakhir`, async ({
      page,
    }) => {
      await page.setViewportSize(vp);
      await page.goto("/tentang", { waitUntil: "domcontentloaded" });
      const menu = await openMobileMenu(page);
      const toggle = menu.getByRole("button", {
        name: "Layanan",
        exact: true,
      });
      await clickUntil(
        toggle,
        async () => (await toggle.getAttribute("aria-expanded")) === "true",
      );
      await expect(menu).toHaveAttribute("aria-modal", "true");
      await expect(page.locator("body")).toHaveCSS("overflow", "hidden");

      const scroller = menu.locator(":scope > div").first();
      const metrics = await scroller.evaluate((el) => ({
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
      }));
      expect(metrics.scrollHeight).toBeGreaterThan(metrics.clientHeight);

      const wa = menu.getByRole("link", {
        name: "Chat via WhatsApp",
        exact: true,
      });
      await expect(wa).toBeVisible();
      // Akordeon & tinggi panel beranimasi; scroll ulang sampai CTA terakhir
      // benar-benar berada di dalam viewport setelah layout stabil.
      await expect(async () => {
        await scroller.evaluate((el) => {
          el.scrollTo(0, el.scrollHeight);
        });
        const box = await wa.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.y).toBeGreaterThanOrEqual(0);
        expect(box!.y + box!.height).toBeLessThanOrEqual(vp.height);
      }).toPass({ timeout: 5000 });

      await page.keyboard.press("Escape");
      await expect(
        page.getByRole("button", { name: /menu navigasi/i }),
      ).toHaveAttribute("aria-expanded", "false");
      await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
    });
  }
});

test.describe("navbar reduced motion", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });

  test("menu mobile terbuka tanpa animasi tinggi", async ({ page }) => {
    await page.goto("/tentang", { waitUntil: "domcontentloaded" });
    const menu = page.locator("#menu-mobile");
    const hamburger = page.getByRole("button", { name: /menu navigasi/i });
    await clickUntil(
      hamburger,
      async () => (await hamburger.getAttribute("aria-expanded")) === "true",
    );
    await page.waitForTimeout(80);
    const box = await menu.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThan(400);
  });
});
