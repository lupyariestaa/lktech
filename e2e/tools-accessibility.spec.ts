import { test, expect, type Page } from "@playwright/test";
import { collectA11yReport, expectA11yClean } from "./helpers/a11y";

const PUBLIC_TOOLS_ROUTES = [
  "/tools",
  "/tools/panduan",
  "/tools/panduan/color-picker",
  "/tools/panduan/image-to-webp",
  "/tools/panduan/webp-to-image",
  "/tools/panduan/image-to-pdf",
  "/tools/panduan/pdf-to-image",
  "/tools/panduan/text-formatter",
];

const REFLOW_ROUTES = [
  "/tools",
  "/tools/panduan",
  "/tools/panduan/color-picker",
  "/tools/panduan/pdf-to-image",
];

function parseCssTimesMs(value: string): number[] {
  return value.split(",").map((part) => {
    const trimmed = part.trim();
    const numeric = Number.parseFloat(trimmed);
    if (trimmed.endsWith("ms")) return numeric;
    if (trimmed.endsWith("s")) return numeric * 1000;
    return numeric;
  });
}

async function gotoHydrated(page: Page, path: string) {
  const response = await page.goto(path, {
    waitUntil: "domcontentloaded",
  });
  expect(response?.status(), `${path} harus 200`).toBeLessThan(400);
  // Streaming SSR Next.js sempat menaruh main di container `S:*` tersembunyi
  // sebelum memindahkannya ke body. Tunggu DOM final & unik.
  await page.waitForFunction(
    () => {
      const mains = [...document.querySelectorAll("main#konten")];
      return (
        mains.length === 1 &&
        mains[0].getBoundingClientRect().height > 0 &&
        !document.querySelector('div[id^="S:"]')
      );
    },
    null,
    { timeout: 30_000 },
  );
  await expect(page.locator("main#konten")).toBeVisible();
}

async function waitForClientHydration(page: Page) {
  await page.waitForFunction(
    () => {
      const tab = document.querySelector('[role="tab"]');
      return Boolean(
        tab && Object.keys(tab).some((key) => key.startsWith("__reactProps$")),
      );
    },
    null,
    { timeout: 30_000 },
  );
}

test.describe("aksesibilitas LKTech Tools publik", () => {
  test.describe.configure({ timeout: 60_000 });
  test("skip link menuju konten utama dan menerima fokus keyboard", async ({
    page,
  }) => {
    await gotoHydrated(page, "/tools");

    const skip = page.getByRole("link", {
      name: "Lewati ke konten utama",
    });
    await expect(skip).toHaveAttribute("href", "#konten");
    await skip.focus();
    await expect(skip).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page.locator("main#konten")).toBeFocused();
  });

  test("tab demo memakai roving tabindex, navigasi panah/Home/End, dan panel ARIA valid", async ({
    page,
  }) => {
    await gotoHydrated(page, "/tools");
    await waitForClientHydration(page);

    const tablist = page.getByRole("tablist", { name: "Pilih demo" });
    const tabWarna = tablist.getByRole("tab", { name: "Warna" });
    const tabTeks = tablist.getByRole("tab", { name: "Teks" });
    await expect(tabWarna).toHaveAttribute("aria-selected", "true");
    await expect(tabWarna).toHaveAttribute("tabindex", "0");
    await expect(tabTeks).toHaveAttribute("tabindex", "-1");

    for (const tab of [tabWarna, tabTeks]) {
      const controls = await tab.getAttribute("aria-controls");
      expect(controls).toBeTruthy();
      const panel = page.locator(`[id="${controls}"]`);
      await expect(panel).toHaveCount(1);
      await expect(panel).toHaveAttribute("role", "tabpanel");
      await expect(panel).toHaveAttribute(
        "aria-labelledby",
        (await tab.getAttribute("id")) ?? "",
      );
    }

    const panelWarna = page.locator(
      `[id="${await tabWarna.getAttribute("aria-controls")}"]`,
    );
    const panelTeks = page.locator(
      `[id="${await tabTeks.getAttribute("aria-controls")}"]`,
    );
    await expect(panelWarna).toBeVisible();
    await expect(panelTeks).toBeHidden();

    await tabWarna.focus();
    await page.keyboard.press("ArrowRight");
    await expect(tabTeks).toBeFocused();
    await expect(tabTeks).toHaveAttribute("aria-selected", "true");
    await expect(tabTeks).toHaveAttribute("tabindex", "0");
    await expect(tabWarna).toHaveAttribute("tabindex", "-1");
    await expect(panelTeks).toBeVisible();
    await expect(panelWarna).toBeHidden();

    await page.keyboard.press("ArrowLeft");
    await expect(tabWarna).toBeFocused();
    await expect(tabWarna).toHaveAttribute("aria-selected", "true");
    await expect(panelWarna).toBeVisible();

    await page.keyboard.press("End");
    await expect(tabTeks).toBeFocused();
    await expect(tabTeks).toHaveAttribute("aria-selected", "true");

    await page.keyboard.press("Home");
    await expect(tabWarna).toBeFocused();
    await expect(tabWarna).toHaveAttribute("aria-selected", "true");
  });

  test("reduced motion menonaktifkan durasi, delay animasi/transisi, dan smooth scroll", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await gotoHydrated(page, "/tools");

    const styles = await page
      .getByRole("tab", { name: "Warna" })
      .evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          transitionDuration: style.transitionDuration,
          transitionDelay: style.transitionDelay,
          animationDuration: style.animationDuration,
          animationDelay: style.animationDelay,
          scrollBehavior: getComputedStyle(document.documentElement)
            .scrollBehavior,
        };
      });

    expect(
      parseCssTimesMs(styles.transitionDuration).every((ms) => ms <= 0.01),
    ).toBe(true);
    expect(
      parseCssTimesMs(styles.animationDuration).every((ms) => ms <= 0.01),
    ).toBe(true);
    expect(parseCssTimesMs(styles.transitionDelay)).toEqual([0]);
    expect(parseCssTimesMs(styles.animationDelay)).toEqual([0]);
    expect(styles.scrollBehavior).toBe("auto");
  });

  test("reflow 320px/640px bebas overflow, duplikat id, dan kontrol tanpa nama", async ({
    page,
  }) => {
    test.setTimeout(120_000);

    for (const width of [320, 640]) {
      await page.setViewportSize({ width, height: 900 });
      const routes = width === 320 ? PUBLIC_TOOLS_ROUTES : REFLOW_ROUTES;
      for (const path of routes) {
        await gotoHydrated(page, path);
        const report = await collectA11yReport(page);
        expectA11yClean(report, `${width}px ${path}`);
      }
    }
  });
});
