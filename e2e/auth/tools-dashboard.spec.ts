import { expect, test as base, type BrowserContext, type Page } from "@playwright/test";
import { Buffer } from "node:buffer";
import { readFile } from "node:fs/promises";
import { PDFDict, PDFDocument, PDFName, PDFRawStream } from "pdf-lib";
import { E2E_ACCOUNTS } from "../../scripts/emulator-fixtures";
import { collectA11yReport, expectA11yClean } from "../helpers/a11y";

type BrowserStorageState = Awaited<ReturnType<BrowserContext["storageState"]>>;

let authStorageState: BrowserStorageState | null = null;

const test = base.extend({
  context: async ({ browser }, use) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      storageState: authStorageState ?? undefined,
    });
    // Playwright fixture callback named `use`; this is not a React hook.
    // eslint-disable-next-line react-hooks/rules-of-hooks
    await use(context);
    await context.close();
  },
});

test.describe.configure({ mode: "serial" });

const ONE_PIXEL_RED_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL0nAAAAABJRU5ErkJggg==",
  "base64",
);

/** Buat gambar solid di browser agar fixture tidak bergantung file biner repo. */
async function solidImageBytes(
  page: Page,
  options: {
    width: number;
    height: number;
    color: string;
    type: "image/png" | "image/webp";
  },
): Promise<Buffer> {
  const bytes = await page.evaluate(async ({ width, height, color, type }) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");
    context.fillStyle = color;
    context.fillRect(0, 0, width, height);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (output) => (output ? resolve(output) : reject(new Error("Image encode failed"))),
        type,
      ),
    );
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  }, options);
  return Buffer.from(bytes);
}

/** Baca dimensi dan sampel piksel dari object URL hasil di halaman. */
async function inspectResultImage(
  page: Page,
  url: string,
  points: Array<{ x: number; y: number }>,
): Promise<{ width: number; height: number; pixels: number[][] }> {
  return page.evaluate(
    async ({ url, points }) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");
      context.drawImage(image, 0, 0);
      const pixels = points.map((point) =>
        Array.from(context.getImageData(point.x, point.y, 1, 1).data),
      );
      return { width: image.naturalWidth, height: image.naturalHeight, pixels };
    },
    { url, points },
  );
}

/** Ambil dimensi gambar tertanam (XObject) dari PDF hasil. */
async function embeddedImageSizes(
  bytes: Buffer,
): Promise<Array<{ width: number; height: number }>> {
  const pdf = await PDFDocument.load(bytes);
  const sizes: Array<{ width: number; height: number }> = [];
  for (const page of pdf.getPages()) {
    const xObjects = page.node.Resources()?.lookup(PDFName.of("XObject"), PDFDict);
    if (!xObjects) continue;
    for (const [, ref] of xObjects.entries()) {
      const stream = pdf.context.lookup(ref);
      if (!(stream instanceof PDFRawStream)) continue;
      if (stream.dict.lookup(PDFName.of("Subtype"))?.toString() !== "/Image") {
        continue;
      }
      sizes.push({
        width: Number(stream.dict.lookup(PDFName.of("Width"))?.toString()),
        height: Number(stream.dict.lookup(PDFName.of("Height"))?.toString()),
      });
    }
  }
  return sizes;
}

/** Fixture PDF kecil lokal untuk verifikasi PDF Render Studio. */
async function pdfFixtureBytes(pages: number): Promise<Buffer> {
  const pdf = await PDFDocument.create();
  for (let index = 0; index < pages; index += 1) {
    pdf.addPage([200 + index * 10, 100 + index * 10]);
  }
  return Buffer.from(await pdf.save());
}

async function loginThroughGoogleEmulator(page: Page) {
  page.on("pageerror", (error) => console.error("[auth e2e pageerror]", error));
  page.on("console", (message) => {
    if (message.type() === "error") {
      console.error("[auth e2e console]", message.text());
    }
  });
  let lastError = "";
  // Auth Emulator kadang gagal membuka popup pertama. Reload menghapus state
  // tombol `busy`; retry terbatas tidak menyembunyikan kegagalan autentikasi
  // yang sebenarnya.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await page.goto("/masuk", { waitUntil: "domcontentloaded" });
    const popupPromise = page.waitForEvent("popup", { timeout: 12_000 }).catch(() => null);
    await page.getByRole("button", { name: "Lanjutkan dengan Google" }).click();
    const popup = await popupPromise;
    if (!popup) {
      lastError = await page.getByRole("alert").innerText().catch(() => "");
      continue;
    }
    await popup.waitForLoadState("domcontentloaded");
    await expect(popup).toHaveURL(/127\.0\.0\.1:9099\/emulator\/auth\/handler/);
    await expect(popup.getByText(/Sign-in with Google\.com/)).toBeVisible();
    const popupClosed = popup.waitForEvent("close");
    const existingAccount = popup
      .locator("li.js-reuse-account")
      .filter({ hasText: E2E_ACCOUNTS.tools.email });
    if (await existingAccount.count()) {
      await existingAccount.click();
    } else {
      await popup.locator("#add-account-button").click();
      await popup.locator("#email-input").fill(E2E_ACCOUNTS.tools.email);
      await popup.locator("#display-name-input").fill(E2E_ACCOUNTS.tools.displayName);
      await popup.locator("#screen-name-input").fill("e2e_tools_user");
      await popup.locator("#sign-in").click();
    }
    await popupClosed;
    await expect(page.getByRole("heading", { name: "Selamat Datang Kembali" })).toHaveCount(0);
    return;
  }
  throw new Error(`Google Auth Emulator popup tidak terbuka. ${lastError}`);
}

