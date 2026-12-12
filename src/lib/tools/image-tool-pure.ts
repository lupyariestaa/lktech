/**
 * LOGIKA MURNI tool gambar: Gambar ke WebP (F2b) & Gambar ke PDF (F2c).
 *
 * Bebas impor runtime (tanpa alias `@/`) agar diuji Node lewat
 * `--experimental-strip-types`. Fungsi di sini tidak menyentuh DOM — dekode
 * & kanvas dilakukan di komponen klien; modul ini hanya menghitung validasi,
 * ukuran, nama berkas, dan geometri halaman PDF.
 */

/** Batas operasional tool gambar (jujur & dapat diubah di satu tempat). */
export const IMAGE_LIMITS = {
  /** Ukuran maksimum per berkas gambar. */
  maxFileBytes: 15 * 1024 * 1024,
  /** Jumlah maksimum gambar untuk satu PDF. */
  maxPdfImages: 20,
  /** Dimensi sisi terpanjang hasil (px). */
  maxOutputDimension: 4096,
  /** Batas sisi input sebelum browser menjalankan decoder gambar. */
  maxInputDimension: 8192,
  /** Batas piksel input sebelum browser menjalankan decoder gambar. */
  maxInputPixels: 8_000_000,
  minQuality: 0.1,
  maxQuality: 1,
} as const;

/** Tipe MIME gambar yang kami terima (validasi akhir tetap lewat decode). */
export const ACCEPTED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/bmp",
  "image/avif",
] as const;

/** Atribut `accept` untuk `<input type="file">`. */
export const IMAGE_ACCEPT_ATTR = [
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".bmp",
  ".avif",
  "image/*",
].join(",");

/** Titik (pt) per milimeter (1 mm = 72/25.4 pt). */
export const MM_TO_PT = 72 / 25.4;

/** Ukuran halaman PDF bawaan (pt), orientasi portrait. */
export const PDF_PAGE_PRESETS = {
  a4: { label: "A4", width: 595.28, height: 841.89 },
  letter: { label: "Letter", width: 612, height: 792 },
  legal: { label: "Legal", width: 612, height: 1008 },
} as const;

export type PdfPagePreset = keyof typeof PDF_PAGE_PRESETS;

/** Rotasi gambar per halaman, kelipatan 90°. */
export type PdfRotation = 0 | 90 | 180 | 270;

/** Normalisasi sudut apa pun ke 0/90/180/270. */
export function normalizePdfRotation(value: number): PdfRotation {
  if (!Number.isFinite(value)) return 0;
  const normalized = ((Math.round(value / 90) * 90) % 360 + 360) % 360;
  return normalized as PdfRotation;
}

/** Ukuran gambar setelah rotasi (90°/270° menukar lebar & tinggi). */
export function rotateSize(
  width: number,
  height: number,
  rotation: number,
): { width: number; height: number } {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  const rot = normalizePdfRotation(rotation);
  return rot === 90 || rot === 270 ? { width: h, height: w } : { width: w, height: h };
}

export type PageOrientation = "portrait" | "landscape" | "auto";

/**
 * Ukuran halaman preset sesuai orientasi. `auto` memilih lanskap bila gambar
 * lebih lebar daripada tinggi; selain itu potret.
 */
export function resolvePageSize(
  base: { width: number; height: number },
  orientation: PageOrientation,
  imageWidth: number,
  imageHeight: number,
): { width: number; height: number } {
  const portrait = {
    width: Math.min(base.width, base.height),
    height: Math.max(base.width, base.height),
  };
  const landscape =
    orientation === "landscape" ||
    (orientation === "auto" && imageWidth > imageHeight);
  return landscape
    ? { width: portrait.height, height: portrait.width }
    : portrait;
}

/** Opsi banyak gambar per halaman yang didukung PDF Composer. */
export const PDF_IMAGES_PER_PAGE_OPTIONS = [1, 2, 4] as const;
export type PdfImagesPerPage = (typeof PDF_IMAGES_PER_PAGE_OPTIONS)[number];

/** Jarak antar sel pada halaman berisi beberapa gambar (pt). */
export const PDF_CELL_GAP = 12;

