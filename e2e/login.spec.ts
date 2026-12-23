import { test, expect } from "@playwright/test";

/**
 * Regresi UI halaman login User (`/masuk`) dan Admin (`/admin/login`):
 * split-screen desktop, panel media dengan poster/video hemat data,
 * kontrol form, serta reflow mobile 320px.
 */
test.describe("halaman login", () => {
  test("/masuk desktop: form Google, checkbox sesi, tautan admin & panel media", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/masuk", { waitUntil: "domcontentloaded" });

    await expect(
      page.getByRole("heading", { level: 1, name: "Selamat Datang Kembali" }),
    ).toBeVisible();
    await expect(page.locator("main#konten")).toHaveAttribute(
      "aria-labelledby",
      "user-login-title",
    );
    await expect(
      page.getByRole("button", { name: "Lanjutkan dengan Google" }),
    ).toBeVisible();
    await expect(page.getByLabel("Pertahankan sesi masuk")).toBeChecked();
    await expect(
      page.getByRole("link", { name: "Masuk sebagai Admin" }),
    ).toHaveAttribute("href", "/admin/login");
    await expect(
      page.getByRole("link", { name: "Lupa kata sandi?" }),
    ).toHaveAttribute("href", "https://accounts.google.com/signin/recovery");
    await expect(
      page.getByRole("link", { name: "Butuh bantuan?" }),
    ).toHaveAttribute("href", "/kontak");
    await expect(page.getByText("© 2026 LKTech Digital Solutions")).toBeVisible();
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: /Satu Akses untuk Pesanan/,
      }),
    ).toBeVisible();

    // Video latar dimuat tertunda di desktop (motion normal, bukan hemat data).
    const video = page.locator("video");
    await expect(video).toHaveCount(1, { timeout: 20_000 });
    const videoState = await video.evaluate((el: HTMLVideoElement) => ({
      autoplay: el.autoplay,
      loop: el.loop,
      muted: el.muted,
      playsInline: el.playsInline,
      poster: el.getAttribute("poster"),
      src: el.querySelector("source")?.getAttribute("src"),
    }));
    expect(videoState).toEqual({
      autoplay: true,
      loop: true,
      muted: true,
      playsInline: true,
      poster: "/login/login-background-poster.webp",
      src: "/login/login-background.mp4",
    });
    await expect(
      page.getByRole("button", { name: /video latar belakang/ }),
    ).toBeVisible();
  });

  test("/masuk mobile: form lebih dulu, poster fallback tanpa video & tanpa overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/masuk", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(700);

    await expect(page.locator("video")).toHaveCount(0);
    await expect(page.locator("main#konten h1")).toContainText(
      "Selamat Datang Kembali",
    );
    await expect(page.locator('aside img[alt=""]').first()).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("reduced-motion: video tidak dimount, poster tetap tampil", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/masuk", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(700);

    await expect(page.locator("video")).toHaveCount(0);
    await expect(page.locator('aside img[alt=""]').first()).toBeVisible();
    await expect(
      page.getByRole("button", { name: /video latar belakang/i }),
    ).toHaveCount(0);
  });

  test("/admin/login desktop: email & kata sandi, toggle mata, Google & reset", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/admin/login", { waitUntil: "domcontentloaded" });

    await expect(
      page.getByRole("heading", { level: 1, name: "Selamat Datang Kembali" }),
    ).toBeVisible();
    await expect(page.locator("main#konten")).toHaveAttribute(
      "aria-labelledby",
      "admin-login-title",
    );
    // Tunggu hidrasi selesai (video panel baru dimount setelah efek klien jalan)
    // sebelum menguji kontrol interaktif.
    await expect(page.locator("video")).toHaveCount(1, { timeout: 20_000 });

    await expect(page.getByLabel("Email Kerja")).toBeVisible();
    const password = page.getByLabel("Kata Sandi", { exact: true });
    await expect(password).toHaveAttribute("type", "password");
    await page
      .getByRole("button", { name: "Tampilkan kata sandi" })
      .click();
    await expect(password).toHaveAttribute("type", "text");
    await page
      .getByRole("button", { name: "Sembunyikan kata sandi" })
      .click();
    await expect(password).toHaveAttribute("type", "password");

    await expect(page.getByLabel("Pertahankan sesi masuk")).toBeChecked();
    await expect(
      page.getByRole("button", { name: "Lupa kata sandi?" }),
    ).toBeVisible();
    // Reset tanpa email memberi arahan & fokus ke kolom email.
    await page.getByRole("button", { name: "Lupa kata sandi?" }).click();
    await expect(
      page.locator('form [role="alert"]'),
    ).toContainText("Masukkan email kerja terlebih dahulu");
    await expect(page.getByLabel("Email Kerja")).toBeFocused();
    await expect(
      page.getByRole("button", { name: "Masuk Sekarang" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Masuk dengan Google" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: /Kendalikan Konten, Lead/,
      }),
    ).toBeVisible();
  });

  test("reflow 320px: /masuk dan /admin/login tanpa overflow horizontal", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    for (const path of ["/masuk", "/admin/login"]) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(500);
      const metrics = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        h1: document.querySelector("h1")?.getBoundingClientRect().width ?? 0,
      }));
      expect(metrics.overflow, `${path} overflow horizontal`).toBeLessThanOrEqual(0);
      expect(metrics.h1, `${path} h1 terlihat`).toBeGreaterThan(0);
      await expect(page.locator("main#konten h1")).toBeVisible();
    }
  });
});
