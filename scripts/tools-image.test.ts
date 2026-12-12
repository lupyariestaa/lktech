import { test } from "node:test";
import assert from "node:assert/strict";
// @ts-expect-error Node strip-types runner needs explicit extension.
import {
  IMAGE_LIMITS,
  OUTPUT_RATIOS,
  PDF_CELL_GAP,
  PDF_PAGE_PRESETS,
  buildOutputName,
  clampQuality,
  computeCanvasSize,
  computeFitGeometry,
  computeTargetSize,
  estimatePdfSizeRange,
  fitImageOnPage,
  formatBytes,
  hexToRgbUnit,
  isAcceptedImageType,
  isPdfSignature,
  isValidHexColor,
  normalizePdfRotation,
  pageSizeForImage,
  parseOutputRatio,
  pdfCellRect,
  pdfGrid,
  pdfPageCount,
  readableTextColor,
  reorderById,
  resolvePageSize,
  rotateSize,
  sanitizeBaseName,
  validateImageFile,
} from "../src/lib/tools/image-tool-pure.ts";

/**
 * Uji logika murni tool gambar (F2b/F2c).
 * Jalankan: `npm run test:tools-image`
 */

test("formatBytes: satuan & pembulatan gaya Indonesia", () => {
  assert.equal(formatBytes(0), "0 B");
  assert.equal(formatBytes(512), "512 B");
  assert.equal(formatBytes(1536), "1,5 KB");
  assert.equal(formatBytes(15 * 1024 * 1024), "15 MB");
  assert.equal(formatBytes(Number.NaN), "0 B");
  assert.equal(formatBytes(-10), "0 B");
});

test("clampQuality: batas 0.1–1 & default aman", () => {
  assert.equal(clampQuality(0.05), IMAGE_LIMITS.minQuality);
  assert.equal(clampQuality(2), 1);
  assert.equal(clampQuality(0.75), 0.75);
  assert.equal(clampQuality(Number.NaN), 0.8);
});

test("isAcceptedImageType: tipe didukung saja", () => {
  assert.equal(isAcceptedImageType("image/png"), true);
  assert.equal(isAcceptedImageType("image/jpeg"), true);
  assert.equal(isAcceptedImageType("application/pdf"), false);
  assert.equal(isAcceptedImageType(""), false);
});

test("validateImageFile: kosong/terlalu besar/tipe salah", () => {
  assert.deepEqual(validateImageFile({ size: 0, type: "image/png" }), {
    ok: false,
    reason: "Berkas kosong atau tidak dapat dibaca.",
  });

  const big = validateImageFile({ size: 20 * 1024 * 1024, type: "image/png" });
  assert.equal(big.ok, false);
  if (!big.ok) assert.match(big.reason, /melebihi batas 15 MB/);

  const pdf = validateImageFile({ size: 1000, type: "application/pdf" });
  assert.equal(pdf.ok, false);

  assert.deepEqual(validateImageFile({ size: 1000, type: "image/png" }), { ok: true });
  // Batas kustom dihormati.
  assert.equal(
    validateImageFile({ size: 2000, type: "image/jpeg" }, { maxBytes: 1000 }).ok,
    false,
  );
});

test("sanitizeBaseName: buang ekstensi & karakter berbahaya", () => {
  assert.equal(sanitizeBaseName("foto liburan.png"), "foto-liburan");
  assert.equal(sanitizeBaseName("a/b\\c:d*e?f.png"), "a-b-c-d-e-f");
  assert.equal(sanitizeBaseName("...hidden..."), "hidden");
  assert.equal(sanitizeBaseName("   "), "gambar");
  assert.equal(sanitizeBaseName("", "fallback"), "fallback");
});

test("buildOutputName: gabung nama & ekstensi", () => {
  assert.equal(buildOutputName("KTP depan.JPG", "webp"), "KTP-depan.webp");
  assert.equal(buildOutputName("", "pdf", "dokumen"), "dokumen.pdf");
});

test("computeTargetSize: tidak membesarkan, hanya membatasi", () => {
  assert.deepEqual(computeTargetSize(800, 600, 4096), {
    width: 800,
    height: 600,
    scaled: false,
  });
  assert.deepEqual(computeTargetSize(8000, 4000, 4096), {
    width: 4096,
    height: 2048,
    scaled: true,
  });
  // Sisi terpanjang = tinggi (portrait).
  assert.deepEqual(computeTargetSize(2000, 8000, 4000), {
    width: 1000,
    height: 4000,
    scaled: true,
  });
  // Input liar tetap aman.
  assert.deepEqual(computeTargetSize(0, 0, 4096), { width: 1, height: 1, scaled: false });
  assert.deepEqual(computeTargetSize(100, 100, 0), { width: 100, height: 100, scaled: false });
});