// Login sekali per suite. Sebelumnya setiap test membuka popup emulator; pada
// suite serial popup ke-13+ sering gagal terbuka sehingga hasil test menjadi
// flaky. storageState (termasuk IndexedDB Firebase Auth) dipakai ulang oleh
// setiap context test.
test.beforeAll(async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await loginThroughGoogleEmulator(page);
  authStorageState = await context.storageState({ indexedDB: true });
  await context.close();
});

test.beforeEach(async ({ page }) => {
  await page.goto("/tools/ruang", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Ruang tools" })).toBeVisible();
});

test.afterEach(async ({ page }) => {
  await page.context().clearCookies();
  await page.evaluate(async () => {
    localStorage.clear();
    sessionStorage.clear();
    const registrations = await navigator.serviceWorker?.getRegistrations();
    await Promise.all(registrations?.map((registration) => registration.unregister()) ?? []);
    if (indexedDB.databases) {
      const databases = await indexedDB.databases();
      await Promise.all(
        databases.map(
          ({ name }) =>
            new Promise<void>((resolve) => {
              if (!name) return resolve();
              const request = indexedDB.deleteDatabase(name);
              request.onsuccess = request.onerror = request.onblocked = () => resolve();
            }),
        ),
      );
    }
  }).catch(() => {});
});

test("login gate mengarahkan pengguna anonim ke login dan menjaga noindex", async ({
  page,
  request,
}) => {
  await page.context().clearCookies();
  await page.context().clearPermissions();
  await page.context().clearCookies();
  await page.evaluate(async () => {
    localStorage.clear();
    sessionStorage.clear();
    if (indexedDB.databases) {
      await Promise.all(
        (await indexedDB.databases()).map(
          ({ name }) =>
            new Promise<void>((resolve) => {
              if (!name) {
                resolve();
                return;
              }
              const deletion = indexedDB.deleteDatabase(name);
              deletion.onsuccess = deletion.onerror = deletion.onblocked = () => resolve();
            }),
        ),
      );
    }
    const registrations = await navigator.serviceWorker?.getRegistrations();
    await Promise.all(registrations?.map((registration) => registration.unregister()) ?? []);
  });
  await page.goto("/tools/ruang", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveURL(/\/masuk\?next=%2Ftools%2Fruang/);

  const privatePage = await request.get("/tools/ruang");
  expect(privatePage.status()).toBeLessThan(400);
  expect(await privatePage.text()).toMatch(
    /<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i,
  );
  await page.goto("/tools/ruang", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveURL(/\/masuk\?next=%2Ftools%2Fruang/);
});

test("favorit, filter URL, riwayat workspace dan penghapusan data lokal bekerja", async ({
  page,
}) => {
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  const favorite = page.getByRole("button", {
    name: "Tambahkan Color Studio ke favorit",
  });
  await favorite.click();
  await expect(
    page.getByRole("button", { name: "Hapus Color Studio dari favorit" }),
  ).toHaveAttribute("aria-pressed", "true");

  const search = page.getByRole("searchbox", { name: "Cari tool" });
  await search.fill("color");
  await expect(page).toHaveURL(/q=color/);
  await expect(page.getByRole("link", { name: "Buka Color Studio" })).toBeVisible();

  await page.getByRole("link", { name: "Buka Color Studio" }).click();
  await expect(page).toHaveURL(/\/tools\/color-picker$/);
  await expect(page.getByRole("heading", { name: "Color Studio" })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("lktech.tools.usage.v1")))
    .toContain("color-picker");

  await page.getByRole("button", { name: "Buka menu tools" }).click();
  await page.getByRole("button", { name: "Hapus data lokal" }).click();
  await page.getByRole("button", { name: "Konfirmasi hapus data lokal" }).click();
  // Workspace aktif juga memiliki live region sendiri; targetkan pesan global
  // ini secara spesifik agar assertion tidak bergantung pada jumlah status.
  await expect(page.getByText("Data lokal tools dihapus.", { exact: true })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("lktech.tools.usage.v1")))
    .toBeNull();
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("lktech.tools.favorites.v1")))
    .toBeNull();
});

