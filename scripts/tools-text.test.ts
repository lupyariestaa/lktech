import { test } from "node:test";
import assert from "node:assert/strict";
// @ts-expect-error Node strip-types runner needs explicit extension.
import {
  BASE64_LIMITS,
  CSV_PREVIEW_LIMITS,
  TEXT_LIMITS,
  cleanText,
  countTextStats,
  decodeBase64Text,
  dedupeLines,
  detectCsvDelimiter,
  describeJsonError,
  encodeBase64Text,
  escapeCsvCell,
  formatCsv,
  indentValue,
  normalizeLineEndings,
  parseCsv,
  sortKeysDeep,
  transformText,
  transformUrlList,
} from "../src/lib/tools/text-pure.ts";

/**
 * Uji logika murni Formatter Teks (F2d).
 * Jalankan: `npm run test:tools-text`
 */

test("countTextStats: kosong, kata, baris, byte UTF-8", () => {
  assert.deepEqual(countTextStats(""), { chars: 0, words: 0, lines: 0, bytes: 0 });
  assert.deepEqual(countTextStats("halo dunia"), {
    chars: 10,
    words: 2,
    lines: 1,
    bytes: 10,
  });
  assert.deepEqual(countTextStats("a\nb\r\nc"), {
    chars: 6,
    words: 3,
    lines: 3,
    bytes: 6,
  });
  const accented = countTextStats("é");
  assert.equal(accented.chars, 1);
  assert.equal(accented.bytes, 2);
});

test("indentValue: 2, 4, dan tab", () => {
  assert.equal(indentValue(2), 2);
  assert.equal(indentValue(4), 4);
  assert.equal(indentValue("tab"), "\t");
  assert.equal(indentValue(undefined), 2);
});

test("sortKeysDeep: objek rekursif, array tetap", () => {
  const input = { b: 1, a: { d: 2, c: 3 }, list: [{ z: 1, y: 2 }] };
  assert.deepEqual(sortKeysDeep(input), {
    a: { c: 3, d: 2 },
    b: 1,
    list: [{ y: 2, z: 1 }],
  });
  assert.equal(sortKeysDeep(5), 5);
  assert.equal(sortKeysDeep(null), null);
});

test("normalizeLineEndings: LF <-> CRLF", () => {
  assert.equal(normalizeLineEndings("a\r\nb\rc", "lf"), "a\nb\nc");
  assert.equal(normalizeLineEndings("a\nb", "crlf"), "a\r\nb");
});

test("cleanText: buang spasi akhir & ringkas baris kosong", () => {
  assert.equal(
    cleanText("\n  halo   \n\n\n\n dunia\t\n"),
    "  halo\n\n dunia",
  );
  assert.equal(cleanText("a\r\nb"), "a\nb");
  assert.equal(cleanText(""), "");
});

test("dedupeLines: mempertahankan urutan kemunculan pertama", () => {
  assert.equal(dedupeLines("satu\r\ndua\nsatu\n\ndua\n"), "satu\ndua\n");
  assert.equal(dedupeLines(""), "");
});

test("transformText json-pretty: indentasi & validasi", () => {
  const result = transformText('{"b":1,"a":[2,3]}', { mode: "json-pretty" });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.output, '{\n  "b": 1,\n  "a": [\n    2,\n    3\n  ]\n}');
  assert.ok(result.stats.lines > 1);

  const four = transformText('{"a":1}', { mode: "json-pretty", indent: 4 });
  assert.equal(four.ok, true);
  if (four.ok) assert.equal(four.output, '{\n    "a": 1\n}');

  const tab = transformText('{"a":1}', { mode: "json-pretty", indent: "tab" });
  assert.equal(tab.ok, true);
  if (tab.ok) assert.equal(tab.output, '{\n\t"a": 1\n}');
});

test("transformText json-pretty: sortKeys", () => {
  const result = transformText('{"b":1,"a":2}', {
    mode: "json-pretty",
    sortKeys: true,
  });
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.output, '{\n  "a": 2,\n  "b": 1\n}');
});

test("transformText json-minify: satu baris", () => {
  const result = transformText('{\n  "a": 1,\n  "b": [2, 3]\n}', {
    mode: "json-minify",
  });
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.output, '{"a":1,"b":[2,3]}');
});

