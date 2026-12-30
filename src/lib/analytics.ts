"use client";

import { track } from "@vercel/analytics";
import { toGa4Event, type AnalyticsProps } from "@/lib/analytics-pure";

/**
 * Pelacakan event konversi terpusat (Vercel Web Analytics).
 *
 * Tujuan: mengukur aksi bernilai bisnis â€” klik WhatsApp, submit lead/order,
 * tambah ke keranjang, checkout â€” tanpa mengirim data pribadi pengguna.
 *
 * Prinsip:
 * - **Aman & tahan gagal**: pembungkus `trackEvent` tidak pernah melempar
 *   error (analytics tak boleh merusak UX). Bila diblokir/SSR â†’ no-op.
 * - **Tanpa PII**: properti hanya berisi tipe/label/nilai non-sensitif
 *   (mis. nama layanan, jumlah, total) â€” TANPA nama/email/telepon/isi pesan.
 * - Nama event memakai gaya `snake_case` yang ringkas & konsisten.
 */

/** Properti yang diizinkan pada event (primitif â€” sesuai batas Vercel). */
type EventProps = AnalyticsProps;

type GtagFn = (...args: unknown[]) => void;

/**
 * Kirim satu event analitik. Aman dipanggil di mana saja (client).
 * Tidak melakukan apa pun di server atau bila API gagal.
 *
 * Event selalu dikirim ke Vercel Web Analytics. Bila GA4 sudah termuat
 * (`window.gtag` tersedia), event konversi terpilih (allowlist) diteruskan
 * dengan properti yang sudah disanitasi — tanpa PII. Catatan: karena skrip
 * GA4 dimuat `lazyOnload`, event yang terjadi sebelum gtag siap tidak
 * diteruskan (Vercel tetap mencatat).
 */
export function trackEvent(name: string, props?: EventProps): void {
  if (typeof window === "undefined") return;
  try {
    track(name, props);
  } catch {
    /* analytics tidak boleh mengganggu aplikasi */
  }
  try {
    const gaEvent = toGa4Event(name, props);
    const gtag = (window as Window & { gtag?: GtagFn }).gtag;
    if (gaEvent && typeof gtag === "function") {
      gtag("event", gaEvent.name, gaEvent.params);
    }
  } catch {
    /* penerusan GA4 tidak boleh mengganggu aplikasi */
  }
}

/* -------------------------------------------------------------------------- */
/* Event terketik â€” satu tempat untuk nama & properti agar konsisten.          */
/* -------------------------------------------------------------------------- */

/**
 * Klik tautan/CTA WhatsApp (sumber konversi utama LKTech).
 * @param location Konteks tempat klik (mis. "navbar", "pricing", "layanan-detail").
 * @param label    Label opsional (mis. nama layanan/paket).
 */
export function trackWhatsAppClick(location: string, label?: string): void {
  trackEvent("whatsapp_click", { location, label: label ?? null });
}

/** Lead (form kontak) berhasil tersimpan. */
export function trackLeadSubmitted(service?: string): void {
  trackEvent("lead_submitted", { service: service ?? null });
}

/** Form kontak jatuh ke fallback WhatsApp (penyimpanan gagal). */
export function trackLeadFallback(service?: string): void {
  trackEvent("lead_fallback_whatsapp", { service: service ?? null });
}

/** Tambah produk ke keranjang. */
export function trackAddToCart(props: {
  slug: string;
  name?: string;
  qty: number;
  price?: number;
}): void {
  trackEvent("add_to_cart", {
    slug: props.slug,
    name: props.name ?? null,
    qty: props.qty,
    price: props.price ?? null,
  });
}

/** Checkout (kirim pesanan ke WhatsApp) berhasil. */
export function trackCheckout(props: { items: number; total: number }): void {
  trackEvent("checkout", { items: props.items, total: props.total });
}

/** Buka salah satu paket layanan (klik CTA paket). */
export function trackPackageClick(service: string, pkg: string): void {
  trackEvent("package_click", { service, package: pkg });
}