test("Color Studio mengambil warna dan membangun palet dari gambar lokal", async ({ page }) => {
  await page.goto("/tools/color-picker", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Color Studio" })).toBeVisible();
  await page.getByRole("tab", { name: "Dari gambar" }).click();

  await page.locator('input[type="file"]').setInputFiles({
    name: "merah.png",
    mimeType: "image/png",
    buffer: ONE_PIXEL_RED_PNG,
  });

  await expect(
    page.getByRole("img", {
      name: "Pratinjau gambar. Klik untuk mengambil warna pada titik tersebut",
    }),
  ).toBeVisible();
  const extracted = page.getByRole("button", { name: "Pilih #FF0000 dari palet" });
  await expect(extracted).toBeVisible();
  // Fixture 1×1 sengaja menguji ekstraksi deterministik. Klik warna palet
  // menguji bahwa hasil ekstraksi juga dapat dijadikan warna aktif tanpa
  // bergantung pada hit-target kanvas 1×1 yang tidak stabil di Chromium.
  await extracted.click();
  await expect(page.getByText("#FF0000").first()).toBeVisible();
});

test("drawer menjaga relasi ARIA dan ditutup oleh Escape dengan pemulihan fokus", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Buka menu tools" });
  await expect(
    page.getByRole("button", { name: "Buka menu tools" }),
  ).not.toHaveAttribute("aria-controls");
  await trigger.focus();
  await trigger.press("Enter");

  const dialog = page.getByRole("dialog", { name: "Menu tools" });
  await expect(dialog).toBeVisible();
  await expect(trigger).toHaveAttribute("aria-controls", "tools-drawer");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(
    dialog.getByRole("button", { name: "Tutup menu tools" }),
  ).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Buka menu tools" })).toBeFocused();
  await expect(
    page.getByRole("button", { name: "Buka menu tools" }),
  ).not.toHaveAttribute("aria-controls");
});

test("workspace 320px bebas overflow, satu skip link ke #konten, dan kontrol berlabel", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 900 });
  const routes: Array<[string, string]> = [
    ["/tools/ruang", "Ruang tools"],
    ["/tools/color-picker", "Color Studio"],
    ["/tools/image-to-webp", "Gambar ke WebP"],
    ["/tools/webp-to-image", "WebP ke Gambar"],
    ["/tools/image-to-pdf", "Gambar ke PDF"],
    ["/tools/pdf-to-image", "PDF ke Gambar"],
    ["/tools/text-formatter", "Formatter Teks"],
  ];

  for (const [path, heading] of routes) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("heading", { name: heading, exact: true }),
    ).toBeVisible();
    const report = await collectA11yReport(page);
    expectA11yClean(report, `320px ${path}`);
  }
});

test("PDF Render Studio: label Rentang terhubung ke input tanpa tombol bersarang", async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.goto("/tools/pdf-to-image");
  await expect(
    page.getByRole("heading", { name: "PDF ke Gambar", exact: true }),
  ).toBeVisible();

  const fixture = await pdfFixtureBytes(3);
  await page.locator('input[type="file"]').setInputFiles({
    name: "laporan.pdf",
    mimeType: "application/pdf",
    buffer: fixture,
  });
  await expect(page.getByRole("heading", { name: "Pilih halaman" })).toBeVisible(
    { timeout: 30_000 },
  );

  const rangeInput = page.getByLabel("Rentang", { exact: true });
  await expect(rangeInput).toBeVisible();
  await rangeInput.fill("2");
  await page.getByRole("button", { name: "Pakai" }).click();
  await expect(page.getByText("1 dari 3")).toBeVisible();

  const nestedButtons = await page
    .locator("label")
    .filter({ has: page.getByRole("button", { name: "Pakai" }) })
    .count();
  expect(nestedButtons).toBe(0);
});

test("logout mengakhiri sesi dan mengembalikan guard login", async ({ page }) => {
  await page.getByRole("button", { name: "Buka menu tools" }).click();
  await page.getByRole("button", { name: "Keluar dari akun" }).click();
  await expect(page).toHaveURL(/\/masuk\?next=%2Ftools%2Fruang/);
  await expect(page.getByRole("heading", { name: "Selamat Datang Kembali" })).toBeVisible();
});