test("transformText: JSON tidak valid melaporkan error", () => {
  const result = transformText("{ a: 1 }", { mode: "json-pretty" });
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.error, /JSON tidak valid/);
});

test("transformText: text-clean tidak mem-parse JSON", () => {
  const result = transformText("  { a: 1 }  \n\n\n", { mode: "text-clean" });
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.output, "  { a: 1 }");
});

test("describeJsonError: lokasi baris/kolom aman tanpa menggemakan isi", () => {
  assert.equal(
    describeJsonError('{"a":1,\n"b":}', new SyntaxError("Unexpected token '}' in JSON at position 12")),
    "JSON tidak valid di baris 2, kolom 5. Periksa koma, kutip, atau kurung di sekitarnya.",
  );
  assert.equal(
    describeJsonError("abc", new SyntaxError("Expected property name in JSON at position 1 (line 1 column 2)")),
    "JSON tidak valid di baris 1, kolom 2. Periksa koma, kutip, atau kurung di sekitarnya.",
  );
  assert.equal(
    describeJsonError("rahasia", new SyntaxError("boom")),
    "JSON tidak valid. Periksa koma, kutip, atau kurung yang hilang.",
  );
  assert.doesNotMatch(
    describeJsonError("isi-rahasia", new SyntaxError("Unexpected token 'r' at position 0")),
    /rahasia/,
  );
});

test("transformText: text-clean dapat dedupe dan memilih CRLF", () => {
  const result = transformText("satu  \n\ndua\nsatu\n", {
    mode: "text-clean",
    removeDuplicateLines: true,
    lineEnding: "crlf",
  });
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.output, "satu\r\n\r\ndua");
});
test("transformText: batas input dilaporkan jujur", () => {
  const big = "a".repeat(TEXT_LIMITS.maxInputChars + 1);
  const result = transformText(big, { mode: "text-clean" });
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.error, /terlalu besar/);
});

test("detectCsvDelimiter: koma, titik koma, tab, dan kutip diabaikan", () => {
  assert.equal(detectCsvDelimiter('a,b,c\n1,2,3'), ",");
  assert.equal(detectCsvDelimiter("a;b;c\n1;2;3"), ";");
  assert.equal(detectCsvDelimiter("a\tb\tc\n1\t2\t3"), "\t");
  assert.equal(detectCsvDelimiter('"a,b";c;d\n1;2;3'), ";");
  assert.equal(detectCsvDelimiter("tanpa-delimiter"), ",");
});

test("parseCsv: kutip ganda, baris baru dalam sel, CRLF, dan BOM", () => {
  const parsed = parseCsv('\uFEFFnama,kota\r\n"Budi, S","Bandung"\r\n"Baris\nbaru","Kutip ""x"""\r\n');
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.deepEqual(parsed.rows, [
    ["nama", "kota"],
    ["Budi, S", "Bandung"],
    ["Baris\nbaru", 'Kutip "x"'],
  ]);
  assert.equal(parsed.rowCount, 3);
  assert.equal(parsed.columnCount, 2);

  const semicolon = parseCsv("a;b;c\n1;2;", ";");
  assert.equal(semicolon.ok, true);
  if (semicolon.ok) assert.deepEqual(semicolon.rows, [["a", "b", "c"], ["1", "2", ""]]);
});

test("parseCsv: menolak kutip tidak ditutup, kutip liar, dan karakter setelah kutip", () => {
  const unclosed = parseCsv('a,b\n"belum selesai,c', ",");
  assert.equal(unclosed.ok, false);
  if (!unclosed.ok) assert.match(unclosed.error, /baris 2.*tidak ditutup/);

  const stray = parseCsv('a,b\nc"d,e', ",");
  assert.equal(stray.ok, false);
  if (!stray.ok) assert.match(stray.error, /baris 2.*kutip di tengah sel/);

  const trailing = parseCsv('"a"x,b', ",");
  assert.equal(trailing.ok, false);
  if (!trailing.ok) assert.match(trailing.error, /baris 1.*setelah kutip penutup/);
});