/**
 * Susunan sel untuk halaman. Dua gambar memakai dua kolom pada halaman
 * lanskap dan dua baris pada halaman potret; empat gambar selalu 2×2.
 */
export function pdfGrid(
  imagesPerPage: PdfImagesPerPage,
  pageWidth: number,
  pageHeight: number,
): { columns: number; rows: number } {
  if (imagesPerPage === 2) {
    return pageWidth > pageHeight
      ? { columns: 2, rows: 1 }
      : { columns: 1, rows: 2 };
  }
  if (imagesPerPage === 4) return { columns: 2, rows: 2 };
  return { columns: 1, rows: 1 };
}

/**
 * Kotak satu sel (koordinat PDF, origin kiri-bawah) di dalam area konten.
 * Indeks sel mengalir kiri→kanan lalu atas→bawah.
 */
export function pdfCellRect(
  pageWidth: number,
  pageHeight: number,
  margin: number,
  columns: number,
  rows: number,
  index: number,
  gap: number = PDF_CELL_GAP,
): { x: number; y: number; width: number; height: number } {
  const safeColumns = Math.max(1, Math.floor(columns));
  const safeRows = Math.max(1, Math.floor(rows));
  const safeMargin = Math.max(0, margin);
  const safeGap = Math.max(0, gap);
  const gapX = safeColumns > 1 ? safeGap : 0;
  const gapY = safeRows > 1 ? safeGap : 0;
  const contentWidth = Math.max(0, pageWidth - safeMargin * 2);
  const contentHeight = Math.max(0, pageHeight - safeMargin * 2);
  const cellWidth = Math.max(
    1,
    (contentWidth - gapX * (safeColumns - 1)) / safeColumns,
  );
  const cellHeight = Math.max(
    1,
    (contentHeight - gapY * (safeRows - 1)) / safeRows,
  );
  const column = index % safeColumns;
  const row = Math.floor(index / safeColumns);
  return {
    x: safeMargin + column * (cellWidth + gapX),
    y:
      pageHeight -
      safeMargin -
      cellHeight -
      Math.max(0, Math.min(safeRows - 1, row)) * (cellHeight + gapY),
    width: cellWidth,
    height: cellHeight,
  };
}

/** Jumlah halaman konten + sampul untuk susunan tertentu. */
export function pdfPageCount(
  itemCount: number,
  imagesPerPage: PdfImagesPerPage,
  hasCover: boolean,
): number {
  const total = Math.max(0, Math.floor(itemCount));
  const contentPages = total === 0 ? 0 : Math.ceil(total / imagesPerPage);
  return contentPages + (contentPages > 0 && hasCover ? 1 : 0);
}

/**
 * Perkiraan kasar ukuran PDF sebelum dibuat. Gambar JPEG ditanam ulang sebagai
 * JPEG; format lain dirasterisasi menjadi PNG. Rasio di bawah sengaja lebar
 * karena ukuran akhir sangat bergantung pada isi gambar dan kompresi.
 */
export function estimatePdfSizeRange(
  items: ReadonlyArray<{ bytes: number; type: string }>,
  pageCount: number,
): { min: number; max: number } {
  if (items.length === 0) return { min: 0, max: 0 };
  const pages = Math.max(0, Math.floor(pageCount));
  let min = pages * 2048;
  let max = pages * 8192;
  for (const item of items) {
    const bytes = Number.isFinite(item.bytes) ? Math.max(0, item.bytes) : 0;
    const jpeg = item.type === "image/jpeg";
    min += bytes * (jpeg ? 0.8 : 0.4);
    max += bytes * (jpeg ? 2.2 : 2.5);
  }
  const roundedMin = Math.max(1024, Math.round(min));
  return {
    min: roundedMin,
    max: Math.max(roundedMin, Math.round(max)),
  };
}

/** Parse warna hex (#rgb/#rrggbb/#rgba/#rrggbbaa) ke komponen 0..1; alpha diabaikan. */
export function hexToRgbUnit(
  hex: string,
): { r: number; g: number; b: number } | null {
  if (!isValidHexColor(hex)) return null;
  let value = hex.slice(1);
  if (value.length === 3 || value.length === 4) {
    value = value
      .slice(0, 3)
      .split("")
      .map((part) => part + part)
      .join("");
  } else {
    value = value.slice(0, 6);
  }
  return {
    r: parseInt(value.slice(0, 2), 16) / 255,
    g: parseInt(value.slice(2, 4), 16) / 255,
    b: parseInt(value.slice(4, 6), 16) / 255,
  };
}

