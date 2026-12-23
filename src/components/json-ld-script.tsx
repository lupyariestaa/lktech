import { jsonLdString, type JsonLd } from "@/lib/structured-data-pure";
import { getCspNonce } from "@/lib/csp-nonce";

/**
 * Merender satu node JSON-LD sebagai `<script type="application/ld+json">`.
 *
 * - Server component (aman, tanpa hook). Async karena membaca nonce CSP request
 *   (`x-nonce` dari Proxy) agar script inline lolos policy nonce.
 * - Mengembalikan `null` bila `node` kosong (tak merender script kosong).
 * - Menerima satu node atau array node (beberapa digabung).
 */
export async function JsonLdScript({
  node,
}: {
  node: JsonLd | JsonLd[] | null | undefined;
}) {
  const data = Array.isArray(node) ? node.filter(Boolean) : node;
  if (!data || (Array.isArray(data) && data.length === 0)) return null;
  const nonce = await getCspNonce();
  return (
    <script
      type="application/ld+json"
      nonce={nonce}
      // Serializer men-escape `</script>` & karakter pemutus script lainnya.
      dangerouslySetInnerHTML={{ __html: jsonLdString(data) }}
    />
  );
}
