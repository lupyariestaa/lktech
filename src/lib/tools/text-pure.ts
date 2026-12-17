/**
 * LOGIKA MURNI Formatter Teks (F2d).
 *
 * Bebas impor runtime (tanpa alias `@/`) agar diuji Node lewat
 * `--experimental-strip-types`. Semua fungsi aman untuk input liar dan tidak
 * menyentuh DOM/`navigator`.
 */

export const TEXT_LIMITS = {
  /** Batas lunak input agar UI tidak membeku pada teks sangat besar. */
  maxInputChars: 2_000_000,
} as const;

export const BASE64_LIMITS = {
  /** Batas byte UTF-8 agar encode/decode Base64 tetap ringan di browser. */
  maxBytes: 1_500_000,
} as const;

export type JsonIndent = 2 | 4 | "tab";
export type TextMode =
  | "json-pretty"
  | "json-minify"
  | "text-clean"
  | "csv-clean"
  | "url-clean"
  | "base64-encode"
  | "base64-decode";
export type LineEnding = "lf" | "crlf";
export type CsvDelimiter = "," | ";" | "\t";
export type CsvDelimiterOption = CsvDelimiter | "auto";
export type CsvRow = string[];

export const CSV_PREVIEW_LIMITS = {
  maxRows: 20,
  maxColumns: 10,
} as const;

export type TextStats = {
  chars: number;
  words: number;
  lines: number;
  bytes: number;
};

export type CsvMeta = {
  kind: "csv";
  delimiter: CsvDelimiter;
  rowCount: number;
  columnCount: number;
  previewRows: CsvRow[];
  truncatedRows: boolean;
  truncatedColumns: boolean;
};

export type UrlMeta = {
  kind: "url";
  total: number;
  unique: number;
  duplicates: number;
};

export type Base64Meta = {
  kind: "base64";
  direction: "encode" | "decode";
  inputBytes: number;
  outputBytes: number;
};

export type TransformMeta = CsvMeta | UrlMeta | Base64Meta;

export type TransformOptions = {
  mode: TextMode;
  indent?: JsonIndent;
  sortKeys?: boolean;
  lineEnding?: LineEnding;
  removeDuplicateLines?: boolean;
  csvDelimiter?: CsvDelimiterOption;
  urlNormalize?: boolean;
};

export type TransformResult =
  | { ok: true; output: string; stats: TextStats; meta?: TransformMeta }
  | { ok: false; error: string; stats: TextStats };

/** Statistik teks: jumlah karakter (code point), kata, baris, dan byte UTF-8. */
export function countTextStats(text: string): TextStats {
  const value = text ?? "";
  const chars = Array.from(value).length;
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  const lines = value.length === 0 ? 0 : value.split(/\r\n|\r|\n/).length;
  const bytes =
    typeof TextEncoder === "function"
      ? new TextEncoder().encode(value).length
      : value.length;
  return { chars, words, lines, bytes };
}

/** Nilai `space` untuk `JSON.stringify` berdasarkan pilihan indentasi. */
export function indentValue(indent: JsonIndent = 2): string | number {
  if (indent === "tab") return "\t";
  return indent === 4 ? 4 : 2;
}

/** Urutkan kunci objek secara rekursif (array tetap pada urutannya). */
export function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value && typeof value === "object") {
    const source = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(source).sort()) {
      sorted[key] = sortKeysDeep(source[key]);
    }
    return sorted;
  }
  return value;
}

/** Ubah akhir baris ke `lf` atau `crlf`. */
export function normalizeLineEndings(text: string, style: "lf" | "crlf"): string {
  const lf = (text ?? "").replace(/\r\n?/g, "\n");
  return style === "crlf" ? lf.replace(/\n/g, "\r\n") : lf;
}

/**
 * Rapikan teks biasa: samakan akhir baris ke LF, buang spasi di ujung baris,
 * dan ringkas baris kosong beruntun menjadi satu.
 */
export function cleanText(text: string): string {
  const lf = normalizeLineEndings(text ?? "", "lf");
  return lf
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/g, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^\n+|\n+$/g, "");
}