test("escapeCsvCell & formatCsv: mengutip hanya saat perlu", () => {
  assert.equal(escapeCsvCell("biasa", ","), "biasa");
  assert.equal(escapeCsvCell("ada,koma", ","), '"ada,koma"');
  assert.equal(escapeCsvCell('kutip"x', ","), '"kutip""x"');
  assert.equal(escapeCsvCell(" spasi ", ","), '" spasi "');
  assert.equal(escapeCsvCell("baris\nbaru", ","), '"baris\nbaru"');
  assert.equal(escapeCsvCell("ada;koma", ";"), '"ada;koma"');
  assert.equal(
    formatCsv([["a", "b;c"], ['"x"', "1"]], ";", "crlf"),
    'a;"b;c"\r\n"""x""";1',
  );
});

test("transformText csv-clean: delimiter otomatis, meta, dan batas pratinjau", () => {
  const result = transformText('nama;kota\r\n"Budi; S";Bandung\r\n', {
    mode: "csv-clean",
    lineEnding: "crlf",
  });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.output, 'nama;kota\r\n"Budi; S";Bandung');
  assert.equal(result.meta?.kind, "csv");
  if (result.meta?.kind === "csv") {
    assert.equal(result.meta.delimiter, ";");
    assert.equal(result.meta.rowCount, 2);
    assert.equal(result.meta.columnCount, 2);
    assert.equal(result.meta.previewRows.length, 2);
    assert.equal(result.meta.truncatedRows, false);
  }

  const header = Array.from({ length: 25 }, (_, i) => `k${i}`).join(",");
  const row = Array.from({ length: 25 }, (_, i) => `v${i}`).join(",");
  const big = transformText(`${header}\n${row}`, { mode: "csv-clean" });
  assert.equal(big.ok, true);
  if (big.ok && big.meta?.kind === "csv") {
    assert.equal(big.meta.rowCount, 2);
    assert.equal(big.meta.columnCount, 25);
    assert.equal(big.meta.previewRows[0].length, CSV_PREVIEW_LIMITS.maxColumns);
    assert.equal(big.meta.truncatedColumns, true);
  }

  const invalid = transformText('a,b\n"x,y', { mode: "csv-clean" });
  assert.equal(invalid.ok, false);
  if (!invalid.ok) assert.match(invalid.error, /CSV tidak valid/);
});

test("transformText csv-clean: baris panjang dipotong di pratinjau", () => {
  const rows = Array.from({ length: 25 }, (_, i) => `r${i},x`).join("\n");
  const result = transformText(rows, { mode: "csv-clean" });
  assert.equal(result.ok, true);
  if (result.ok && result.meta?.kind === "csv") {
    assert.equal(result.meta.rowCount, 25);
    assert.equal(result.meta.previewRows.length, CSV_PREVIEW_LIMITS.maxRows);
    assert.equal(result.meta.truncatedRows, true);
  }
});

