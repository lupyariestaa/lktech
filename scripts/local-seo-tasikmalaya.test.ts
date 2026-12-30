import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  LOCAL_SEO_UPDATED,
  PRIORITY_LOCAL_PAGES,
  getPriorityLocalPage,
  getServiceCityLinkLabel,
  isPriorityLocalPage,
  type PriorityLocalPage,
} from "../src/lib/local-seo-tasikmalaya.ts";
import {
  buildFaqPage,
  buildLocalServiceNode,
  parseBusinessAddress,
} from "../src/lib/structured-data-pure.ts";
import { toGa4Event } from "../src/lib/analytics-pure.ts";

/**
 * Uji konten prioritas SEO lokal "Jasa Pembuatan Website Tasikmalaya" +
 * builder JSON-LD lokal, alamat bisnis, wiring sitemap/internal link, dan
 * sanitasi penerusan event GA4.
 * Jalankan: `npm run test:local-seo`
 */

const ROOT = resolve(import.meta.dirname, "..");
const read = (rel: string) => readFileSync(resolve(ROOT, rel), "utf8");

function collectStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (value && typeof value === "object") {
    return Object.values(value).flatMap(collectStrings);
  }
  return [];
}

const page = getPriorityLocalPage("pembuatan-website", "tasikmalaya")!;

test("konten prioritas hanya untuk pembuatan-website × tasikmalaya", () => {
  assert.ok(page);
  assert.equal(PRIORITY_LOCAL_PAGES.length, 1);
  assert.equal(page.path, "/layanan/pembuatan-website/tasikmalaya");
  assert.equal(isPriorityLocalPage("pembuatan-website", "tasikmalaya"), true);
  assert.equal(isPriorityLocalPage("pembuatan-website", "bandung"), false);
  assert.equal(isPriorityLocalPage("tidak-ada", "tasikmalaya"), false);
  assert.equal(getPriorityLocalPage("pembuatan-website", "jakarta"), undefined);
});

test("kata kunci utama ada di title, H1, dan meta description", () => {
  const keyword = "jasa pembuatan website tasikmalaya";
  assert.equal(page.metaTitle, "Jasa Pembuatan Website Tasikmalaya");
  assert.equal(page.h1, "Jasa Pembuatan Website Tasikmalaya");
  assert.equal(`${page.h1Prefix} ${page.h1Highlight}`, page.h1);
  assert.ok(page.metaTitle.toLowerCase().includes(keyword));
  assert.ok(page.h1.toLowerCase().includes(keyword));
  assert.ok(page.metaDescription.toLowerCase().includes("website tasikmalaya"));
  assert.ok(page.metaTitle.length <= 60, "title terlalu panjang");
  assert.ok(
    page.metaDescription.length >= 120 && page.metaDescription.length <= 160,
    `meta description ${page.metaDescription.length} karakter (harus 120–160)`,
  );
});

test("kedalaman konten & FAQ lokal", () => {
  const text = collectStrings(page).join(" ");
  const words = text.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 800, `konten hanya ${words} kata (min 800)`);
  assert.ok(page.faqs.length >= 8 && page.faqs.length <= 10);
  assert.ok(page.needs.items.length >= 4);
  assert.ok(page.websiteTypes.items.length >= 5);
  assert.ok(page.reasons.items.length >= 4);
  assert.ok(page.process.steps.length >= 4);
  assert.ok(text.includes("Padakembang"));
  assert.ok(text.includes("Kota Tasikmalaya"));
  assert.ok(text.includes("Kabupaten Tasikmalaya"));
  assert.ok(/remote/i.test(text));
});

test("tanpa klaim palsu, jaminan peringkat, atau klaim wilayah berlebih", () => {
  const text = collectStrings(page).join(" ");
  const forbidden: Array<[RegExp, string]> = [
    [/\bISO\b/i, "sertifikasi ISO"],
    [/\bSLA\b/i, "SLA"],
    [/99\.9\s*%/, "angka 99.9%"],
    [/\b24\s*\/\s*7\b/i, "24/7"],
    [/\b250\s*\+/, "250+ klien"],
    [/\bnomor\s*1\b/i, "nomor 1"],
    [/dijamin\s+(peringkat|ranking|posisi)/i, "jaminan peringkat"],
    [/berpengalaman\s+\d+\s+tahun/i, "klaim pengalaman bertahun-tahun"],
    [/ratusan\s+klien/i, "ratusan klien"],
    [/Priangan\s+Timur/i, "klaim Priangan Timur"],
  ];
  for (const [re, label] of forbidden) {
    assert.equal(re.test(text), false, `klaim terlarang ditemukan: ${label}`);
  }
});