/**
 * Klik CTA navigasi bernilai konversi di beranda (FASE H7) â€” mis. "Lihat semua
 * produk/layanan/proyek/paket". Tanpa PII: hanya konteks + tujuan.
 * @param location Konteks tempat CTA (mis. "produk-section", "services", "hero").
 * @param target   Tujuan tautan (mis. "/produk", "/layanan", "#layanan").
 */
export function trackCtaClick(location: string, target: string): void {
  trackEvent("cta_click", { location, target });
}

/**
 * Kedalaman scroll beranda (FASE H7) â€” dipicu sekali per milestone (25/50/75/100).
 * Berguna mengukur seberapa jauh pengunjung membaca sebelum berkonversi.
 * @param percent Milestone kedalaman (25, 50, 75, 100).
 */
export function trackScrollDepth(percent: number): void {
  trackEvent("scroll_depth", { percent });
}

/** Pembayaran online dimulai (pembeli diarahkan ke halaman bayar â€” FASE P0/P6). */
export function trackPaymentInitiated(props: {
  orderId?: string;
  total: number;
  provider?: string;
}): void {
  trackEvent("payment_initiated", {
    order: props.orderId ?? null,
    total: props.total,
    provider: props.provider ?? null,
  });
}

/**
 * Pemulihan keranjang terbengkalai (FASE P5/P6): checkout berhasil pada sesi
 * yang datang dari email pengingat (`?ref=reminder`).
 */
export function trackAbandonedRecovered(props: {
  items: number;
  total: number;
  source?: string;
}): void {
  trackEvent("cart_abandoned_recovered", {
    items: props.items,
    total: props.total,
    source: props.source ?? "email_reminder",
  });
}

/* -------------------------------------------------------------------------- */
/* Blog (B8.1). Tanpa PII: hanya slug, kategori, dan konteks tampilan.         */
/* -------------------------------------------------------------------------- */

/** Artikel dibuka (dicatat sekali per tampilan halaman detail). */
export function trackArticleView(props: { slug: string; category: string; readingTime?: number }): void {
  trackEvent("article_view", {
    slug: props.slug,
    category: props.category,
    reading_time: props.readingTime ?? null,
  });
}

/** Artikel dibagikan (WhatsApp atau salin tautan). */
export function trackArticleShare(props: { slug: string; method: "whatsapp" | "copy" }): void {
  trackEvent("article_share", { slug: props.slug, method: props.method });
}

/** Klik artikel terkait / sidebar blog. */
export function trackRelatedClick(props: { from: string; to: string; placement: string }): void {
  trackEvent("related_click", { from: props.from, to: props.to, placement: props.placement });
}

/** Klik CTA di halaman blog (WhatsApp, layanan, newsletter). */
export function trackBlogCta(props: { slug: string; cta: string }): void {
  trackEvent("cta_click", { location: "blog", target: props.cta, slug: props.slug });
}

/* -------------------------------------------------------------------------- */
/* Kupon (C3). Tanpa PII: hanya kode & angka (bukan email/uid).                 */
/* -------------------------------------------------------------------------- */

/** Kode kupon dilihat (widget keranjang tampil / halaman promo dibuka). */
export function trackCouponView(props: { code?: string; placement: string }): void {
  trackEvent("coupon_view", { code: props.code ?? null, placement: props.placement });
}

/** Kode kupon berhasil diterapkan. */
export function trackCouponApplySuccess(props: {
  code: string;
  discount: number;
  auto?: boolean;
}): void {
  trackEvent("coupon_apply_success", {
    code: props.code,
    discount: props.discount,
    auto: props.auto ?? false,
  });
}

/** Percobaan memakai kode kupon gagal. */
export function trackCouponApplyFail(props: { code?: string; reason?: string }): void {
  trackEvent("coupon_apply_fail", {
    code: props.code ?? null,
    reason: props.reason ?? null,
  });
}

