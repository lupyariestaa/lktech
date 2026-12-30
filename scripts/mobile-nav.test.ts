import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BOTTOM_NAV_ITEMS,
  QUICK_ACTIONS,
  isBottomNavActive,
  nextMobileChromeHidden,
  parseBottomNavEnabled,
  resolveAccountHref,
} from "../src/lib/mobile-nav.ts";

/**
 * Uji logika navigasi bawah mobile & bottom sheet Aksi Cepat (murni).
 * Jalankan: `node --experimental-strip-types --test scripts/mobile-nav.test.ts`
 */

test("item bottom nav berurutan Beranda · Layanan · Produk · Saya", () => {
  assert.deepEqual(
    BOTTOM_NAV_ITEMS.map((item) => item.label),
    ["Beranda", "Layanan", "Produk", "Saya"],
  );
  assert.deepEqual(
    BOTTOM_NAV_ITEMS.map((item) => item.href),
    ["/", "/layanan", "/produk", "/akun"],
  );
});

test("aksi cepat: 6 tautan halaman unik & deskripsi terisi", () => {
  assert.equal(QUICK_ACTIONS.length, 6);
  const hrefs = QUICK_ACTIONS.map((action) => action.href);
  assert.equal(new Set(hrefs).size, hrefs.length);
  for (const action of QUICK_ACTIONS) {
    assert.ok(action.label.length > 0);
    assert.ok(action.description.length > 0);
    assert.ok(action.href.startsWith("/"));
  }
  assert.ok(hrefs.includes("/kontak"));
  assert.ok(hrefs.includes("/harga"));
});

test("tombol Saya: login → /akun, admin → /admin, belum login → /masuk", () => {
  assert.equal(resolveAccountHref(false), "/masuk");
  assert.equal(resolveAccountHref(true), "/akun");
  assert.equal(resolveAccountHref(true, true), "/admin");
  assert.equal(resolveAccountHref(false, true), "/admin");
});

test("active state bottom nav untuk rute utama & turunan", () => {
  assert.equal(isBottomNavActive("/", "home"), true);
  assert.equal(isBottomNavActive("/tentang", "home"), false);
  assert.equal(isBottomNavActive("/layanan", "services"), true);
  assert.equal(isBottomNavActive("/layanan/pembuatan-website", "services"), true);
  assert.equal(isBottomNavActive("/produk", "products"), true);
  assert.equal(isBottomNavActive("/produk/template", "products"), true);
  assert.equal(isBottomNavActive("/akun", "account"), true);
  assert.equal(isBottomNavActive("/admin/orders", "account"), true);
  assert.equal(isBottomNavActive("/masuk", "account"), false);
});

test("preferensi bottom nav default tampil; '0'/'false' mematikan", () => {
  assert.equal(parseBottomNavEnabled(null), true);
  assert.equal(parseBottomNavEnabled(undefined), true);
  assert.equal(parseBottomNavEnabled("1"), true);
  assert.equal(parseBottomNavEnabled("0"), false);
  assert.equal(parseBottomNavEnabled("false"), false);
});

test("scroll ke bawah menyembunyikan chrome; scroll ke atas menampilkannya", () => {
  // Di dekat puncak selalu tampil.
  assert.equal(
    nextMobileChromeHidden({ lastY: 0, y: 20, hidden: true }),
    false,
  );
  // Scroll turun melewati ambang → sembunyi.
  assert.equal(
    nextMobileChromeHidden({ lastY: 100, y: 180, hidden: false }),
    true,
  );
  // Gerakan turun kecil saat sudah sembunyi → tetap sembunyi.
  assert.equal(
    nextMobileChromeHidden({ lastY: 180, y: 184, hidden: true }),
    true,
  );
  // Scroll naik sedikit → langsung muncul.
  assert.equal(
    nextMobileChromeHidden({ lastY: 184, y: 178, hidden: true }),
    false,
  );
  // Gerakan naik kecil saat tampil → tetap tampil.
  assert.equal(
    nextMobileChromeHidden({ lastY: 178, y: 175, hidden: false }),
    false,
  );
});