test("transformUrlList: trim, validasi, dedupe, dan normalisasi opsional", () => {
  const raw = " https://Example.com/a \nhttps://example.com/a\n\nhttps://example.com/b \n";
  const plain = transformText(raw, { mode: "url-clean" });
  assert.equal(plain.ok, true);
  if (plain.ok) {
    assert.equal(plain.output, "https://Example.com/a\nhttps://example.com/a\nhttps://example.com/b");
    assert.equal(plain.meta?.kind, "url");
    if (plain.meta?.kind === "url") {
      assert.deepEqual({ total: plain.meta.total, unique: plain.meta.unique, duplicates: plain.meta.duplicates }, { total: 3, unique: 3, duplicates: 0 });
    }
  }

  const normalized = transformText(
    " https://Example.com:443/a \nhttps://example.com/a\nhttp://Example.com:80\n",
    { mode: "url-clean", urlNormalize: true, lineEnding: "crlf" },
  );
  assert.equal(normalized.ok, true);
  if (normalized.ok) {
    assert.equal(normalized.output, "https://example.com/a\r\nhttp://example.com/");
    if (normalized.meta?.kind === "url") assert.equal(normalized.meta.duplicates, 1);
  }

  const invalid = transformText(
    "https://ok.test\nbukan url\n\nftp://contoh.test/file\n",
    { mode: "url-clean" },
  );
  assert.equal(invalid.ok, false);
  if (!invalid.ok) {
    assert.match(invalid.error, /baris 2, 4/);
    assert.match(invalid.error, /http:\/\/ atau https:\/\//);
    assert.doesNotMatch(invalid.error, /bukan url/);
  }

  const scheme = transformUrlList("https://ok.test\n", { normalize: false });
  assert.equal(scheme.ok, true);
  const empty = transformText("  \n \n", { mode: "url-clean" });
  assert.equal(empty.ok, false);
  if (!empty.ok) assert.match(empty.error, /Tidak ada URL/);
});

test("encodeBase64Text & decodeBase64Text: UTF-8, Unicode, dan spasi/baris baru", () => {
  const ascii = encodeBase64Text("Halo, LKTech!");
  assert.equal(ascii.ok, true);
  if (ascii.ok) {
    assert.equal(ascii.output, "SGFsbywgTEtUZWNoIQ==");
    assert.equal(ascii.inputBytes, 13);
    assert.equal(ascii.outputBytes, 20);
  }

  const unicode = "Halo 👋 é 日本";
  const encoded = encodeBase64Text(unicode);
  assert.equal(encoded.ok, true);
  if (!encoded.ok) return;
  const decoded = decodeBase64Text(encoded.output);
  assert.equal(decoded.ok, true);
  if (decoded.ok) {
    assert.equal(decoded.output, unicode);
    assert.equal(decoded.outputBytes, new TextEncoder().encode(unicode).length);
  }

  const wrapped = decodeBase64Text("SGVs\nbG8g\r\nV29ybGQ=");
  assert.equal(wrapped.ok, true);
  if (wrapped.ok) assert.equal(wrapped.output, "Hello World");

  const emoji = decodeBase64Text("8J+Riw==");
  assert.equal(emoji.ok, true);
  if (emoji.ok) assert.equal(emoji.output, "👋");
});

test("encodeBase64Text & decodeBase64Text: menolak input kosong, alfabet, padding, dan UTF-8 invalid", () => {
  const emptyEncode = encodeBase64Text("");
  assert.equal(emptyEncode.ok, false);
  if (!emptyEncode.ok) assert.match(emptyEncode.error, /Tidak ada teks/);

  const emptyDecode = decodeBase64Text("  \n ");
  assert.equal(emptyDecode.ok, false);
  if (!emptyDecode.ok) assert.match(emptyDecode.error, /Tidak ada Base64/);

  const alphabet = decodeBase64Text("bukan base64!");
  assert.equal(alphabet.ok, false);
  if (!alphabet.ok) {
    assert.match(alphabet.error, /Base64 tidak valid/);
    assert.doesNotMatch(alphabet.error, /bukan base64/);
  }

  const length = decodeBase64Text("SGVsbG8");
  assert.equal(length.ok, false);
  if (!length.ok) assert.match(length.error, /kelipatan 4/);

  const nonCanonical = decodeBase64Text("AB==");
  assert.equal(nonCanonical.ok, false);
  if (!nonCanonical.ok) assert.match(nonCanonical.error, /padding atau bit akhir/);

  const invalidUtf8 = decodeBase64Text("/w==");
  assert.equal(invalidUtf8.ok, false);
  if (!invalidUtf8.ok) assert.match(invalidUtf8.error, /UTF-8/);
});

test("transformText base64: meta byte, batas ukuran ketat, dan roundtrip", () => {
  const encoded = transformText("Halo 👋", { mode: "base64-encode" });
  assert.equal(encoded.ok, true);
  if (!encoded.ok) return;
  assert.equal(encoded.meta?.kind, "base64");
  if (encoded.meta?.kind === "base64") {
    assert.equal(encoded.meta.direction, "encode");
    assert.equal(encoded.meta.inputBytes, new TextEncoder().encode("Halo 👋").length);
    assert.equal(encoded.meta.outputBytes, encoded.output.length);
  }

  const decoded = transformText(encoded.output, { mode: "base64-decode" });
  assert.equal(decoded.ok, true);
  if (decoded.ok) {
    assert.equal(decoded.output, "Halo 👋");
    if (decoded.meta?.kind === "base64") assert.equal(decoded.meta.direction, "decode");
  }

  const huge = "a".repeat(BASE64_LIMITS.maxBytes + 1);
  const tooBig = transformText(huge, { mode: "base64-encode" });
  assert.equal(tooBig.ok, false);
  if (!tooBig.ok) assert.match(tooBig.error, /terlalu besar untuk Base64/);
});