/** Kode kupon dilepas/dicabut. */
export function trackCouponRemoved(props: { code: string; auto?: boolean }): void {
  trackEvent("coupon_removed", { code: props.code, auto: props.auto ?? false });
}

/** Saran "kode terbaik" diterapkan otomatis (C3). */
export function trackCouponAutopick(props: { code: string; discount: number }): void {
  trackEvent("coupon_autopick", { code: props.code, discount: props.discount });
}

/* -------------------------------------------------------------------------- */
/* LKTech Tools — event produk (tanpa PII: hanya slug, kategori, konteks).      */
/* -------------------------------------------------------------------------- */

export type ToolsEventSource =
  | "landing"
  | "intent"
  | "ruang"
  | "dashboard"
  | "sidebar"
  | "recent"
  | "related"
  | "guide"
  | "workspace";

/** Klik CTA menuju ruang/tool. */
export function trackToolsCta(props: {
  location: string;
  auth: "in" | "out";
  target: string;
}): void {
  trackEvent("tools_cta_click", {
    location: props.location,
    auth: props.auth,
    target: props.target,
  });
}

/** Klik pintu masuk berbasis kebutuhan. */
export function trackToolsIntent(props: { tool: string; intent: string }): void {
  trackEvent("tools_intent_click", {
    tool: props.tool,
    intent: props.intent,
  });
}

/** Interaksi demo mini (warna/teks). */
export function trackToolsDemo(props: {
  demo: "color" | "text";
  action: "open" | "copy" | "format";
}): void {
  trackEvent("tools_demo_interact", {
    demo: props.demo,
    action: props.action,
  });
}

/** Filter/pencarian katalog. Query mentah TIDAK dikirim. */
export function trackToolsCatalogFilter(props: {
  category: string;
  hasQuery: boolean;
  resultCount: number;
}): void {
  trackEvent("tools_catalog_filter", {
    category: props.category,
    has_query: props.hasQuery,
    result_count: props.resultCount,
  });
}

/** Workspace tool benar-benar berhasil dimuat (bukan sekadar klik tautan). */
export function trackToolsToolOpen(props: {
  tool: string;
}): void {
  trackEvent("tools_tool_open", {
    tool: props.tool,
  });
}

/** Intent navigasi menuju tool, tercatat di klik link. */
export function trackToolsToolOpenIntent(props: {
  tool: string;
  source: Exclude<ToolsEventSource, "workspace">;
}): void {
  trackEvent("tools_tool_open_intent", {
    tool: props.tool,
    source: props.source,
  });
}

/** Proses tool berhasil (tanpa nama/ukuran berkas). */
export function trackToolsToolSuccess(props: {
  tool: string;
  durationBucket: "<5s" | "5-30s" | ">30s";
}): void {
  trackEvent("tools_tool_success", {
    tool: props.tool,
    duration_bucket: props.durationBucket,
  });
}

/** Proses tool gagal (hanya kode aman, bukan pesan provider/berkas). */
export function trackToolsToolError(props: {
  tool: string;
  code: string;
}): void {
  trackEvent("tools_tool_error", {
    tool: props.tool,
    code: props.code,
  });
}

/** Favorit ditambah/dihapus (lokal). */
export function trackToolsFavoriteToggle(props: {
  tool: string;
  action: "add" | "remove";
}): void {
  trackEvent("tools_favorite_toggle", {
    tool: props.tool,
    action: props.action,
  });
}

/** Tool dibuka dari daftar recent. */
export function trackToolsRecentOpen(props: { tool: string }): void {
  trackEvent("tools_recent_open", { tool: props.tool });
}

/** Aksi pada empty state katalog. */
export function trackToolsEmptyStateAction(props: {
  action: "reset" | "request";
}): void {
  trackEvent("tools_empty_state_action", { action: props.action });
}

/** Feedback singkat di landing. */
export function trackToolsFeedback(props: { helpful: boolean }): void {
  trackEvent("tools_feedback", { helpful: props.helpful });
}