test("fitImageOnPage: contain + pusat", () => {
  const fit = fitImageOnPage(1000, 500, 600, 800, 0);
  // Skala dibatasi lebar: 600/1000 = 0.6 → tinggi 300.
  assert.equal(fit.scale, 0.6);
  assert.equal(fit.width, 600);
  assert.equal(fit.height, 300);
  assert.equal(fit.x, 0);
  assert.equal(fit.y, 250);

  const withMargin = fitImageOnPage(600, 600, 600, 600, 30);
  assert.equal(withMargin.width, 540);
  assert.equal(withMargin.height, 540);
  assert.equal(withMargin.x, 30);
  assert.equal(withMargin.y, 30);
});

test("pageSizeForImage & preset halaman", () => {
  assert.deepEqual(pageSizeForImage(1200, 900), { width: 1200, height: 900 });
  assert.deepEqual(pageSizeForImage(0, Number.NaN), { width: 1, height: 1 });
  assert.equal(PDF_PAGE_PRESETS.a4.width, 595.28);
  assert.equal(PDF_PAGE_PRESETS.letter.height, 792);
  assert.equal(PDF_PAGE_PRESETS.legal.width, 612);
  assert.equal(PDF_PAGE_PRESETS.legal.height, 1008);
});

test("resolvePageSize: potret, lanskap, dan otomatis mengikuti gambar", () => {
  assert.deepEqual(resolvePageSize(PDF_PAGE_PRESETS.a4, "portrait", 1600, 800), {
    width: 595.28,
    height: 841.89,
  });
  assert.deepEqual(resolvePageSize(PDF_PAGE_PRESETS.a4, "landscape", 800, 1600), {
    width: 841.89,
    height: 595.28,
  });
  assert.deepEqual(resolvePageSize(PDF_PAGE_PRESETS.legal, "auto", 1600, 800), {
    width: 1008,
    height: 612,
  });
  assert.deepEqual(resolvePageSize(PDF_PAGE_PRESETS.legal, "auto", 800, 1600), {
    width: 612,
    height: 1008,
  });
});

test("normalizePdfRotation & rotateSize: kelipatan 90 dan tukar dimensi", () => {
  assert.equal(normalizePdfRotation(-90), 270);
  assert.equal(normalizePdfRotation(450), 90);
  assert.equal(normalizePdfRotation(Number.NaN), 0);
  assert.deepEqual(rotateSize(1600, 900, 90), { width: 900, height: 1600 });
  assert.deepEqual(rotateSize(1600, 900, 180), { width: 1600, height: 900 });
  assert.deepEqual(rotateSize(1600, 900, 270), { width: 900, height: 1600 });
});

test("PDF cover: kanvas mengikuti rasio konten dan crop di tengah", () => {
  const box = computeCanvasSize(1600, 800, 4096, 1);
  assert.deepEqual(box, { width: 800, height: 800 });
  const geo = computeFitGeometry(1600, 800, box.width, box.height, "cover");
  assert.equal(geo.sw, 800);
  assert.equal(geo.sh, 800);
  assert.equal(geo.sx, 400);
  assert.equal(geo.sy, 0);
  assert.equal(geo.dw, 800);
  assert.equal(geo.dh, 800);
});

test("hexToRgbUnit & readableTextColor: latar halaman", () => {
  assert.deepEqual(hexToRgbUnit("#ff0000"), { r: 1, g: 0, b: 0 });
  assert.deepEqual(hexToRgbUnit("#fff"), { r: 1, g: 1, b: 1 });
  assert.deepEqual(hexToRgbUnit("#2563eb"), {
    r: 0x25 / 255,
    g: 0x63 / 255,
    b: 0xeb / 255,
  });
  assert.equal(hexToRgbUnit("merah"), null);
  assert.equal(readableTextColor("#ffffff"), "#0f172a");
  assert.equal(readableTextColor("#111827"), "#ffffff");
  assert.equal(readableTextColor("#2563eb"), "#ffffff");
});