test("storage write failure tidak merusak sesi navigasi tool", async ({ page }) => {
  await page.evaluate(() => {
    Object.defineProperty(window.Storage.prototype, "setItem", {
      configurable: true,
      value() {
        throw new DOMException("storage disabled", "QuotaExceededError");
      },
    });
  });

  await page.goto("/tools/image-to-webp");
  await expect(page.getByRole("heading", { name: "Gambar ke WebP" })).toBeVisible();
  await expect(page.locator("main")).toBeVisible();
  await page.getByRole("link", { name: "Ruang tools", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Gambar ke WebP 1×" }),
  ).toBeVisible();
});

test("workspace WebP ke Gambar memproses satu WebP ke PNG dalam antrean batch", async ({ page }) => {
  await page.goto("/tools/webp-to-image");
  await expect(page.getByRole("heading", { name: "Batch WebP ke Gambar" })).toBeVisible();

  const webpBytes = await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 2;
    canvas.height = 2;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");
    context.fillStyle = "#2563eb";
    context.fillRect(0, 0, 2, 2);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((output) => output ? resolve(output) : reject(new Error("WebP unavailable")), "image/webp"),
    );
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
  await page.locator('input[type="file"]').setInputFiles({
    name: "contoh.webp",
    mimeType: "image/webp",
    buffer: Buffer.from(webpBytes),
  });
  await expect(page.getByText(/1 item · 0 berhasil/)).toBeVisible();

  // Format PNG sudah dipilih secara default; langsung proses
  await page.getByRole("button", { name: "Proses semua" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Selesai: 1 WebP berhasil diubah ke PNG.",
    { timeout: 30_000 },
  );
  await expect(page.getByText(/1 item · 1 berhasil/)).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Unduh contoh\.png/ }),
  ).toHaveAttribute("download", "contoh.png");
});