/**
 * Hapus baris duplikat, mempertahankan kemunculan pertama dan urutannya.
 * Baris kosong beruntun ikut diringkas agar hasil dedupe tetap rapi.
 */
export function dedupeLines(text: string): string {
  const seen = new Set<string>();
  return normalizeLineEndings(text ?? "", "lf")
    .split("\n")
    .filter((line) => {
      if (seen.has(line)) return false;
      seen.add(line);
      return true;
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
}

/**
 * Pesan error JSON yang aman: lokasi baris/kolom dihitung dari indeks karakter
 * bila engine menyertakannya, tanpa menggemakan isi masukan.
 */
export function describeJsonError(input: string, error: unknown): string {
  const message = error instanceof Error ? error.message : "";
  const positionMatch = message.match(/position\s+(\d+)/i);
  const lineColumnMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  let line: number | null = null;
  let column: number | null = null;
  if (lineColumnMatch) {
    line = Number(lineColumnMatch[1]);
    column = Number(lineColumnMatch[2]);
  } else if (positionMatch) {
    const index = Math.min(
      Math.max(0, Number(positionMatch[1])),
      (input ?? "").length,
    );
    const before = (input ?? "").slice(0, index);
    const lines = before.split(/\r\n|\r|\n/);
    line = lines.length;
    column = lines[lines.length - 1].length + 1;
  }
  if (
    line !== null &&
    column !== null &&
    Number.isFinite(line) &&
    Number.isFinite(column) &&
    line >= 1 &&
    column >= 1
  ) {
    return `JSON tidak valid di baris ${line}, kolom ${column}. Periksa koma, kutip, atau kurung di sekitarnya.`;
  }
  return "JSON tidak valid. Periksa koma, kutip, atau kurung yang hilang.";
}

/**
 * Deteksi delimiter CSV dari record pertama di luar kutip. Fallback koma.
 */
export function detectCsvDelimiter(text: string): CsvDelimiter {
  const value = (text ?? "").replace(/^\uFEFF/, "");
  const counts: Record<CsvDelimiter, number> = { ",": 0, ";": 0, "\t": 0 };
  let inQuotes = false;
  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    if (inQuotes) {
      if (char === '"') {
        if (value[index + 1] === '"') index += 1;
        else inQuotes = false;
      }
      continue;
    }
    if (char === '"') {
      inQuotes = true;
      continue;
    }
    if (char === "\n" || char === "\r") break;
    if (char === "," || char === ";" || char === "\t") counts[char] += 1;
  }
  if (counts[","] > 0 && counts[","] >= counts[";"] && counts[","] >= counts["\t"]) {
    return ",";
  }
  if (counts[";"] > 0 && counts[";"] >= counts["\t"]) return ";";
  if (counts["\t"] > 0) return "\t";
  return ",";
}

export type CsvParseResult =
  | { ok: true; rows: CsvRow[]; rowCount: number; columnCount: number }
  | { ok: false; error: string };

/**
 * Parser CSV ketat: delimiter dan kutip divalidasi, kutip ganda di dalam sel
 * di-unescape, baris baru di dalam kutip dipertahankan. Isi sel tidak diubah.
 */
export function parseCsv(text: string, delimiter: CsvDelimiter = ","): CsvParseResult {
  const source = (text ?? "").replace(/^\uFEFF/, "");
  if (source.length === 0) {
    return { ok: true, rows: [], rowCount: 0, columnCount: 0 };
  }
  if (delimiter !== "," && delimiter !== ";" && delimiter !== "\t") {
    return { ok: false, error: "Delimiter CSV tidak didukung." };
  }

  const rows: CsvRow[] = [];
  let row: CsvRow = [];
  let field = "";
  let inQuotes = false;
  let quoteClosed = false;
  let quoteStartLine = 1;
  let line = 1;
  let endedWithNewline = false;
  let index = 0;

  const pushField = () => {
    row.push(field);
    field = "";
    quoteClosed = false;
  };
  const pushRow = () => {
    pushField();
    rows.push(row);
    row = [];
  };
  const consumeNewline = (char: string) => {
    if (char === "\r" && source[index + 1] === "\n") index += 2;
    else index += 1;
  };

  while (index < source.length) {
    const char = source[index];

    if (inQuotes) {
      if (char === '"') {
        if (source[index + 1] === '"') {
          field += '"';
          index += 2;
          continue;
        }
        inQuotes = false;
        quoteClosed = true;
        index += 1;
        continue;
      }
      if (char === "\r" || char === "\n") {
        const next = char === "\r" && source[index + 1] === "\n" ? "\r\n" : char;
        field += next;
        index += next.length;
        line += 1;
        continue;
      }
      field += char;
      index += 1;
      continue;
    }

    if (quoteClosed) {
      if (char === delimiter) {
        pushField();
        endedWithNewline = false;
        index += 1;
        continue;
      }
      if (char === "\r" || char === "\n") {
        consumeNewline(char);
        pushRow();
        line += 1;
        endedWithNewline = true;
        continue;
      }
      return {
        ok: false,
        error: `CSV tidak valid di baris ${line}: karakter setelah kutip penutup tidak diizinkan.`,
      };
    }

    if (char === '"') {
      if (field.length === 0) {
        inQuotes = true;
        quoteStartLine = line;
        index += 1;
        continue;
      }
      return {
        ok: false,
        error: `CSV tidak valid di baris ${line}: kutip di tengah sel harus diawali kutip pembuka.`,
      };
    }
    if (char === delimiter) {
      pushField();
      endedWithNewline = false;
      index += 1;
      continue;
    }
    if (char === "\r" || char === "\n") {
      consumeNewline(char);
      pushRow();
      line += 1;
      endedWithNewline = true;
      continue;
    }
    field += char;
    endedWithNewline = false;
    index += 1;
  }

  if (inQuotes) {
    return {
      ok: false,
      error: `CSV tidak valid: kutip yang dimulai di baris ${quoteStartLine} tidak ditutup.`,
    };
  }
  if (!endedWithNewline) pushRow();

  const rowCount = rows.length;
  const columnCount = rows.reduce(
    (max, current) => Math.max(max, current.length),
    0,
  );
  return { ok: true, rows, rowCount, columnCount };
}

/** Kutip satu sel CSV hanya bila diperlukan agar isinya tidak berubah. */
export function escapeCsvCell(cell: string, delimiter: CsvDelimiter = ","): string {
  const value = cell ?? "";
  const needsQuote =
    value.includes(delimiter) ||
    value.includes('"') ||
    value.includes("\r") ||
    value.includes("\n") ||
    /^\s|\s$/.test(value);
  if (!needsQuote) return value;
  return `"${value.replace(/"/g, '""')}"`;
}

/** Serialisasi baris CSV dengan gaya kutip kanonik dan akhir baris pilihan. */
export function formatCsv(
  rows: CsvRow[],
  delimiter: CsvDelimiter = ",",
  lineEnding: LineEnding = "lf",
): string {
  const eol = lineEnding === "crlf" ? "\r\n" : "\n";
  return rows
    .map((row) => row.map((cell) => escapeCsvCell(cell, delimiter)).join(delimiter))
    .join(eol);
}

const URL_LIST_MAX_ERRORS = 5;

/**
 * Rapikan daftar URL: trim, abaikan baris kosong, validasi http/https,
 * deduplikasi, dan normalisasi host/protokol opsional. Tidak pernah fetch.
 */
export function transformUrlList(
  input: string,
  options: { normalize?: boolean; lineEnding?: LineEnding } = {},
):
  | { ok: true; output: string; stats: TextStats; meta: UrlMeta }
  | { ok: false; error: string; stats: TextStats } {
  const value = input ?? "";
  const inputStats = countTextStats(value);
  const lines = normalizeLineEndings(value, "lf").split("\n");
  const invalidLines: number[] = [];
  const candidates: string[] = [];

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) return;
    try {
      const parsed = new URL(line);
      if (
        (parsed.protocol !== "http:" && parsed.protocol !== "https:") ||
        parsed.hostname.length === 0
      ) {
        invalidLines.push(index + 1);
        return;
      }
      candidates.push(options.normalize ? parsed.href : line);
    } catch {
      invalidLines.push(index + 1);
    }
  });

  if (invalidLines.length > 0) {
    const listed = invalidLines.slice(0, URL_LIST_MAX_ERRORS).join(", ");
    const rest = invalidLines.length - URL_LIST_MAX_ERRORS;
    const suffix = rest > 0 ? `, dan ${rest} baris lain` : "";
    return {
      ok: false,
      error: `URL tidak valid di baris ${listed}${suffix}. Gunakan alamat http:// atau https:// lengkap.`,
      stats: inputStats,
    };
  }
  if (candidates.length === 0) {
    return { ok: false, error: "Tidak ada URL untuk diproses.", stats: inputStats };
  }

  const seen = new Set<string>();
  const unique: string[] = [];
  let duplicates = 0;
  for (const candidate of candidates) {
    if (seen.has(candidate)) {
      duplicates += 1;
      continue;
    }
    seen.add(candidate);
    unique.push(candidate);
  }
  const output = unique.join(options.lineEnding === "crlf" ? "\r\n" : "\n");
  return {
    ok: true,
    output,
    stats: countTextStats(output),
    meta: {
      kind: "url",
      total: candidates.length,
      unique: unique.length,
      duplicates,
    },
  };
}

