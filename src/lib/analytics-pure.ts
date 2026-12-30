/**
 * Logika murni penerusan event analitik ke Google Analytics 4 (GA4).
 *
 * `trackEvent` di `analytics.ts` selalu mengirim ke Vercel Web Analytics dan
 * meneruskan event terpilih ke `window.gtag` bila GA4 termuat. Modul ini
 * memisahkan aturan keamanan (allowlist event & properti, tanpa PII) agar bisa
 * diuji dengan Node tanpa runtime browser.
 */

export type AnalyticsProps = Record<
  string,
  string | number | boolean | null | undefined
>;

export type Ga4Event = {
  name: string;
  params: Record<string, string | number | boolean>;
};

/**
 * Event konversi yang boleh diteruskan ke GA4.
 * Sengaja dibatasi agar event internal/teknis tidak membanjiri properti GA4.
 */
export const GA4_FORWARDED_EVENTS = [
  "whatsapp_click",
  "lead_submitted",
  "package_click",
  "cta_click",
] as const;

/** Properti aman yang diizinkan per event (tanpa nama/email/telepon/pesan). */
const ALLOWED_PROPS: Record<string, readonly string[]> = {
  whatsapp_click: ["location", "label"],
  lead_submitted: ["service"],
  package_click: ["service", "package"],
  cta_click: ["location", "target", "slug"],
};

const MAX_STRING_LENGTH = 100;
const EMAIL_RE = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const PHONE_RE = /(?:\+?\d[\s().-]?){8,}\d/;

/**
 * Sanitasi & petakan `trackEvent(name, props)` menjadi event GA4, atau `null`
 * bila event tidak di-allowlist / tidak punya properti valid.
 *
 * Aturan:
 * - Hanya event di `GA4_FORWARDED_EVENTS` yang diteruskan.
 * - Hanya properti di allowlist per-event; properti lain dibuang.
 * - Nilai harus primitif (string/number/boolean); null/undefined dibuang.
 * - String di-trim, dipotong 100 karakter, dibuang bila mengandung pola
 *   email/telepon (lapis pengaman tambahan terhadap PII).
 */
export function toGa4Event(
  name: string,
  props?: AnalyticsProps,
): Ga4Event | null {
  const eventName = (name ?? "").trim();
  const allowedKeys = ALLOWED_PROPS[eventName];
  if (!allowedKeys) return null;
  if (!props) return { name: eventName, params: {} };

  const params: Record<string, string | number | boolean> = {};
  for (const key of allowedKeys) {
    const raw = props[key];
    if (raw === null || raw === undefined) continue;

    if (typeof raw === "number") {
      if (Number.isFinite(raw)) params[key] = raw;
      continue;
    }
    if (typeof raw === "boolean") {
      params[key] = raw;
      continue;
    }
    if (typeof raw === "string") {
      const value = raw.trim().slice(0, MAX_STRING_LENGTH);
      if (!value) continue;
      if (EMAIL_RE.test(value) || PHONE_RE.test(value)) continue;
      params[key] = value;
    }
  }

  return { name: eventName, params };
}