test("batch Gambar ke WebP memproses dua gambar dan membuat ZIP valid", async ({ page }) => {
  await page.goto("/tools/image-to-webp");
  await expect(page.getByRole("heading", { name: "Gambar ke WebP" })).toBeVisible();

  await page.locator('input[type="file"]').setInputFiles([
    { name: "merah.png", mimeType: "image/png", buffer: ONE_PIXEL_RED_PNG },
    { name: "biru.png", mimeType: "image/png", buffer: ONE_PIXEL_RED_PNG },
  ]);
  await expect(page.getByText(/2 item · 0 berhasil/)).toBeVisible();

  await page.getByRole("button", { name: "Proses semua" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Selesai: 2 gambar berhasil diubah ke WebP.",
    { timeout: 30_000 },
  );
  await expect(page.getByText(/2 item · 2 berhasil · 0 gagal/)).toBeVisible();

  await page.getByRole("button", { name: "Buat ZIP hasil" }).click();
  const zipLink = page.getByRole("link", { name: "Unduh lktech-webp.zip" });
  await expect(zipLink).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await zipLink.click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("lktech-webp.zip");
  const downloadPath = await download.path();
  expect(downloadPath).not.toBeNull();
  const zipBytes = await readFile(downloadPath as string);
  expect(zipBytes.subarray(0, 4).toString("latin1")).toBe("PK\u0003\u0004");
  const zipText = zipBytes.toString("latin1");
  expect(zipText).toContain("merah.webp");
  expect(zipText).toContain("biru.webp");

  await page.getByRole("button", { name: "Bersihkan" }).click();
  await expect(page.getByRole("heading", { name: "Antrean gambar" })).toHaveCount(0);
  await expect(zipLink).toHaveCount(0);
});

test("Gambar ke WebP menerapkan rasio 1:1, contain, latar solid, dan mencabut hasil saat pengaturan berubah", async ({
  page,
}) => {
  await page.goto("/tools/image-to-webp");
  await expect(page.getByRole("heading", { name: "Gambar ke WebP" })).toBeVisible();

  const source = await solidImageBytes(page, {
    width: 64,
    height: 32,
    color: "#2563eb",
    type: "image/png",
  });
  await page.locator('input[type="file"]').setInputFiles({
    name: "biru.png",
    mimeType: "image/png",
    buffer: source,
  });
  await expect(page.getByText(/1 item · 0 berhasil/)).toBeVisible();
  // Thumbnail antrean memakai object URL lokal.
  await expect(
    page.locator('section[aria-label="Antrean gambar"] ul li img'),
  ).toHaveCount(1);

  // Kualitas maksimum membuat sampel warna deterministik (WebP tetap lossy).
  await page.locator('input[type="range"]').fill("1");
  await page.getByLabel("Rasio output").selectOption("1:1");
  await expect(page.getByRole("button", { name: "Contain" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("radio", { name: /Warna solid/ }).check();
  await page.getByLabel("Kode warna latar hex").fill("#ff0000");

  await page.getByRole("button", { name: "Proses semua" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Selesai: 1 gambar berhasil diubah ke WebP.",
    { timeout: 30_000 },
  );
  // Sumber 64×32 dengan rasio 1:1 → kotak 32×32 (tanpa upscale).
  await expect(page.getByText(/32 × 32 px/)).toBeVisible();

  const href = await page
    .getByRole("link", { name: /Unduh biru\.webp/ })
    .getAttribute("href");
  expect(href).toBeTruthy();
  const inspected = await inspectResultImage(page, href as string, [
    { x: 16, y: 3 },
    { x: 16, y: 16 },
  ]);
  expect([inspected.width, inspected.height]).toEqual([32, 32]);
  const [top, middle] = inspected.pixels;
  // Baris atas adalah ruang contain yang diisi latar merah.
  expect(top[0]).toBeGreaterThan(200);
  expect(top[1]).toBeLessThan(70);
  expect(top[2]).toBeLessThan(70);
  // Baris tengah tetap berisi gambar biru.
  expect(middle[2]).toBeGreaterThan(170);
  expect(middle[0]).toBeLessThan(100);

  // Mengubah latar harus mencabut hasil lama agar tidak ada unduhan basi.
  await page.getByRole("radio", { name: /Transparan/ }).check();
  await expect(page.getByText(/Pengaturan berubah/).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Unduh biru\.webp/ })).toHaveCount(0);
  await expect(page.getByText(/1 item · 0 berhasil/)).toBeVisible();
});

test("WebP ke Gambar menerapkan crop 1:1 cover dengan thumbnail antrean", async ({ page }) => {
  await page.goto("/tools/webp-to-image");
  await expect(page.getByRole("heading", { name: "Batch WebP ke Gambar" })).toBeVisible();

  const source = await solidImageBytes(page, {
    width: 8,
    height: 4,
    color: "#2563eb",
    type: "image/webp",
  });
  await page.locator('input[type="file"]').setInputFiles({
    name: "biru.webp",
    mimeType: "image/webp",
    buffer: source,
  });
  await expect(page.getByText(/1 item · 0 berhasil/)).toBeVisible();
  await expect(
    page.locator('section[aria-label="Antrean WebP"] ul li img'),
  ).toHaveCount(1);

  await page.getByLabel("Rasio output").selectOption("1:1");
  await page.getByRole("button", { name: "Cover" }).click();
  await expect(page.getByRole("button", { name: "Cover" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByRole("button", { name: "Proses semua" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Selesai: 1 WebP berhasil diubah ke PNG.",
    { timeout: 30_000 },
  );
  await expect(page.getByText(/4 × 4 px/)).toBeVisible();

  const href = await page
    .getByRole("link", { name: /Unduh biru\.png/ })
    .getAttribute("href");
  expect(href).toBeTruthy();
  const inspected = await inspectResultImage(page, href as string, [{ x: 2, y: 2 }]);
  expect([inspected.width, inspected.height]).toEqual([4, 4]);
  expect(inspected.pixels[0][2]).toBeGreaterThan(170);

  // Ganti rasio mencabut hasil lama dan mengembalikan item ke status tunggu.
  await page.getByLabel("Rasio output").selectOption("original");
  await expect(page.getByText(/Pengaturan berubah/).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Unduh biru\.png/ })).toHaveCount(0);
});

test("Formatter Teks memvalidasi JSON, merapikan teks CRLF + dedupe, dan memakai hasil sebagai masukan", async ({
  page,
}) => {
  await page.goto("/tools/text-formatter");
  await expect(page.getByRole("heading", { name: "Formatter Teks" })).toBeVisible();

  await page.getByLabel("Masukan").fill('{"a":1,');
  await page.getByRole("button", { name: "Proses" }).click();
  await expect(page.getByText(/JSON tidak valid/).last()).toBeVisible();

  await page.getByLabel("Masukan").fill("satu  \n\ndua\nsatu\n");
  await page.getByLabel("Mode").selectOption("text-clean");
  await page.getByLabel("Akhir baris").selectOption("crlf");
  await page.getByLabel("Hapus baris duplikat").check();
  await page.getByRole("button", { name: "Proses" }).click();
  await expect(page.getByRole("textbox", { name: "Hasil" })).toHaveValue("satu\n\ndua");
  await expect(page.getByText("−6 karakter · −2 baris")).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: "Unduh" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("hasil.txt");
  const bytes = await readFile((await download.path()) as string);
  expect(bytes.toString("utf8")).toBe("satu\r\n\r\ndua");

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Pakai hasil sebagai masukan" }).click();
  await expect(page.getByLabel("Masukan")).toHaveValue("satu\n\ndua");
  await expect(page.getByRole("textbox", { name: "Hasil" })).toHaveValue("");
});

test("Formatter Teks memvalidasi CSV dan merapikan daftar URL secara lokal", async ({
  page,
}) => {
  await page.goto("/tools/text-formatter");
  await page.getByLabel("Mode").selectOption("csv-clean");
  await page.getByLabel("Masukan").fill('nama,kota\r\n"Budi, S",Bandung\r\nSiti,Jakarta\r\n');
  await page.getByRole("button", { name: "Proses" }).click();
  await expect(page.getByRole("textbox", { name: "Hasil" })).toHaveValue(
    'nama,kota\n"Budi, S",Bandung\nSiti,Jakarta',
  );
  await expect(page.getByText("CSV · 3 baris × 2 kolom · delimiter koma")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Pratinjau tabel CSV" })).toBeVisible();
  await expect(page.getByRole("table").getByText("Budi, S")).toBeVisible();

  const csvDownloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: "Unduh" }).click();
  const csvDownload = await csvDownloadPromise;
  expect(csvDownload.suggestedFilename()).toBe("hasil.csv");
  const csvBytes = await readFile((await csvDownload.path()) as string);
  expect(csvBytes.toString("utf8")).toBe('nama,kota\n"Budi, S",Bandung\nSiti,Jakarta');

  await page.getByLabel("Mode").selectOption("url-clean");
  await page.getByLabel("Masukan").fill("https://contoh.test/a\nbukan url\n");
  await page.getByRole("button", { name: "Proses" }).click();
  await expect(page.getByText(/URL tidak valid di baris 2/).last()).toBeVisible();

  await page.getByLabel("Masukan").fill(
    " https://Example.com:443/a \nhttps://example.com/a\nhttp://contoh.test:80\n",
  );
  await page.getByLabel("Normalisasi URL").check();
  await page.getByRole("button", { name: "Proses" }).click();
  await expect(page.getByRole("textbox", { name: "Hasil" })).toHaveValue(
    "https://example.com/a\nhttp://contoh.test/",
  );
  await expect(page.getByText("3 URL · 2 unik · 1 duplikat dihapus")).toBeVisible();
});

test("Formatter Teks mengodekan dan mendekode Base64 UTF-8 secara lokal", async ({
  page,
}) => {
  await page.goto("/tools/text-formatter");
  await page.getByLabel("Mode").selectOption("base64-encode");
  await page.getByLabel("Masukan").fill("Halo 👋");
  await page.getByRole("button", { name: "Proses" }).click();
  await expect(page.getByRole("textbox", { name: "Hasil" })).toHaveValue("SGFsbyDwn5GL");
  await expect(page.getByText("Base64 encode · 9 → 12 byte")).toBeVisible();

  await page.getByLabel("Mode").selectOption("base64-decode");
  await page.getByLabel("Masukan").fill("SGFs\nbyDwn5GL");
  await page.getByRole("button", { name: "Proses" }).click();
  await expect(page.getByRole("textbox", { name: "Hasil" })).toHaveValue("Halo 👋");
  await expect(page.getByText("Base64 decode · 12 → 9 byte")).toBeVisible();

  await page.getByLabel("Masukan").fill("bukan base64!");
  await page.getByRole("button", { name: "Proses" }).click();
  await expect(page.getByText(/Base64 tidak valid/).last()).toBeVisible();
});

test("PDF Render Studio memilih halaman, merender PNG, dan membuat ZIP", async ({ page }) => {
  await page.goto("/tools/pdf-to-image");
  await expect(page.getByRole("heading", { name: "PDF ke Gambar" })).toBeVisible();
  const fixture = await pdfFixtureBytes(3);
  await page.locator('input[type="file"]').setInputFiles({
    name: "laporan.pdf",
    mimeType: "application/pdf",
    buffer: fixture,
  });
  await expect(page.getByRole("heading", { name: "Pilih halaman" })).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByRole("button", { name: "Halaman genap" })).toBeVisible();
  await page.getByRole("button", { name: "Halaman genap" }).click();
  await expect(page.getByText("1 dari 3")).toBeVisible();
  await page.getByRole("button", { name: "Render halaman dipilih" }).click();
  await expect(page.getByText("1 hasil terverifikasi")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/420 × 220 px/)).toBeVisible();

  const imageDownload = page.waitForEvent("download");
  await page.getByRole("link", { name: "Unduh" }).click();
  const image = await imageDownload;
  expect(image.suggestedFilename()).toBe("laporan-hal-2.png");
  const imageBytes = await readFile((await image.path()) as string);
  expect(imageBytes.subarray(0, 8).toString("latin1")).toBe("\x89PNG\r\n\x1a\n");

  await page.getByRole("button", { name: "Buat ZIP hasil" }).click();
  const zipLink = page.getByRole("link", { name: "Unduh ZIP" });
  await expect(zipLink).toBeVisible();
  const zipDownload = page.waitForEvent("download");
  await zipLink.click();
  const zip = await zipDownload;
  expect(zip.suggestedFilename()).toBe("laporan-gambar.zip");
  const zipBytes = await readFile((await zip.path()) as string);
  expect(zipBytes.subarray(0, 4).toString("latin1")).toBe("PK\x03\x04");
  expect(zipBytes.toString("latin1")).toContain("laporan-hal-2.png");
});

test("PDF Composer menerapkan rotasi, Legal lanskap, cover, latar, metadata, dan nomor halaman", async ({
  page,
}) => {
  await page.goto("/tools/image-to-pdf");
  await expect(page.getByRole("heading", { name: "Gambar ke PDF" })).toBeVisible();

  const source = await solidImageBytes(page, {
    width: 640,
    height: 320,
    color: "#2563eb",
    type: "image/png",
  });
  await page.locator('input[type="file"]').setInputFiles({
    name: "papan.png",
    mimeType: "image/png",
    buffer: source,
  });
  await expect(page.getByText(/1 gambar · urutan atas ke bawah/)).toBeVisible();

  await page.getByRole("button", { name: "Putar papan.png 90 derajat" }).click();
  await expect(page.getByText(/rotasi 90°/)).toBeVisible();

  await page.getByLabel("Ukuran halaman").selectOption("legal");
  await page.getByLabel("Orientasi halaman").selectOption("landscape");
  await page.getByLabel("Kode warna latar halaman").fill("#ffcc00");
  await page.getByLabel("Judul dokumen").fill("Dokumen Uji");
  await page.getByLabel("Penulis dokumen").fill("LKTech");
  await page.getByRole("checkbox", { name: /Nomor halaman/ }).check();

  await page.getByRole("button", { name: "Buat PDF" }).click();
  await expect(page.getByText("PDF siap diunduh", { exact: true })).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByText(/1 halaman · total input/)).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: "Unduh PDF" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("papan.pdf");
  const bytes = await readFile((await download.path()) as string);
  expect(bytes.subarray(0, 5).toString("latin1")).toBe("%PDF-");

  const pdf = await PDFDocument.load(bytes);
  expect(pdf.getPageCount()).toBe(1);
  expect(pdf.getPage(0).getSize()).toEqual({ width: 1008, height: 612 });
  expect(pdf.getTitle()).toBe("Dokumen Uji");
  expect(pdf.getAuthor()).toBe("LKTech");
  // Rotasi 90° membalik 640×320 menjadi 320×640 pada gambar tertanam.
  expect(await embeddedImageSizes(bytes)).toEqual([{ width: 320, height: 640 }]);

  // Cover memotong ke rasio area konten 960×564 (1008×612 dikurangi tepi 24 pt).
  await page.getByRole("button", { name: "Cover" }).click();
  await expect(page.getByRole("link", { name: "Unduh PDF" })).toHaveCount(0);
  await page.getByRole("button", { name: "Buat PDF" }).click();
  await expect(page.getByText("PDF siap diunduh", { exact: true })).toBeVisible({
    timeout: 30_000,
  });

  const coverDownloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: "Unduh PDF" }).click();
  const coverDownload = await coverDownloadPromise;
  const coverBytes = await readFile((await coverDownload.path()) as string);
  expect(await embeddedImageSizes(coverBytes)).toEqual([{ width: 320, height: 188 }]);

  // Halaman sampul menambah satu halaman tanpa gambar, di depan halaman isi.
  await page.getByRole("checkbox", { name: /Halaman sampul/ }).check();
  await expect(page.getByRole("link", { name: "Unduh PDF" })).toHaveCount(0);
  await expect(page.getByText(/2 halaman \(termasuk sampul\)/)).toBeVisible();
  await page.getByRole("button", { name: "Buat PDF" }).click();
  await expect(page.getByText("PDF siap diunduh", { exact: true })).toBeVisible({
    timeout: 30_000,
  });

  const coverPageDownloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: "Unduh PDF" }).click();
  const coverPageDownload = await coverPageDownloadPromise;
  const coverPageBytes = await readFile(
    (await coverPageDownload.path()) as string,
  );
  const coverPdf = await PDFDocument.load(coverPageBytes);
  expect(coverPdf.getPageCount()).toBe(2);
  expect(coverPdf.getPage(0).getSize()).toEqual({ width: 1008, height: 612 });
  expect(coverPdf.getPage(1).getSize()).toEqual({ width: 1008, height: 612 });
  expect(await embeddedImageSizes(coverPageBytes)).toEqual([
    { width: 320, height: 188 },
  ]);
});