const BASE64_ALPHABET = /^[A-Za-z0-9+/]*={0,2}$/;
const BASE64_CHUNK_SIZE = 0x8000;

function bytesToBinaryString(bytes: Uint8Array): string {
  let binary = "";
  for (let index = 0; index < bytes.length; index += BASE64_CHUNK_SIZE) {
    binary += String.fromCharCode(
      ...bytes.subarray(index, index + BASE64_CHUNK_SIZE),
    );
  }
  return binary;
}

export type Base64Result =
  | { ok: true; output: string; inputBytes: number; outputBytes: number }
  | { ok: false; error: string };

/** Encode teks UTF-8 ke Base64 standar (bukan enkripsi). */
export function encodeBase64Text(input: string): Base64Result {
  const value = input ?? "";
  if (value.length === 0) {
    return { ok: false, error: "Tidak ada teks untuk di-encode." };
  }
  const bytes = new TextEncoder().encode(value);
  if (bytes.length > BASE64_LIMITS.maxBytes) {
    return {
      ok: false,
      error: `Teks terlalu besar untuk Base64 (${bytes.length.toLocaleString("id-ID")} byte; maks ${BASE64_LIMITS.maxBytes.toLocaleString("id-ID")} byte).`,
    };
  }
  const output = btoa(bytesToBinaryString(bytes));
  return {
    ok: true,
    output,
    inputBytes: bytes.length,
    outputBytes: output.length,
  };
}

