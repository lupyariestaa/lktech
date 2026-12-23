import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_SESSION_COOKIE } from "@/lib/session-constants";
import { buildCsp, generateCspNonce, MINIMAL_CSP } from "@/lib/csp";

/**
 * Proxy (konvensi Next.js 16; sebelumnya `middleware`).
 *
 * Tiga tugas:
 * 1. **Nonce CSP** — buat nonce unik per request, sisipkan ke header CSP
 *    request (`Content-Security-Policy` + `x-nonce`) agar Next menempelkannya
 *    ke script framework, lalu kirim CSP yang sama di response. Di dev cukup
 *    CSP minimal. Ini membuat semua halaman dirender dinamis (tradeoff nonce).
 * 2. **Gate area `/admin`** — blokir shell dashboard tanpa session cookie admin
 *    (redirect ke `/admin/login`). Verifikasi kriptografis tetap di API.
 * 3. **Mode pemeliharaan** — bila maintenance AKTIF, arahkan pengunjung umum ke
 *    `/maintenance` (via rewrite). Rute `/admin`, `/api`, `/maintenance`, `/masuk`,
 *    `/unduhan`, `/akun` dikecualikan agar admin & sistem tetap berjalan.
 *
 * Catatan: TIDAK boleh mengimpor modul server-only (firebase-admin) — berjalan
 * di runtime proxy. Status maintenance diambil via fetch ke endpoint internal.
 */

/** Prefix rute yang dikecualikan dari pengalihan maintenance. */
const MAINTENANCE_EXEMPT = ["/admin", "/api", "/maintenance", "/masuk", "/unduhan", "/akun"];

type CspContext = {
  nonce: string;
  csp: string;
  requestHeaders: Headers;
};

/** Buat nonce + CSP baru untuk satu request, lengkap dengan header request. */
function createCspContext(req: NextRequest): CspContext {
  const isProd = process.env.NODE_ENV === "production";
  const nonce = generateCspNonce();
  const csp = isProd ? buildCsp(nonce, true) : MINIMAL_CSP;
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);
  return { nonce, csp, requestHeaders };
}

/** Lanjutkan request dengan header nonce/CSP (opsional tambahan header). */
function nextWithCsp(req: NextRequest, extraRequestHeaders?: Headers): NextResponse {
  const { requestHeaders, csp } = createCspContext(req);
  if (extraRequestHeaders) {
    for (const [key, value] of extraRequestHeaders.entries()) {
      requestHeaders.set(key, value);
    }
  }
  const res = NextResponse.next({ request: { headers: requestHeaders } });
  res.headers.set("Content-Security-Policy", csp);
  return res;
}

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // ===== 1. Gate admin =====
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (pathname === "/admin/login") {
      const res = nextWithCsp(req);
      res.headers.set("X-Robots-Tag", "noindex, nofollow");
      return res;
    }
    const hasSession = Boolean(req.cookies.get(ADMIN_SESSION_COOKIE)?.value);
    if (!hasSession) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      url.search = "";
      if (pathname !== "/admin") {
        url.searchParams.set("next", `${pathname}${search}`);
      }
      const res = NextResponse.redirect(url);
      // Redirect tidak merender halaman; tetap lampirkan CSP response.
      res.headers.set("Content-Security-Policy", createCspContext(req).csp);
      return res;
    }

    // Cookie ada tetapi bisa kedaluwarsa/tidak valid. Teruskan path awal agar
    // guard server bisa mengarahkan login dengan `next` yang benar (ADM-24).
    const extra = new Headers();
    extra.set("x-admin-request-path", `${pathname}${search}`);
    const res = nextWithCsp(req, extra);
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  // ===== 2. Mode pemeliharaan (rute publik) =====
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    MAINTENANCE_EXEMPT.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  ) {
    return nextWithCsp(req);
  }
  // Matcher tidak lagi menjalankan Proxy untuk `/api` & aset; pengecekan
  // maintenance hanya relevan untuk navigasi dokumen HTML.

  try {
    const res = await fetch(new URL("/api/maintenance-status", req.url), { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { enabled?: boolean };
      if (data.enabled === true) {
        const url = req.nextUrl.clone();
        url.pathname = "/maintenance";
        url.search = "";
        const { requestHeaders, csp } = createCspContext(req);
        const rewrite = NextResponse.rewrite(url, {
          request: { headers: requestHeaders },
        });
        rewrite.headers.set("Content-Security-Policy", csp);
        return rewrite;
      }
    }
  } catch {
    /* fail-safe: lanjutkan normal */
  }

  return nextWithCsp(req);
}

export const config = {
  // Hanya rute halaman (dokumen HTML) yang butuh nonce/CSP + maintenance gate.
  // Kecualikan API (tidak butuh CSP, mengurangi latency) dan semua aset
  // internal/ statis (`_next/*`, atau path berekstensi seperti .svg/.js/.png)
  // agar tidak memicu fetch maintenance-status per aset.
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