test("PDF Composer menempatkan beberapa gambar per halaman", async ({ page }) => {
  await page.goto("/tools/image-to-pdf");
  await expect(page.getByRole("heading", { name: "Gambar ke PDF" })).toBeVisible();

  const first = await solidImageBytes(page, {
    width: 8,
    height: 4,
    color: "#2563eb",
    type: "image/png",
  });
  const second = await solidImageBytes(page, {
    width: 4,
    height: 8,
    color: "#16a34a",
    type: "image/png",
  });
  const third = await solidImageBytes(page, {
    width: 8,
    height: 4,
    color: "#dc2626",
    type: "image/png",
  });
  await page.locator('input[type="file"]').setInputFiles([
    { name: "satu.png", mimeType: "image/png", buffer: first },
    { name: "dua.png", mimeType: "image/png", buffer: second },
    { name: "tiga.png", mimeType: "image/png", buffer: third },
  ]);
  await expect(page.getByText(/3 halaman · total input/)).toBeVisible();
  await expect(page.getByText(/Perkiraan kasar hasil:/)).toBeVisible();

  await page.getByLabel("Gambar per halaman").selectOption("2");
  await expect(page.getByText(/3 gambar · urutan atas ke bawah/)).toContainText(
    "2/halaman",
  );
  await expect(page.getByText(/2 halaman · total input/)).toBeVisible();

  // Empat per halaman menghasilkan satu halaman untuk tiga gambar.
  await page.getByLabel("Gambar per halaman").selectOption("4");
  await expect(page.getByText(/1 halaman · total input/)).toBeVisible();
  await page.getByLabel("Gambar per halaman").selectOption("2");

  await page.getByRole("button", { name: "Buat PDF" }).click();
  await expect(page.getByText("PDF siap diunduh", { exact: true })).toBeVisible({
    timeout: 30_000,
  });

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: "Unduh PDF" }).click();
  const download = await downloadPromise;
  const bytes = await readFile((await download.path()) as string);
  const pdf = await PDFDocument.load(bytes);
  expect(pdf.getPageCount()).toBe(2);
  expect(await embeddedImageSizes(bytes)).toEqual([
    { width: 8, height: 4 },
    { width: 4, height: 8 },
    { width: 8, height: 4 },
  ]);

  // Ukuran mengikuti gambar tidak mendukung beberapa gambar per halaman.
  await page.getByLabel("Ukuran halaman").selectOption("fit");
  await expect(page.getByLabel("Gambar per halaman")).toHaveValue("1");
  await expect(page.getByLabel("Gambar per halaman")).toBeDisabled();
  await expect(page.getByRole("link", { name: "Unduh PDF" })).toHaveCount(0);
});

