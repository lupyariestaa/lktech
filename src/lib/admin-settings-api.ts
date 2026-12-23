import { adminFetch } from "@/lib/admin-fetch";
import type { SeoInsight, SeoInsightConfig, SeoInsightDecision } from "@/lib/seo-insights-pure";
import type { AuditInventoryGroup, SeoAuditReport } from "@/lib/seo-audit-pure";
import type { ObservabilitySnapshot } from "@/lib/seo-observability-pure";
import type { SeoFeature } from "@/lib/seo-flags-pure";
import type {
  EmailPreviewStatus,
  EmailPreviewTemplate,
} from "@/lib/email-preview-pure";

/** Status integrasi (fase S5). Tanpa rahasia — hanya boolean/mode. */
export type IntegrationsStatus = {
  mayar: { configured: boolean; mode: string; webhookTokenSet: boolean };
  email: { configured: boolean };
  cloudinary: { configured: boolean };
  upstash: { configured: boolean };
  cron: { configured: boolean };
  download: { configured: boolean };
};

/** Ambil status integrasi. */
export async function fetchIntegrations(): Promise<IntegrationsStatus> {
  return adminFetch<IntegrationsStatus>("/api/admin/integrations");
}

/** Hasil uji koneksi satu layanan. */
export type IntegrationTestResult = {
  service: string;
  ok: boolean;
  detail?: string;
  mode?: string;
  /** F-14: putusan domain pengirim (`ready`/`test_only`/`not_found`/...). */
  verdict?: string;
};

/** Uji koneksi (ping) sebuah layanan. */
export async function testIntegration(
  service: "mayar" | "email" | "email-domain" | "cloudinary" | "upstash",
): Promise<IntegrationTestResult> {
  return adminFetch<IntegrationTestResult>("/api/admin/integrations/test", {
    method: "POST",
    body: JSON.stringify({ service }),
  });
}

/* ---- Pratinjau template email pembeli (`EM-P3`) ---- */

export type EmailPreviewResponse = {
  template: EmailPreviewTemplate;
  /** Selalu `true` — pratinjau memakai pesanan contoh, bukan data nyata. */
  sample: true;
  subject: string;
  text: string;
  html: string;
};

/**
 * Ambil pratinjau (dry-run) template email pembeli. Read-only — server hanya
 * menyusun template dari pesanan contoh & tidak mengirim email apa pun.
 */
export async function fetchEmailPreview(
  template: EmailPreviewTemplate,
  status?: EmailPreviewStatus,
): Promise<EmailPreviewResponse> {
  const params = new URLSearchParams({ template });
  if (status) params.set("status", status);
  return adminFetch<EmailPreviewResponse>(`/api/admin/email/preview?${params.toString()}`);
}

/* ---- Manajemen admin (fase S4) ---- */

export type AdminMember = {
  email: string;
  name?: string;
  isOwner: boolean;
  addedBy?: string;
  addedAtISO?: string;
};

export async function fetchAdmins(): Promise<{ admins: AdminMember[]; me: string }> {
  return adminFetch<{ admins: AdminMember[]; me: string }>("/api/admin/admins");
}