test("isPdfSignature: wajib diawali %PDF-", () => {
  assert.equal(isPdfSignature(new TextEncoder().encode("%PDF-1.7\n")), true);
  assert.equal(isPdfSignature(new TextEncoder().encode("PK\u0003\u0004")), false);
  assert.equal(isPdfSignature(new Uint8Array([0x25, 0x50])), false);
});

test("reorderById: memindahkan item ke posisi target tanpa mutasi", () => {
  const items = [{ id: "a" }, { id: "b" }, { id: "c" }];
  assert.deepEqual(
    reorderById(items, "a", "c").map((item) => item.id),
    ["b", "c", "a"],
  );
  assert.deepEqual(
    reorderById(items, "c", "a").map((item) => item.id),
    ["c", "a", "b"],
  );
  assert.deepEqual(
    reorderById(items, "tidak-ada", "a").map((item) => item.id),
    ["a", "b", "c"],
  );
  assert.deepEqual(
    items.map((item) => item.id),
    ["a", "b", "c"],
  );
});

test("pdfGrid: 2 gambar menyesuaikan orientasi halaman, 4 selalu 2x2", () => {
  assert.deepEqual(pdfGrid(1, 595, 842), { columns: 1, rows: 1 });
  assert.deepEqual(pdfGrid(2, 595, 842), { columns: 1, rows: 2 });
  assert.deepEqual(pdfGrid(2, 1008, 612), { columns: 2, rows: 1 });
  assert.deepEqual(pdfGrid(2, 612, 612), { columns: 1, rows: 2 });
  assert.deepEqual(pdfGrid(4, 595, 842), { columns: 2, rows: 2 });
  assert.deepEqual(pdfGrid(4, 1008, 612), { columns: 2, rows: 2 });
});

test("pdfPageCount: pembulatan kelompok gambar dan sampul", () => {
  assert.equal(pdfPageCount(0, 1, false), 0);
  assert.equal(pdfPageCount(0, 1, true), 0);
  assert.equal(pdfPageCount(1, 1, false), 1);
  assert.equal(pdfPageCount(2, 2, false), 1);
  assert.equal(pdfPageCount(3, 2, false), 2);
  assert.equal(pdfPageCount(3, 2, true), 3);
  assert.equal(pdfPageCount(5, 4, false), 2);
  assert.equal(pdfPageCount(8, 4, true), 3);
});

test("estimatePdfSizeRange: rentang kasar berdasarkan input & halaman", () => {
  assert.deepEqual(estimatePdfSizeRange([], 0), { min: 0, max: 0 });

  const estimate = estimatePdfSizeRange(
    [
      { bytes: 1_000_000, type: "image/jpeg" },
      { bytes: 1_000_000, type: "image/png" },
    ],
    1,
  );
  assert.equal(estimate.min, 1_202_048); // 800k + 400k + 2k
  assert.equal(estimate.max, 4_708_192); // 2,2M + 2,5M + 8k
  assert.ok(estimate.max > estimate.min);

  const clamped = estimatePdfSizeRange(
    [{ bytes: Number.NaN, type: "image/png" }],
    0,
  );
  assert.deepEqual(clamped, { min: 1024, max: 1024 });
});

test("pdfCellRect: grid tanpa tumpang tindih dan menghormati margin/gap", () => {
  const verticalTop = pdfCellRect(595, 842, 24, 1, 2, 0);
  const verticalBottom = pdfCellRect(595, 842, 24, 1, 2, 1);
  assert.equal(verticalTop.x, 24);
  assert.equal(verticalTop.width, 547); // 595 - 2×24
  assert.equal(verticalTop.height, 391); // (842 - 48 - 12) / 2
  assert.equal(verticalTop.y, 427); // 842 - 24 - 391
  assert.equal(verticalBottom.y, 24);
  assert.equal(
    verticalTop.y - (verticalBottom.y + verticalBottom.height),
    PDF_CELL_GAP,
  );

  const left = pdfCellRect(1008, 612, 24, 2, 1, 0);
  const right = pdfCellRect(1008, 612, 24, 2, 1, 1);
  assert.equal(left.width, 474); // (1008 - 48 - 12) / 2
  assert.equal(left.height, 564); // 612 - 48
  assert.equal(left.y, 24);
  assert.equal(right.x, 510); // 24 + 474 + 12
  assert.equal(right.x - (left.x + left.width), PDF_CELL_GAP);

  const grid = pdfCellRect(595, 842, 24, 2, 2, 3);
  assert.equal(grid.x, 303.5); // 24 + (547 - 12) / 2 + 12
  assert.equal(grid.y, 24);
});

