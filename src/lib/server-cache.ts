/**
 * Cache data dashboard/analitik lintas instance serverless.
 *
 * Dua tingkat:
 * 1. **Upstash Redis REST** (utama) bila `UPSTASH_REDIS_REST_URL` &
 *    `UPSTASH_REDIS_REST_TOKEN` diisi. Memakai `fetch` ke endpoint `/pipeline`
 *    (tanpa dependensi), timeout pendek, dan host WAJIB domain resmi Upstash
 *    (HTTPS, tanpa kredensial di URL) agar token tidak bocor ke host asing.
 * 2. **Memori lokal** (fallback) bila env kosong, host tidak tepercaya, atau
 *    Upstash gagal/timeout. Perilaku sama seperti cache in-memory lama; tidak
 *    pernah melempar sehingga dashboard tetap jalan.
 *
 * Nilai yang di-cache hanya agregat dashboard (tanpa PII mentah) dan kunci
 * tidak memuat PII. Daftar kunci dicatat di satu Redis SET (`CACHE_INDEX_KEY`)
 * agar "Bersihkan cache" bisa menghapus seluruh namespace kita tanpa `FLUSHDB`
 * (yang akan menghapus rate-limit atau data lain di database yang sama).
 *
 * Modul ini sengaja tanpa impor relatif proyek agar dapat diuji langsung
 * dengan `node --experimental-strip-types` (mock `fetch`).
 */

/** Prefix seluruh kunci cache dashboard di Redis. */
const KEY_PREFIX = "lktech:cache:v1:";
/** SET berisi seluruh kunci penuh yang pernah ditulis (untuk clear). */
const INDEX_KEY = "lktech:cache:v1:__index__";
/** Timeout satu panggilan REST Upstash (ms) — jangan menahan dashboard lama. */
const UPSTASH_TIMEOUT_MS = 1_500;
/**
 * Setelah Upstash gagal/timeout, lewati percobaan berikutnya selama jeda ini
 * (circuit breaker) agar dashboard tidak menunggu timeout berulang kali.
 */
const UPSTASH_RETRY_COOLDOWN_MS = 30_000;
/** Batas entri cache memori lokal agar Map tidak tumbuh tanpa batas. */
const MAX_MEMORY_ENTRIES = 200;

export type CacheMode = "upstash" | "memory";

export type ServerCacheStatus = {
  mode: CacheMode;
  configured: boolean;
  memoryEntries: number;
};

type UpstashConfig = { url: string; token: string };
type RedisReply = { result?: unknown; error?: string };

/** Epoch (ms) sampai kapan Upstash dilewati karena kegagalan terakhir. */
let upstashRetryAt = 0;

function upstashCoolingDown(): boolean {
  return Date.now() < upstashRetryAt;
}

function markUpstashFailure(): void {
  upstashRetryAt = Date.now() + UPSTASH_RETRY_COOLDOWN_MS;
}

function markUpstashSuccess(): void {
  upstashRetryAt = 0;
}

/** Prefix kunci penuh Redis untuk kunci logis (dipakai juga oleh test). */
export function fullCacheKey(logicalKey: string): string {
  return `${KEY_PREFIX}${logicalKey}`;
}

/** `true` bila host adalah domain resmi Upstash (upstash.io / *.upstash.io). */
function isUpstashHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return h === "upstash.io" || h.endsWith(".upstash.io");
}

/**
 * Ambil konfigurasi Upstash HANYA bila URL aman (sejalan dengan
 * `checkTrustedUrl(..., "upstash")` di `trusted-url.ts`). Diekspor untuk test.
 */
export function resolveUpstashCacheConfig(
  env: Record<string, string | undefined> = process.env,
): UpstashConfig | null {
  const rawUrl = (env.UPSTASH_REDIS_REST_URL ?? "").trim();
  const token = (env.UPSTASH_REDIS_REST_TOKEN ?? "").trim();
  if (!rawUrl || !token) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password) return null;
    if (!isUpstashHost(parsed.hostname)) return null;
    return { url: rawUrl.replace(/\/+$/, ""), token };
  } catch {
    return null;
  }
}

/** Apakah cache Upstash terdistribusi aktif & aman dipakai. */
export function isUpstashCacheConfigured(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return resolveUpstashCacheConfig(env) !== null;
}