test("CSP enforced mengizinkan Firebase Emulator dan workspace tanpa pelanggaran", async ({
  page,
  request,
}) => {
  for (const path of ["/masuk", "/tools/ruang"]) {
    const res = await request.get(path);
    expect(res.status()).toBe(200);
    const headers = res.headers();
    const csp = headers["content-security-policy"];
    expect(headers["content-security-policy-report-only"]).toBeUndefined();
    expect(csp).toMatch(
      /script-src 'self' 'nonce-[A-Za-z0-9+/=]+' 'strict-dynamic' 'wasm-unsafe-eval'/,
    );
    expect(csp).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    expect(csp).not.toContain("'unsafe-eval'");
    expect(csp).toContain("http://127.0.0.1:9099");
    expect(csp).toContain("http://127.0.0.1:8080");
    expect(csp).toContain("ws://127.0.0.1:8080");
  }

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

  const violations: Array<{ path: string; directive: string; blocked: string }> = [];
  for (const path of ["/masuk", "/tools/ruang"]) {
    await page.goto(path, { waitUntil: "domcontentloaded", timeout: 15_000 });
    await page.waitForTimeout(700);
    const found = await page.evaluate(
      () =>
        (
          window as typeof window & {
            __cspViolations?: Array<{ directive: string; blocked: string }>;
          }
        ).__cspViolations ?? [],
    );
    violations.push(...found.map((item) => ({ path, ...item })));
  }

  expect(violations).toEqual([]);
});