/**
 * Warna teks (nomor halaman) yang kontras terhadap latar hex. Ambang 0,18
 * luminansi linear membedakan latar terang dan gelap.
 */
export function readableTextColor(hex: string): "#0f172a" | "#ffffff" {
  const rgb = hexToRgbUnit(hex);
  if (!rgb) return "#0f172a";
  const linear = (channel: number) =>
    channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  const luminance =
    0.2126 * linear(rgb.r) +
    0.7152 * linear(rgb.g) +
    0.0722 * linear(rgb.b);
  return luminance > 0.18 ? "#0f172a" : "#ffffff";
}

/** Verifikasi signature `%PDF-` sebelum hasil ditawarkan untuk diunduh. */
export function isPdfSignature(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

/** Pindahkan item ber-ID `id` ke posisi item `targetId` (drag & drop). */
export function reorderById<T extends { id: string }>(
  items: readonly T[],
  id: string,
  targetId: string,
): T[] {
  const from = items.findIndex((item) => item.id === id);
  const to = items.findIndex((item) => item.id === targetId);
  if (from < 0 || to < 0 || from === to) return [...items];
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

// ===== Format & angka =====

/** Ubah titik desimal jadi koma (gaya angka Indonesia) tanpa ICU. */
function idNumber(n: number): string {
  return String(n).replace(".", ",");
}

/** Format ukuran byte menjadi string ringkas (mis. `1,5 MB`). */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i += 1;
  }
  const rounded = i === 0 ? Math.round(value) : Math.round(value * 10) / 10;
  return `${idNumber(rounded)} ${units[i]}`;
}

/** Batasi kualitas ke `[0.1, 1]`; non-finite → default 0.8. */
export function clampQuality(q: number): number {
  if (!Number.isFinite(q)) return 0.8;
  return Math.min(IMAGE_LIMITS.maxQuality, Math.max(IMAGE_LIMITS.minQuality, q));
}

// ===== Validasi masuk =====

export type FileMeta = { name?: string; type?: string; size?: number };
export type ValidationResult = { ok: true } | { ok: false; reason: string };

/** Validasi dimensi deklaratif sebelum decoder/canvas mengalokasikan piksel. */
export function validateImageDimensions(
  width: number,
  height: number,
  limits: {
    maxDimension?: number;
    maxPixels?: number;
  } = {},
): ValidationResult {
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1) {
    return { ok: false, reason: "Dimensi gambar tidak valid." };
  }
  const maxDimension = limits.maxDimension ?? IMAGE_LIMITS.maxInputDimension;
  const maxPixels = limits.maxPixels ?? IMAGE_LIMITS.maxInputPixels;
  if (width > maxDimension || height > maxDimension) {
    return {
      ok: false,
      reason: `Sisi gambar tidak boleh melebihi ${maxDimension.toLocaleString("id-ID")} px.`,
    };
  }
  if (width * height > maxPixels) {
    return {
      ok: false,
      reason: `Gambar melebihi batas ${formatPixels(maxPixels)} agar pemrosesan tetap stabil.`,
    };
  }
  return { ok: true };
}

function formatPixels(value: number): string {
  return value % 1_000_000 === 0 ? `${value / 1_000_000} megapiksel` : `${value} piksel`;
}