test("computeFitGeometry: contain tidak upscale, posisi center", () => {
  // 400×200 → kanvas 800×400 (2× lebih besar) → contain, skala max 1 → gambar tetap 400×200, center
  const c = computeFitGeometry(400, 200, 800, 400, "contain");
  assert.equal(c.canvasW, 800);
  assert.equal(c.canvasH, 400);
  assert.equal(c.sw, 400); // seluruh sumber
  assert.equal(c.sh, 200);
  assert.equal(c.dw, 400); // tidak di-upscale
  assert.equal(c.dh, 200);
  assert.equal(c.dx, 200); // (800-400)/2
  assert.equal(c.dy, 100); // (400-200)/2
});

test("computeFitGeometry: contain downscale mempertahankan rasio", () => {
  // 1600×800 → kanvas 800×400 → scale 0.5 → 800×400 centered
  const c = computeFitGeometry(1600, 800, 800, 400, "contain");
  assert.equal(c.dw, 800);
  assert.equal(c.dh, 400);
  assert.equal(c.dx, 0);
  assert.equal(c.dy, 0);
});

test("computeFitGeometry: cover crops center", () => {
  // 1600×800 → kanvas 400×400
  // scale = min(1600/400, 800/400) = min(4, 2) = 2
  // sw = 400*2 = 800, sh = 400*2 = 800
  // sx = (1600-800)/2 = 400, sy = (800-800)/2 = 0
  const c = computeFitGeometry(1600, 800, 400, 400, "cover");
  assert.equal(c.canvasW, 400);
  assert.equal(c.canvasH, 400);
  assert.equal(c.sw, 800);
  assert.equal(c.sh, 800);
  assert.equal(c.sx, 400);
  assert.equal(c.sy, 0);
  assert.equal(c.dx, 0);
  assert.equal(c.dy, 0);
});

test("computeCanvasSize: tanpa ratio sama dengan computeTargetSize", () => {
  const a = computeCanvasSize(1600, 800, 1024);
  const b = computeTargetSize(1600, 800, 1024);
  assert.deepEqual(a, { width: b.width, height: b.height });
});

test("computeCanvasSize: rasio target tidak pernah melebihi sumber", () => {
  // Sumber lanskap 1600×800 (2:1) → kotak 16:9 dibatasi tinggi.
  const wide = computeCanvasSize(1600, 800, 4096, 16 / 9);
  assert.equal(wide.height, 800);
  assert.equal(wide.width, Math.round(800 * (16 / 9)));

  // Sumber yang sama → kotak 1:1 dibatasi tinggi.
  const square = computeCanvasSize(1600, 800, 4096, 1);
  assert.deepEqual(square, { width: 800, height: 800 });

  // Sumber potret 800×1600 → kotak 16:9 dibatasi lebar.
  const portrait = computeCanvasSize(800, 1600, 4096, 16 / 9);
  assert.equal(portrait.width, 800);
  assert.equal(portrait.height, Math.round(800 / (16 / 9)));
});

test("computeCanvasSize: rasio tetap menghormati maxDim", () => {
  const size = computeCanvasSize(4000, 3000, 1024, 1);
  assert.equal(Math.max(size.width, size.height), 1024);
  assert.equal(size.width, size.height);
});

test("OUTPUT_RATIOS & parseOutputRatio: hanya pilihan dikenal yang dipakai", () => {
  assert.equal(parseOutputRatio("original"), undefined);
  assert.equal(parseOutputRatio("1:1"), 1);
  assert.equal(parseOutputRatio("16:9"), 16 / 9);
  assert.equal(parseOutputRatio("tidak-ada"), undefined);
  assert.equal(OUTPUT_RATIOS[0].value, "original");
  assert.ok(OUTPUT_RATIOS.every((option) => option.ratio >= 0));
});

test("isValidHexColor: format valid & tidak valid", () => {
  assert.equal(isValidHexColor("#fff"), true);
  assert.equal(isValidHexColor("#ffffff"), true);
  assert.equal(isValidHexColor("#FFFFFF"), true);
  assert.equal(isValidHexColor("#ffffffff"), true);
  assert.equal(isValidHexColor("#ffff"), true);
  assert.equal(isValidHexColor("ffffff"), false);
  assert.equal(isValidHexColor("#gg0000"), false);
  assert.equal(isValidHexColor(""), false);
});