test("PDF Composer memilih semua, memutar, dan menghapus banyak gambar", async ({
  page,
}) => {
  await page.goto("/tools/image-to-pdf");
  await expect(page.getByRole("heading", { name: "Gambar ke PDF" })).toBeVisible();

  const first = await solidImageBytes(page, {
    width: 8,
    height: 4,
    color: "#2563eb",
    type: "image/png",
  });
  const second = await solidImageBytes(page, {
    width: 4,
    height: 8,
    color: "#16a34a",
    type: "image/png",
  });
  await page.locator('input[type="file"]').setInputFiles([
    { name: "satu.png", mimeType: "image/png", buffer: first },
    { name: "dua.png", mimeType: "image/png", buffer: second },
  ]);
  await expect(page.getByText(/2 gambar · urutan atas ke bawah/)).toBeVisible();

  const rows = page.locator('ul[aria-label="Daftar gambar"] li');
  await expect(rows).toHaveCount(2);

  // Fallback keyboard: turunkan urutan gambar pertama.
  await page.getByRole("button", { name: "Turunkan urutan" }).first().click();
  await expect(rows.nth(0)).toContainText("dua.png");
  await expect(rows.nth(1)).toContainText("satu.png");

  // Urutan visual harus sama dengan urutan gambar di PDF akhir.
  await page.getByRole("button", { name: "Buat PDF" }).click();
  await expect(page.getByText("PDF siap diunduh", { exact: true })).toBeVisible({
    timeout: 30_000,
  });
  const orderDownloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: "Unduh PDF" }).click();
  const orderDownload = await orderDownloadPromise;
  const orderBytes = await readFile((await orderDownload.path()) as string);
  expect(await embeddedImageSizes(orderBytes)).toEqual([
    { width: 4, height: 8 },
    { width: 8, height: 4 },
  ]);

  await page.getByRole("button", { name: "Pilih semua" }).click();
  await expect(page.getByText("2 dipilih")).toBeVisible();
  await page.getByRole("button", { name: "Putar terpilih 90°" }).click();
  await expect(page.getByText(/rotasi 90°/)).toHaveCount(2);

  await page.getByRole("button", { name: "Hapus terpilih" }).click();
  await expect(rows).toHaveCount(0);
  await expect(page.getByText(/gambar · urutan atas ke bawah/)).toHaveCount(0);
});
