import "server-only";
import { headers } from "next/headers";

/**
 * Baca nonce CSP request yang disisipkan Proxy (`x-nonce`).
 *
 * Dipakai Server Component untuk meneruskan nonce ke script inline buatan
 * aplikasi (JSON-LD, GA4). Next.js secara otomatis menempelkan nonce yang sama
 * ke script framework-nya dari header CSP request.
 */
export async function getCspNonce(): Promise<string | undefined> {
  const h = await headers();
  return h.get("x-nonce") ?? undefined;
}