/** Apakah tipe MIME termasuk gambar yang kami dukung. */
export function isAcceptedImageType(type: string): boolean {
  return (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(type);
}

/**
 * Validasi awal berkas (tipe deklarasi + ukuran). Tipe sebenarnya tetap
 * diverifikasi lewat proses decode, jadi MIME palsu tidak akan lolos.
 */
export function validateImageFile(
  file: FileMeta,
  opts: { maxBytes?: number } = {},
): ValidationResult {
  const maxBytes = opts.maxBytes ?? IMAGE_LIMITS.maxFileBytes;
  const size = Number(file.size ?? 0);
  if (!Number.isFinite(size) || size <= 0) {
    return { ok: false, reason: "Berkas kosong atau tidak dapat dibaca." };
  }
  if (size > maxBytes) {
    return {
      ok: false,
      reason: `Ukuran ${formatBytes(size)} melebihi batas ${formatBytes(maxBytes)}.`,
    };
  }
  if (!isAcceptedImageType((file.type ?? "").toLowerCase())) {
    return {
      ok: false,
      reason: "Format tidak didukung. Gunakan PNG, JPG, WebP, GIF, BMP, atau AVIF.",
    };
  }
  return { ok: true };
}

// ===== Nama berkas =====

/** Bersihkan nama dasar berkas agar aman dipakai lintas sistem. */
export function sanitizeBaseName(name: string, fallback = "gambar"): string {
  const base = (name ?? "").replace(/\.[^./\\]+$/, "");
  const cleaned = base
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .trim();
  return cleaned.length > 0 ? cleaned.slice(0, 80) : fallback;
}

/** Nama keluaran: `<nama-dasar>.<ext>`. */
export function buildOutputName(name: string, ext: string, fallback?: string): string {
  return `${sanitizeBaseName(name, fallback)}.${ext}`;
}

// ===== Ukuran & geometri =====

export type FitMode = "contain" | "cover";

/**
 * Hitung kanvas target dan posisi gambar sumber setelah scaling.
 *
 * - `contain`: gambar muat penuh (mungkin ada ruang kosong → isi warna latar).
 * - `cover`:   kanvas penuh terisi (gambar dipotong sisi yang kelebihan).
 *
 * Tidak pernah melakukan upscale: bila gambar sudah lebih kecil dari kanvas,
 * skalanya dibatasi 1.
 *
 * Mengembalikan koordinat sumber (`sx/sy/sw/sh`) untuk drawImage 9-param serta
 * koordinat tujuan (`dx/dy/dw/dh`) pada kanvas berukuran `canvasW × canvasH`.
 */
export function computeFitGeometry(
  srcW: number,
  srcH: number,
  canvasW: number,
  canvasH: number,
  mode: FitMode,
): {
  canvasW: number;
  canvasH: number;
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  dx: number;
  dy: number;
  dw: number;
  dh: number;
} {
  const iw = Math.max(1, Math.round(srcW));
  const ih = Math.max(1, Math.round(srcH));
  const cw = Math.max(1, Math.round(canvasW));
  const ch = Math.max(1, Math.round(canvasH));

  if (mode === "cover") {
    const scale = Math.min(iw / cw, ih / ch);
    const sw = Math.round(cw * scale);
    const sh = Math.round(ch * scale);
    const sx = Math.round((iw - sw) / 2);
    const sy = Math.round((ih - sh) / 2);
    return { canvasW: cw, canvasH: ch, sx, sy, sw, sh, dx: 0, dy: 0, dw: cw, dh: ch };
  }

  // contain
  const scaleX = cw / iw;
  const scaleY = ch / ih;
  const scale = Math.min(scaleX, scaleY, 1);
  const dw = Math.max(1, Math.round(iw * scale));
  const dh = Math.max(1, Math.round(ih * scale));
  const dx = Math.round((cw - dw) / 2);
  const dy = Math.round((ch - dh) / 2);
  return { canvasW: cw, canvasH: ch, sx: 0, sy: 0, sw: iw, sh: ih, dx, dy, dw, dh };
}

/** Pilihan rasio kanvas output yang tersedia di kedua konverter WebP. */
export const OUTPUT_RATIOS = [
  { value: "original", label: "Asli (tanpa crop)", ratio: 0 },
  { value: "1:1", label: "1:1", ratio: 1 },
  { value: "4:3", label: "4:3", ratio: 4 / 3 },
  { value: "3:4", label: "3:4", ratio: 3 / 4 },
  { value: "16:9", label: "16:9", ratio: 16 / 9 },
  { value: "9:16", label: "9:16", ratio: 9 / 16 },
] as const;

export type OutputRatio = (typeof OUTPUT_RATIOS)[number]["value"];

/** Rasio numerik untuk pilihan `OutputRatio`; `undefined` = ikuti sumber. */
export function parseOutputRatio(value: string): number | undefined {
  const found = OUTPUT_RATIOS.find((option) => option.value === value);
  return found && found.ratio > 0 ? found.ratio : undefined;
}

/**
 * Hitung ukuran kanvas output berdasarkan rasio target, tanpa pernah
 * memperbesar melebihi batas sumber. Kotak rasio dipilih sebagai area
 * terbesar yang masih muat di dalam dimensi sumber, lalu dibatasi `maxDim`.
 *
 * Bila `targetRatio` tidak diberikan, hasilnya sama dengan `computeTargetSize`.
 */
export function computeCanvasSize(
  srcW: number,
  srcH: number,
  maxDim: number,
  targetRatio?: number,
): { width: number; height: number } {
  const iw = Math.max(1, Math.round(srcW));
  const ih = Math.max(1, Math.round(srcH));
  if (!Number.isFinite(targetRatio) || (targetRatio ?? 0) <= 0) {
    const r = computeTargetSize(iw, ih, maxDim);
    return { width: r.width, height: r.height };
  }

  const ratio = targetRatio as number;
  let width = iw;
  let height = ih;
  if (ratio >= iw / ih) {
    // Rasio target lebih lebar → lebar sumber menjadi batas.
    height = Math.max(1, Math.round(iw / ratio));
  } else {
    width = Math.max(1, Math.round(ih * ratio));
  }

  const longest = Math.max(width, height);
  if (Number.isFinite(maxDim) && maxDim > 0 && longest > maxDim) {
    const scale = maxDim / longest;
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));
  }
  return { width, height };
}