test("FAQPage JSON-LD sesuai FAQ yang tampil", () => {
  const node = buildFaqPage(page.faqs);
  assert.ok(node);
  assert.equal(node?.["@type"], "FAQPage");
  const entities = node?.mainEntity as Array<Record<string, unknown>>;
  assert.equal(entities.length, page.faqs.length);
  assert.equal(entities[0].name, page.faqs[0].question);
  assert.equal(
    (entities[0].acceptedAnswer as Record<string, unknown>).text,
    page.faqs[0].answer,
  );
});

test("Service JSON-LD lokal: tanpa review/rating, provider @id & katalog paket", () => {
  const url = "https://lktech.id/layanan/pembuatan-website/tasikmalaya";
  const node = buildLocalServiceNode({
    name: page.h1,
    description: page.heroDescription,
    serviceType: "Pembuatan Website",
    url,
    providerName: "LKTech",
    providerUrl: "https://lktech.id",
    providerId: "https://lktech.id/#organization",
    areaName: "Tasikmalaya",
    areaRegion: "Jawa Barat",
    packages: [
      { name: "Basic", suitedFor: "UMKM" },
      { name: "Profesional", suitedFor: "Bisnis berkembang" },
    ],
  });

  assert.equal(node["@type"], "Service");
  assert.equal(node["@id"], `${url}#service`);
  assert.equal(node.name, "Jasa Pembuatan Website Tasikmalaya");
  assert.deepEqual(node.provider, { "@id": "https://lktech.id/#organization" });
  const area = node.areaServed as Record<string, unknown>;
  assert.equal(area["@type"], "City");
  assert.equal(area.name, "Tasikmalaya");
  assert.equal((area.address as Record<string, unknown>).addressRegion, "Jawa Barat");

  const catalog = node.hasOfferCatalog as Record<string, unknown>;
  assert.equal((catalog.itemListElement as unknown[]).length, 2);
  const serialized = JSON.stringify(node);
  assert.equal(serialized.includes("aggregateRating"), false);
  assert.equal(serialized.includes('"review"'), false);
});

test("buildLocalServiceNode: fallback provider tanpa @id & katalog kosong", () => {
  const node = buildLocalServiceNode({
    name: "Jasa X",
    description: "Deskripsi",
    serviceType: "X",
    url: "https://lktech.id/x",
    providerName: "LKTech",
    providerUrl: "https://lktech.id",
    areaName: "Tasikmalaya",
    areaRegion: "Jawa Barat",
  });
  const provider = node.provider as Record<string, unknown>;
  assert.equal(provider["@type"], "Organization");
  assert.equal(provider.name, "LKTech");
  assert.equal("hasOfferCatalog" in node, false);
});

test("parseBusinessAddress: lokalitas & provinsi tidak tertukar", () => {
  assert.deepEqual(parseBusinessAddress("Padakembang, Tasikmalaya, Jawa Barat"), {
    addressLocality: "Padakembang",
    addressRegion: "Jawa Barat",
    addressCountry: "ID",
  });
  assert.deepEqual(parseBusinessAddress("Tasikmalaya, Jawa Barat"), {
    addressLocality: "Tasikmalaya",
    addressRegion: "Jawa Barat",
    addressCountry: "ID",
  });
  assert.deepEqual(parseBusinessAddress("Tasikmalaya"), {
    addressLocality: "Tasikmalaya",
    addressCountry: "ID",
  });
});

test("label tautan internal: halaman prioritas memakai exact keyword", () => {
  assert.equal(
    getServiceCityLinkLabel("pembuatan-website", "tasikmalaya", "Pembuatan Website", "Tasikmalaya"),
    "Jasa Pembuatan Website Tasikmalaya",
  );
  assert.equal(
    getServiceCityLinkLabel("pembuatan-website", "bandung", "Pembuatan Website", "Bandung"),
    "Pembuatan Website di Bandung",
  );
});

