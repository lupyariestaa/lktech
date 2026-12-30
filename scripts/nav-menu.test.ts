import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildNavMenu,
  isActiveHref,
  isExactHref,
  isNavChildActive,
  isNavItemActive,
} from "../src/lib/nav.ts";

/**
 * Uji logika navigasi (murni). Jalankan: `npm run test:nav-menu`
 *
 * Penjaga agar menu bertingkat tetap konsisten: setiap `children` minimal 2
 * item, href unik per level, deteksi rute aktif benar, dan tautan pintas
 * (FAQ) tidak menandai menu lain aktif.
 */

const SERVICES = [
  { slug: "pembuatan-website", title: "Pembuatan Website", tagline: "Cepat & siap konversi." },
  { slug: "aplikasi-mobile", title: "Aplikasi Mobile", tagline: "Android & iOS mulus." },
];

test("menu selalu memuat Beranda + item inti", () => {
  const menu = buildNavMenu(false, SERVICES);
  const labels = menu.map((i) => i.label);
  assert.ok(labels.includes("Beranda"));
  assert.ok(labels.includes("Layanan"));
  assert.ok(labels.includes("Tools"));
  assert.ok(labels.includes("Tentang"));
});

test("Beranda memakai anchor hanya di landing", () => {
  assert.equal(buildNavMenu(true, SERVICES)[0].href, "/#beranda");
  assert.equal(buildNavMenu(false, SERVICES)[0].href, "/");
});

test("sub-menu Layanan mengikuti daftar SERVICES + tautan 'Semua'", () => {
  const layanan = buildNavMenu(false, SERVICES).find((i) => i.label === "Layanan");
  assert.ok(layanan?.children, "Layanan harus punya children");
  assert.equal(layanan.children.length, SERVICES.length + 1);
  // Tautan ke halaman induk lebih dulu, lalu tiap layanan.
  assert.equal(layanan.children[0].href, "/layanan");
  assert.equal(layanan.children[0].label, "Semua Layanan");
  assert.equal(layanan.children[1].href, "/layanan/pembuatan-website");
  assert.equal(layanan.children.at(-1)?.href, "/layanan/aplikasi-mobile");
});

test("label anak unik (tanpa 'Semua' ganda di mobile)", () => {
  for (const item of buildNavMenu(true, SERVICES)) {
    if (!item.children) continue;
    const labels = item.children.map((c) => c.label);
    assert.equal(new Set(labels).size, labels.length, `${item.label} label duplikat`);
  }
});

test("setiap children punya >=2 item & href unik", () => {
  for (const item of buildNavMenu(true, SERVICES)) {
    if (!item.children) continue;
    assert.ok(item.children.length >= 2, `${item.label} butuh >=2 anak`);
    const hrefs = item.children.map((c) => c.href);
    assert.equal(new Set(hrefs).size, hrefs.length, `${item.label} href duplikat`);
  }
});

test("isActiveHref: rute & sub-rute", () => {
  assert.equal(isActiveHref("/layanan/pembuatan-website", "/layanan"), true);
  assert.equal(isActiveHref("/layanan", "/layanan"), true);
  assert.equal(isActiveHref("/produk", "/layanan"), false);
  assert.equal(isActiveHref("/", "/"), true);
  assert.equal(isActiveHref("/tentang", "/"), false);
  assert.equal(isActiveHref("/harga", "/harga"), true);
  assert.equal(isActiveHref("/", "/#harga"), true);
});

test("isExactHref: hanya path persis (hash/query diabaikan)", () => {
  assert.equal(isExactHref("/layanan", "/layanan"), true);
  assert.equal(isExactHref("/layanan/pembuatan-website", "/layanan"), false);
  assert.equal(isExactHref("/", "/#beranda"), true);
  assert.equal(isExactHref("/promo", "/harga?ref=nav"), false);
});

test("FAQ bertanda matchActive: false (tautan pintas)", () => {
  const landing = buildNavMenu(true, SERVICES);
  const inner = buildNavMenu(false, SERVICES);
  const faqLanding = landing
    .find((i) => i.label === "Harga")
    ?.children?.find((c) => c.label === "FAQ");
  const faqInner = inner
    .find((i) => i.label === "Harga")
    ?.children?.find((c) => c.label === "FAQ");
  assert.ok(faqLanding && faqInner);
  assert.equal(faqLanding.href, "/#faq");
  assert.equal(faqInner.href, "/kontak");
  assert.equal(faqLanding.matchActive, false);
  assert.equal(faqInner.matchActive, false);
  assert.equal(isNavChildActive("/", faqLanding), false);
  assert.equal(isNavChildActive("/kontak", faqInner), false);
});

test("active state: homepage hanya Beranda (bukan Harga)", () => {
  const menu = buildNavMenu(true, SERVICES);
  const active = menu.filter((item) => isNavItemActive("/", item)).map((i) => i.label);
  assert.deepEqual(active, ["Beranda"]);
});

test("active state: /kontak tidak menandai Harga", () => {
  const menu = buildNavMenu(false, SERVICES);
  const active = menu.filter((item) => isNavItemActive("/kontak", item)).map((i) => i.label);
  assert.deepEqual(active, []);
});

test("active state: Layanan aktif untuk rute turunan", () => {
  const menu = buildNavMenu(false, SERVICES);
  const active = menu
    .filter((item) => isNavItemActive("/layanan/pembuatan-website", item))
    .map((i) => i.label);
  assert.deepEqual(active, ["Layanan"]);
});

test("active state: Harga aktif di /promo + anak Promo & Kupon", () => {
  const menu = buildNavMenu(false, SERVICES);
  const harga = menu.find((item) => item.label === "Harga");
  assert.ok(harga?.children);
  assert.equal(isNavItemActive("/promo", harga), true);
  const promo = harga.children.find((c) => c.label === "Promo & Kupon");
  assert.ok(promo);
  assert.equal(isNavChildActive("/promo", promo), true);
  assert.equal(isNavChildActive("/harga", promo), false);
});

test("active state: Tools aktif di rute turunan /tools/panduan", () => {
  const menu = buildNavMenu(false, SERVICES);
  const tools = menu.find((item) => item.label === "Tools");
  assert.ok(tools);
  assert.equal(isNavItemActive("/tools/panduan", tools), true);
});