/** Validasi warna latar hex (#rgb, #rrggbb, #rgba, #rrggbbaa). */
export function isValidHexColor(hex: string): boolean {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(hex);
}

/** Hitung ukuran target setelah dibatasi `maxDim` pada sisi terpanjang. */
export function computeTargetSize(
  width: number,
  height: number,
  maxDim: number = IMAGE_LIMITS.maxOutputDimension,
): { width: number; height: number; scaled: boolean } {
  const w = Math.max(1, Math.round(Number.isFinite(width) ? width : 0));
  const h = Math.max(1, Math.round(Number.isFinite(height) ? height : 0));
  if (!Number.isFinite(maxDim) || maxDim <= 0) {
    return { width: w, height: h, scaled: false };
  }
  const longest = Math.max(w, h);
  if (longest <= maxDim) return { width: w, height: h, scaled: false };
  const scale = maxDim / longest;
  return {
    width: Math.max(1, Math.round(w * scale)),
    height: Math.max(1, Math.round(h * scale)),
    scaled: true,
  };
}

/**
 * Geometri penempatan gambar di halaman PDF: skala agar muat (contain) dengan
 * margin, lalu dipusatkan. Mengembalikan `width`/`height`/`x`/`y` dalam pt.
 */
export function fitImageOnPage(
  imgWidth: number,
  imgHeight: number,
  pageWidth: number,
  pageHeight: number,
  margin = 0,
): { width: number; height: number; x: number; y: number; scale: number } {
  const iw = Math.max(1, Number.isFinite(imgWidth) ? imgWidth : 1);
  const ih = Math.max(1, Number.isFinite(imgHeight) ? imgHeight : 1);
  const m = Math.max(0, Number.isFinite(margin) ? margin : 0);
  const availW = Math.max(1, pageWidth - m * 2);
  const availH = Math.max(1, pageHeight - m * 2);
  const scale = Math.min(availW / iw, availH / ih);
  const width = iw * scale;
  const height = ih * scale;
  return {
    width,
    height,
    x: (pageWidth - width) / 2,
    y: (pageHeight - height) / 2,
    scale,
  };
}

/** Halaman khusus "sesuai gambar": ukuran halaman = ukuran gambar. */
export function pageSizeForImage(
  imgWidth: number,
  imgHeight: number,
): { width: number; height: number } {
  return {
    width: Math.max(1, Number.isFinite(imgWidth) ? imgWidth : 1),
    height: Math.max(1, Number.isFinite(imgHeight) ? imgHeight : 1),
  };
}