export async function addAdmin(input: {
  email: string;
  name?: string;
}): Promise<AdminMember> {
  const data = await adminFetch<{ member: AdminMember }>("/api/admin/admins", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.member;
}

export async function removeAdmin(email: string): Promise<void> {
  await adminFetch<{ ok: boolean }>(
    `/api/admin/admins?email=${encodeURIComponent(email)}`,
    { method: "DELETE" },
  );
}

/* ---- Pembayaran / Mayar (fase S5) ---- */

export type PaymentMetrics = {
  gatewayOrders: number;
  paid: number;
  pending: number;
  expired: number;
  mismatch: number;
  paidAmount: number;
  conversionRate: number;
};

export type PaymentMetricsResult = {
  metrics: PaymentMetrics;
  health: { configured: boolean; mode: string; webhookTokenSet: boolean };
  days: number;
};

export async function fetchPaymentMetrics(days = 30): Promise<PaymentMetricsResult> {
  return adminFetch<PaymentMetricsResult>(`/api/admin/payments/metrics?days=${days}`);
}

/**
 * Riwayat pengiriman webhook Mayar (diagnostik). Menampilkan apakah provider
 * mengirim event pembayaran dan apa balasan endpoint kita (mis. 401 vs ok).
 */
export type MayarWebhookDeliveryItem = {
  id: string;
  createdAt: string | null;
  updatedAt: string | null;
  nextDelivery: string | null;
  type: string;
  status: string;
  urlDestination: string;
  responsePayload: string | null;
  event?: string;
  orderId?: string;
  amount?: number;
  transactionStatus?: string;
  paymentUrl?: string;
};

export type MayarWebhookHistoryResult = {
  configured: boolean;
  mode?: string;
  apiHost?: string;
  /** Kecocokan token pada URL webhook terdaftar vs token server (null = tak ada URL). */
  tokenMatches?: boolean | null;
  /** URL webhook terdaftar dengan token disamarkan. */
  lastDestination?: string | null;
  deliveries: MayarWebhookDeliveryItem[];
  error?: string;
};

export async function fetchMayarWebhookHistory(
  limit = 15,
): Promise<MayarWebhookHistoryResult> {
  return adminFetch<MayarWebhookHistoryResult>(
    `/api/admin/payments/webhook-history?limit=${limit}`,
  );
}

/**
 * Sinkronkan URL webhook ke Mayar (`/webhooks/update`) memakai token server.
 * Menghilangkan penyebab umum webhook ditolak: token URL ≠ token server.
 */
export async function syncMayarWebhookUrl(): Promise<{
  ok: boolean;
  mode?: string;
  url?: string;
  message?: string;
}> {
  return adminFetch("/api/admin/payments/webhook", { method: "POST" });
}

/** Status mode cache dashboard server (tanpa rahasia/URL). */
export type CacheStatus = {
  mode: "upstash" | "memory";
  configured: boolean;
  memoryEntries: number;
};

/** Ambil status mode cache dashboard (Upstash terdistribusi vs memori lokal). */
export async function fetchCacheStatus(): Promise<CacheStatus> {
  return adminFetch<CacheStatus>("/api/admin/settings/cache");
}

export type ClearCacheResponse = {
  ok: boolean;
  cache: CacheStatus & { clearedKeys: number; upstreamOk: boolean };
};

/** Bersihkan cache internal (fase S6). */
export async function clearCache(): Promise<ClearCacheResponse> {
  return adminFetch<ClearCacheResponse>("/api/admin/settings/cache", { method: "POST" });
}

/* ---- SEO / Search Console (fase S6) ---- */

export type GscRow = {
  keys?: string[];
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

export type SearchConsoleReport = {
  status: "not_configured" | "connected" | "no_data" | "partial" | "error";
  errorCode?:
    | "invalid_credentials"
    | "permission_denied"
    | "quota_limited"
    | "provider_unavailable"
    | "request_timeout"
    | "invalid_response"
    | "request_failed";
  range: { startDate: string; endDate: string };
  fetchedAt: string;
  summary?: { clicks: number; impressions: number; ctr: number; averagePosition: number };
  unavailableSections?: Array<"summary" | "queries" | "pages" | "trend" | "comparison" | "declines">;
  topQueries: GscRow[];
  topPages: GscRow[];
  previousRange?: { startDate: string; endDate: string };
  comparisonSummary?: { clicks: number; impressions: number; ctr: number; averagePosition: number };
  trend: GscRow[];
  /** Insight berbasis aturan (fase D3) — heuristik & transparan. */
  insights: SeoInsight[];
  /** Ambang heuristik aktif yang dipakai server untuk `insights`. */
  insightConfig: SeoInsightConfig;
};

export type SeoReportRequest = {
  days?: number;
  startDate?: string;
  endDate?: string;
  country?: string;
  device?: "DESKTOP" | "MOBILE" | "TABLET";
  searchType?: "web" | "image" | "video" | "news";
  query?: string;
  page?: string;
  /** Ambang impresi minimum untuk insight (0 = pakai default server). */
  minImpressions?: number;
};

/** Laporan Search Console dengan filter yang divalidasi ulang di server. */
export async function fetchSeoReport(options: SeoReportRequest = {}): Promise<SearchConsoleReport> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(options)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  return adminFetch<SearchConsoleReport>(`/api/admin/seo?${params.toString()}`);
}

/**
 * Catat tindak lanjut editorial atas insight SEO (fase D3). Tidak mengubah
 * konten apa pun; hanya menulis entri audit non-PII.
 */
export async function submitSeoInsightAction(input: {
  insightId: string;
  rule: SeoInsight["rule"];
  kind: SeoInsight["kind"];
  subject: string;
  decision: SeoInsightDecision;
  reason?: string;
}): Promise<{ ok: boolean }> {
  return adminFetch<{ ok: boolean }>("/api/admin/seo", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

/* ---- Audit SEO teknis on-demand (fase D4) ---- */

export type SeoAuditRunRequest = {
  /** Subset grup inventaris; kosong = semua grup. */
  groups?: AuditInventoryGroup[];
  /** Batas jumlah URL (server membatasi ulang). */
  maxUrls?: number;
  /** `false` = jangan simpan hasil (default simpan). */
  save?: boolean;
};

export type SeoAuditRunResponse = { report: SeoAuditReport; saved: boolean };

export type SeoAuditLatestResponse =
  | { available: true; id: string; createdAt: string; actor: string; report: SeoAuditReport }
  | { available: false; report: null };

/** Jalankan audit SEO teknis on-demand (crawler internal same-origin). */
export async function runSeoAudit(
  input: SeoAuditRunRequest = {},
): Promise<SeoAuditRunResponse> {
  return adminFetch<SeoAuditRunResponse>("/api/admin/seo/audit", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

/** Ambil hasil audit teknis terakhir (tanpa menjalankan crawl). */
export async function fetchLatestSeoAudit(): Promise<SeoAuditLatestResponse> {
  return adminFetch<SeoAuditLatestResponse>("/api/admin/seo/audit");
}

/* ---- Google Analytics 4 (fase D6, sumber terpisah dari GSC) ---- */

export type Ga4Status = "not_configured" | "connected" | "no_data" | "partial" | "error";

export type Ga4Summary = {
  pageViews: number;
  sessions: number;
  activeUsers: number;
  engagedSessions: number;
  engagementRate: number;
};

export type Ga4Report = {
  status: Ga4Status;
  errorCode?:
    | "invalid_credentials"
    | "permission_denied"
    | "quota_limited"
    | "provider_unavailable"
    | "request_timeout"
    | "invalid_response"
    | "request_failed";
  range: { startDate: string; endDate: string };
  fetchedAt: string;
  summary?: Ga4Summary;
  comparisonSummary?: Ga4Summary;
  previousRange?: { startDate: string; endDate: string };
  trend: Array<{ date: string; pageViews: number; sessions: number; activeUsers: number }>;
  topPages: Array<{ path: string; pageViews: number; sessions: number; activeUsers: number }>;
  conversions: Array<{ eventName: string; count: number }>;
  /** Nama event konversi yang aktif (maks 3). */
  conversionEvents: string[];
  unavailableSections?: Array<"summary" | "trend" | "pages" | "conversions" | "comparison">;
};

export type Ga4ReportRequest = {
  days?: number;
  startDate?: string;
  endDate?: string;
};

/**
 * Laporan Google Analytics 4 (agregat). Endpoint terpisah dari Search Console:
 * angka GA4 TIDAK digabung dengan GSC, agar asal data tetap jelas.
 */
export async function fetchGa4Report(options: Ga4ReportRequest = {}): Promise<Ga4Report> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(options)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  return adminFetch<Ga4Report>(`/api/admin/seo/ga4?${params.toString()}`);
}

/* ---- Observabilitas & kill switch SEO (fase D7) ---- */

export type SeoObservabilityResponse = {
  observability: ObservabilitySnapshot;
  flags: Record<SeoFeature, boolean>;
};

/**
 * Metrik operasional SEO (per-proses) + status kill switch fitur. Tanpa data
 * sensitif: hanya provider, status, kode error aman, latency, dan waktu.
 */
export async function fetchSeoObservability(): Promise<SeoObservabilityResponse> {
  return adminFetch<SeoObservabilityResponse>("/api/admin/seo/observability");
}