test("tanggal konten & wiring sitemap", () => {
  assert.match(LOCAL_SEO_UPDATED, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(page.updatedAt, LOCAL_SEO_UPDATED);
  const sitemap = read("src/app/sitemap.ts");
  assert.ok(sitemap.includes("getPriorityLocalPage"));
  assert.ok(sitemap.includes("priority: priority ? 0.8 : 0.6"));
  assert.ok(sitemap.includes("toDate(priority.updatedAt, stable)"));
});

test("wiring halaman prioritas & tautan internal kontekstual", () => {
  const target = read("src/app/layanan/[slug]/[kota]/page.tsx");
  assert.ok(target.includes("PriorityLocalSections"));
  assert.ok(target.includes("buildLocalServiceNode"));
  assert.ok(target.includes("providerId: `${SITE.url}/#organization`"));
  assert.ok(target.includes("faqLd = buildFaqPage(priority?.faqs ?? loc.localFaqs)"));

  const layanan = read("src/app/layanan/[slug]/page.tsx");
  assert.ok(layanan.includes("getServiceCityLinkLabel"));

  for (const file of ["src/app/tentang/page.tsx", "src/app/kontak/page.tsx"]) {
    const src = read(file);
    assert.ok(src.includes("/layanan/pembuatan-website/tasikmalaya"), `${file} tanpa tautan`);
    assert.ok(src.includes("Jasa Pembuatan Website Tasikmalaya"), `${file} tanpa anchor`);
  }
});

test("toGa4Event: hanya event & properti allowlist yang diteruskan", () => {
  const wa = toGa4Event("whatsapp_click", {
    location: "layanan-kota-pembuatan-website-tasikmalaya",
    label: "Pembuatan Website",
  });
  assert.deepEqual(wa, {
    name: "whatsapp_click",
    params: {
      location: "layanan-kota-pembuatan-website-tasikmalaya",
      label: "Pembuatan Website",
    },
  });

  const lead = toGa4Event("lead_submitted", { service: "website" });
  assert.deepEqual(lead, { name: "lead_submitted", params: { service: "website" } });

  assert.deepEqual(
    toGa4Event("package_click", { service: "website", package: "profesional" }),
    { name: "package_click", params: { service: "website", package: "profesional" } },
  );
  assert.deepEqual(
    toGa4Event("cta_click", { location: "hero", target: "/harga", slug: null }),
    { name: "cta_click", params: { location: "hero", target: "/harga" } },
  );

  // Event di luar allowlist tidak diteruskan.
  assert.equal(toGa4Event("scroll_depth", { percent: 50 }), null);
  assert.equal(toGa4Event("add_to_cart", { slug: "x", qty: 1 }), null);
});

test("toGa4Event: membuang PII & properti asing", () => {
  const evt = toGa4Event("whatsapp_click", {
    location: "budi@example.com",
    label: "+62 812-3456-7890",
    email: "budi@example.com",
    message: "rahasia",
    phone: "081234567890",
  });
  assert.deepEqual(evt, { name: "whatsapp_click", params: {} });

  const extra = toGa4Event("lead_submitted", {
    service: "Pembuatan Website",
    email: "a@b.co",
    pesan: "halo",
    count: 3,
    ok: true,
    bad: Number.NaN,
  });
  assert.deepEqual(extra, { name: "lead_submitted", params: { service: "Pembuatan Website" } });

  const long = toGa4Event("cta_click", { location: "x".repeat(200), target: "  /harga  " });
  assert.equal((long?.params.location as string).length, 100);
  assert.equal(long?.params.target, "/harga");

  assert.deepEqual(toGa4Event("whatsapp_click"), { name: "whatsapp_click", params: {} });
  assert.equal(toGa4Event(""), null);
});

test("analytics.ts meneruskan event ke gtag dengan guard try/catch", () => {
  const src = read("src/lib/analytics.ts");
  assert.ok(src.includes("toGa4Event(name, props)"));
  assert.ok(src.includes("gtag(\"event\", gaEvent.name, gaEvent.params)"));
  assert.ok(src.includes("typeof gtag === \"function\""));
});

test("tipe konten: field wajib terisi", () => {
  const content: PriorityLocalPage = page;
  assert.ok(content.intro.paragraphs.length >= 3);
  assert.ok(content.packages.intro.length > 50);
  assert.ok(content.coverage.paragraphs.length >= 2);
  assert.ok(content.coverage.points.length >= 3);
  assert.ok(content.eyebrow.includes("Tasikmalaya"));
});