/** Kirim pipeline perintah Redis REST. Mengembalikan `null` bila gagal. */
async function upstashPipeline(
  cfg: UpstashConfig,
  commands: Array<Array<string>>,
): Promise<RedisReply[] | null> {
  try {
    const res = await fetch(`${cfg.url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(commands),
      cache: "no-store",
      signal: AbortSignal.timeout(UPSTASH_TIMEOUT_MS),
    });
    if (!res.ok) {
      markUpstashFailure();
      return null;
    }
    const data = (await res.json()) as unknown;
    if (!Array.isArray(data)) {
      markUpstashFailure();
      return null;
    }
    markUpstashSuccess();
    return data as RedisReply[];
  } catch (err) {
    markUpstashFailure();
    console.warn(
      "[server-cache] Upstash gagal, fallback ke cache memori:",
      err instanceof Error ? err.message : err,
    );
    return null;
  }
}

export type RedisRead<T> =
  | { ok: true; hit: true; value: T }
  | { ok: true; hit: false }
  | { ok: false };

/** Baca satu kunci logis dari Upstash (JSON). Error tidak pernah melempar. */
export async function redisCacheGet<T>(logicalKey: string): Promise<RedisRead<T>> {
  const cfg = resolveUpstashCacheConfig();
  if (!cfg || upstashCoolingDown()) return { ok: false };
  const data = await upstashPipeline(cfg, [["GET", fullCacheKey(logicalKey)]]);
  if (!data) return { ok: false };
  const reply = data[0];
  if (!reply || reply.error) return { ok: false };
  const raw = reply.result;
  if (raw === null || raw === undefined) return { ok: true, hit: false };
  if (typeof raw !== "string") return { ok: false };
  try {
    return { ok: true, hit: true, value: JSON.parse(raw) as T };
  } catch {
    return { ok: false };
  }
}

/** Tulis satu kunci logis ke Upstash dengan TTL (PX, milidetik) + indeks. */
export async function redisCacheSet(
  logicalKey: string,
  value: unknown,
  ttlMs: number,
): Promise<boolean> {
  const cfg = resolveUpstashCacheConfig();
  if (!cfg || upstashCoolingDown()) return false;
  let payload: string | undefined;
  try {
    payload = JSON.stringify(value);
  } catch {
    return false;
  }
  if (payload === undefined) return false;
  const full = fullCacheKey(logicalKey);
  const px = Math.max(1, Math.floor(ttlMs));
  const data = await upstashPipeline(cfg, [
    ["SET", full, payload, "PX", String(px)],
    ["SADD", INDEX_KEY, full],
  ]);
  if (!data) return false;
  return data.every((reply) => !reply?.error);
}

/** Hapus beberapa kunci logis dari Upstash (best-effort). */
export async function redisCacheDelete(logicalKeys: string[]): Promise<boolean> {
  const cfg = resolveUpstashCacheConfig();
  if (!cfg || upstashCoolingDown()) return false;
  const fullKeys = [...new Set(logicalKeys.map(fullCacheKey))];
  if (fullKeys.length === 0) return true;
  const data = await upstashPipeline(cfg, [
    ["DEL", ...fullKeys],
    ["SREM", INDEX_KEY, ...fullKeys],
  ]);
  if (!data) return false;
  return data.every((reply) => !reply?.error);
}

/**
 * Hapus seluruh kunci dalam namespace cache dashboard (bukan seluruh database).
 * Mengembalikan jumlah kunci yang dihapus & status keberhasilan upstream.
 */
export async function redisCacheClearNamespace(): Promise<{
  ok: boolean;
  deleted: number;
}> {
  const cfg = resolveUpstashCacheConfig();
  if (!cfg) return { ok: false, deleted: 0 };
  const members = await upstashPipeline(cfg, [["SMEMBERS", INDEX_KEY]]);
  if (!members) return { ok: false, deleted: 0 };
  const rawKeys = members[0]?.result;
  if (members[0]?.error || !Array.isArray(rawKeys)) {
    return { ok: false, deleted: 0 };
  }
  // Hanya hapus kunci yang berada di prefix kita (pertahanan bila index rusak).
  const keys = rawKeys.filter(
    (k): k is string => typeof k === "string" && k.startsWith(KEY_PREFIX),
  );
  const commands: Array<Array<string>> = [];
  for (let i = 0; i < keys.length; i += 100) {
    commands.push(["DEL", ...keys.slice(i, i + 100)]);
  }
  commands.push(["DEL", INDEX_KEY]);
  const cleared = await upstashPipeline(cfg, commands);
  if (!cleared) return { ok: false, deleted: 0 };
  return {
    ok: cleared.every((reply) => !reply?.error),
    deleted: keys.length,
  };
}

/* ------------------------- cache memori + orkestrasi ---------------------- */

type MemoryEntry = { value: unknown; expiresAt: number };

const memoryCache = new Map<string, MemoryEntry>();
const inflight = new Map<string, Promise<unknown>>();
/** Generasi global naik saat clear; mencegah hasil compute lama menulis ulang. */
let globalGeneration = 0;
/** Generasi per-kunci naik saat invalidasi kunci tersebut. */
const keyGenerations = new Map<string, number>();

function cacheVersion(key: string): string {
  return `${globalGeneration}:${keyGenerations.get(key) ?? 0}`;
}

function bumpKeyGeneration(key: string): void {
  keyGenerations.set(key, (keyGenerations.get(key) ?? 0) + 1);
}

function readMemory<T>(key: string): { hit: boolean; value?: T } {
  const entry = memoryCache.get(key);
  if (!entry) return { hit: false };
  if (entry.expiresAt <= Date.now()) {
    memoryCache.delete(key);
    return { hit: false };
  }
  return { hit: true, value: entry.value as T };
}

function writeMemory(key: string, value: unknown, ttlMs: number): void {
  const now = Date.now();
  if (memoryCache.size >= MAX_MEMORY_ENTRIES) {
    for (const [k, entry] of memoryCache) {
      if (entry.expiresAt <= now) memoryCache.delete(k);
    }
    while (memoryCache.size >= MAX_MEMORY_ENTRIES) {
      const oldest = memoryCache.keys().next().value as string | undefined;
      if (oldest === undefined) break;
      memoryCache.delete(oldest);
    }
  }
  memoryCache.set(key, { value, expiresAt: now + Math.max(1, Math.floor(ttlMs)) });
}

/**
 * Ambil nilai dari cache (Upstash → fallback memori) atau hitung via `loader`.
 *
 * - `bypassCache`: lewati pembacaan (tetap menyimpan hasil baru).
 * - Dedupe `inflight` per kunci: panggilan bersamaan berbagi satu promise.
 * - Bila Upstash dikonfigurasi tetapi gagal, fallback ke memori lokal; compute
 *   baru tetap dijalankan bila memori kosong dan TIDAK mencoba menulis ke
 *   Upstash pada request yang sama (menghindari dua kali timeout).
 */
export async function getOrComputeCache<T>(
  key: string,
  ttlMs: number,
  loader: () => Promise<T>,
  opts: { bypassCache?: boolean } = {},
): Promise<T> {
  const configured = isUpstashCacheConfigured();

  if (opts.bypassCache) {
    const version = cacheVersion(key);
    const value = await loader();
    if (cacheVersion(key) === version) {
      writeMemory(key, value, ttlMs);
      if (configured) await redisCacheSet(key, value, ttlMs);
    }
    return value;
  }

  const pendingBefore = inflight.get(key);
  if (pendingBefore) return pendingBefore as Promise<T>;

  let useMemoryFallback = !configured;
  let shouldWriteDistributed = configured;

  if (configured) {
    const read = await redisCacheGet<T>(key);
    if (read.ok) {
      if (read.hit) return read.value;
      // miss: lanjut hitung & simpan.
    } else {
      useMemoryFallback = true;
      shouldWriteDistributed = false;
    }
  }

  if (useMemoryFallback) {
    const mem = readMemory<T>(key);
    if (mem.hit) return mem.value as T;
  }

  const pendingAfterRead = inflight.get(key);
  if (pendingAfterRead) return pendingAfterRead as Promise<T>;

  const version = cacheVersion(key);
  const entry: { promise?: Promise<T> } = {};
  const promise = (async () => {
    const value = await loader();
    if (cacheVersion(key) === version) {
      writeMemory(key, value, ttlMs);
      if (shouldWriteDistributed) await redisCacheSet(key, value, ttlMs);
    }
    return value;
  })().finally(() => {
    if (entry.promise && inflight.get(key) === entry.promise) {
      inflight.delete(key);
    }
  });
  entry.promise = promise;
  inflight.set(key, promise);
  return promise;
}

/** Invalidasi kunci dashboard (memori lokal + Redis best-effort, tak melempar). */
export async function invalidateDashboardCache(keys: string[]): Promise<void> {
  const unique = [...new Set(keys)];
  if (unique.length === 0) return;
  for (const key of unique) {
    memoryCache.delete(key);
    inflight.delete(key);
    bumpKeyGeneration(key);
  }
  if (isUpstashCacheConfigured()) {
    await redisCacheDelete(unique);
  }
}

/** Bersihkan seluruh cache dashboard (memori + namespace Redis). */
export async function clearDashboardCaches(): Promise<{
  mode: CacheMode;
  configured: boolean;
  deleted: number;
  upstreamOk: boolean;
}> {
  memoryCache.clear();
  inflight.clear();
  globalGeneration += 1;
  keyGenerations.clear();
  // Aksi eksplisit admin: coba Upstash lagi meski sebelumnya sedang cooldown.
  upstashRetryAt = 0;
  const configured = isUpstashCacheConfigured();
  let deleted = 0;
  let upstreamOk = true;
  if (configured) {
    const result = await redisCacheClearNamespace();
    deleted = result.deleted;
    upstreamOk = result.ok;
  }
  return {
    mode: configured ? "upstash" : "memory",
    configured,
    deleted,
    upstreamOk,
  };
}

/** Status mode cache untuk endpoint admin/UI (tanpa rahasia). */
export function getServerCacheStatus(): ServerCacheStatus {
  const configured = isUpstashCacheConfigured();
  return {
    mode: configured ? "upstash" : "memory",
    configured,
    memoryEntries: memoryCache.size,
  };
}