/**
 * Decode Base64 standar menjadi teks UTF-8. Spasi/baris baru diabaikan,
 * alfabet/padding divalidasi, dan byte hasil wajib UTF-8 valid.
 */
export function decodeBase64Text(input: string): Base64Result {
  const cleaned = (input ?? "").replace(/\s+/g, "");
  if (cleaned.length === 0) {
    return { ok: false, error: "Tidak ada Base64 untuk di-decode." };
  }
  if (cleaned.length > TEXT_LIMITS.maxInputChars) {
    return {
      ok: false,
      error: `Base64 terlalu panjang (maks ${TEXT_LIMITS.maxInputChars.toLocaleString("id-ID")} karakter).`,
    };
  }
  if (!BASE64_ALPHABET.test(cleaned)) {
    return {
      ok: false,
      error:
        "Base64 tidak valid: gunakan hanya huruf, angka, +, /, dan padding = di akhir.",
    };
  }
  if (cleaned.length % 4 !== 0) {
    return {
      ok: false,
      error: "Base64 tidak valid: panjang data harus kelipatan 4 karakter.",
    };
  }
  let binary: string;
  try {
    binary = atob(cleaned);
  } catch {
    return { ok: false, error: "Base64 tidak valid." };
  }
  if (btoa(binary) !== cleaned) {
    return {
      ok: false,
      error: "Base64 tidak valid: padding atau bit akhir tidak sesuai.",
    };
  }
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  if (bytes.length > BASE64_LIMITS.maxBytes) {
    return {
      ok: false,
      error: `Hasil decode melebihi batas ${BASE64_LIMITS.maxBytes.toLocaleString("id-ID")} byte.`,
    };
  }
  let output: string;
  try {
    output = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return { ok: false, error: "Hasil decode bukan teks UTF-8 yang valid." };
  }
  return {
    ok: true,
    output,
    inputBytes: cleaned.length,
    outputBytes: bytes.length,
  };
}

