import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-guard";
import { ALL_CACHE_TAGS, REVALIDATE_NOW } from "@/lib/cache-tags";
import { recordAdminAudit } from "@/lib/admin-audit";
import {
  clearDashboardCaches,
  getServerCacheStatus,
} from "@/lib/server-cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/admin/settings/cache — status mode cache dashboard (Upstash
 * terdistribusi atau fallback memori lokal). Tanpa rahasia/URL.
 */
export async function GET(req: Request) {
  const check = await requireAdmin(req);
  if (!check.ok) return check.response;

  return NextResponse.json(getServerCacheStatus(), {
    headers: { "Cache-Control": "no-store" },
  });
}

/**
 * POST /api/admin/settings/cache — bersihkan cache internal (fase S6).
 * Meng-invalidate cache dashboard (memori + namespace Redis Upstash) serta
 * revalidate rute publik.
 */
export async function POST(req: Request) {
  const check = await requireAdmin(req);
  if (!check.ok) return check.response;

  try {
    const cleared = await clearDashboardCaches();
    // Buang cache data publik (settings, konten, artikel, produk, proyek, promo).
    for (const tag of ALL_CACHE_TAGS) revalidateTag(tag, REVALIDATE_NOW);
    // Segarkan halaman publik yang bergantung data dinamis.
    revalidatePath("/", "layout");
    revalidatePath("/");

    await recordAdminAudit({
      action: "settings.cache_clear",
      actor: check.email,
      target: "cache",
    });

    return NextResponse.json(
      {
        ok: true,
        cache: {
          ...getServerCacheStatus(),
          clearedKeys: cleared.deleted,
          upstreamOk: cleared.upstreamOk,
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("[api/admin/settings/cache] gagal:", err);
    return NextResponse.json({ error: "Gagal membersihkan cache." }, { status: 500 });
  }
}
