import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Regresi layar loading root (`src/app/loading.tsx`).
 *
 * Layar loading dirender di luar halaman (tanpa navbar/footer), jadi harus
 * menutup penuh viewport, memakai identitas brand, dan mengumumkan status
 * yang aksesibel. Membaca berkas sebagai teks agar tak terpengaruh alias `@/`.
 */

const here = dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(join(here, rel), "utf8");

const loading = read("../src/app/loading.tsx");
const globals = read("../src/app/globals.css");

test("loading root: layar penuh bernuansa brand, bukan spinner polos", () => {
  assert.match(loading, /fixed inset-0/);
  assert.match(loading, /role="status"/);
  assert.match(loading, /aria-live="polite"/);
  assert.match(loading, /Memuat halaman…/);
  assert.match(loading, /viewBox="0 0 965 844"/);
  assert.match(loading, /animate-loader-progress/);
  assert.doesNotMatch(loading, /animate-spin/);
  assert.doesNotMatch(loading, /min-h-\[60vh\]/);
});

test("loading root: animasi progres memakai keyframes & menghormati reduced motion", () => {
  assert.match(
    globals,
    /--animate-loader-progress:\s*lk-loader-progress 1\.4s/,
  );
  assert.match(globals, /@keyframes lk-loader-progress/);
  assert.match(globals, /prefers-reduced-motion:\s*reduce/);
  assert.match(globals, /animation-duration:\s*0\.001ms !important/);
});