/**
 * Transformasi teks sesuai mode.
 * - `json-pretty`: validasi JSON lalu cetak rapi.
 * - `json-minify`: validasi JSON lalu cetak satu baris.
 * - `text-clean`: rapikan spasi/baris tanpa parsing.
 * - `csv-clean`: parse/validasi CSV lalu serialisasi ulang; isi sel tetap.
 * - `url-clean`: validasi, deduplikasi, dan normalisasi daftar URL lokal.
 * - `base64-encode`: encode teks UTF-8 ke Base64 standar.
 * - `base64-decode`: decode Base64 standar ke teks UTF-8 ketat.
 */
export function transformText(
  input: string,
  options: TransformOptions,
): TransformResult {
  const value = input ?? "";
  const inputStats = countTextStats(value);

  if (inputStats.chars > TEXT_LIMITS.maxInputChars) {
    return {
      ok: false,
      error: `Teks terlalu besar (${inputStats.chars.toLocaleString("id-ID")} karakter; maks ${TEXT_LIMITS.maxInputChars.toLocaleString("id-ID")}).`,
      stats: inputStats,
    };
  }

  if (options.mode === "text-clean") {
    let output = cleanText(value);
    if (options.removeDuplicateLines) output = dedupeLines(output);
    output = normalizeLineEndings(output, options.lineEnding ?? "lf");
    return { ok: true, output, stats: countTextStats(output) };
  }

  if (options.mode === "csv-clean") {
    const delimiter =
      !options.csvDelimiter || options.csvDelimiter === "auto"
        ? detectCsvDelimiter(value)
        : options.csvDelimiter;
    const parsed = parseCsv(value, delimiter);
    if (!parsed.ok) {
      return { ok: false, error: parsed.error, stats: inputStats };
    }
    const output = formatCsv(parsed.rows, delimiter, options.lineEnding ?? "lf");
    const previewRows = parsed.rows
      .slice(0, CSV_PREVIEW_LIMITS.maxRows)
      .map((row) => row.slice(0, CSV_PREVIEW_LIMITS.maxColumns));
    return {
      ok: true,
      output,
      stats: countTextStats(output),
      meta: {
        kind: "csv",
        delimiter,
        rowCount: parsed.rowCount,
        columnCount: parsed.columnCount,
        previewRows,
        truncatedRows: parsed.rowCount > CSV_PREVIEW_LIMITS.maxRows,
        truncatedColumns: parsed.columnCount > CSV_PREVIEW_LIMITS.maxColumns,
      },
    };
  }

  if (options.mode === "url-clean") {
    const result = transformUrlList(value, {
      normalize: options.urlNormalize,
      lineEnding: options.lineEnding,
    });
    if (!result.ok) return result;
    return {
      ok: true,
      output: result.output,
      stats: result.stats,
      meta: result.meta,
    };
  }

  if (options.mode === "base64-encode" || options.mode === "base64-decode") {
    const direction = options.mode === "base64-encode" ? "encode" : "decode";
    const result =
      direction === "encode"
        ? encodeBase64Text(value)
        : decodeBase64Text(value);
    if (!result.ok) {
      return { ok: false, error: result.error, stats: inputStats };
    }
    return {
      ok: true,
      output: result.output,
      stats: countTextStats(result.output),
      meta: {
        kind: "base64",
        direction,
        inputBytes: result.inputBytes,
        outputBytes: result.outputBytes,
      },
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch (error) {
    return {
      ok: false,
      error: describeJsonError(value, error),
      stats: inputStats,
    };
  }

  const prepared = options.sortKeys ? sortKeysDeep(parsed) : parsed;
  const output =
    options.mode === "json-minify"
      ? JSON.stringify(prepared)
      : JSON.stringify(prepared, null, indentValue(options.indent));

  return { ok: true, output, stats: countTextStats(output) };
}
