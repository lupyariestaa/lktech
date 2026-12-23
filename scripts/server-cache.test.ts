import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import {
  clearDashboardCaches,
  fullCacheKey,
  getOrComputeCache,
  getServerCacheStatus,
  invalidateDashboardCache,
  isUpstashCacheConfigured,
  resolveUpstashCacheConfig,
} from "../src/lib/server-cache.ts";

/**
 * Uji cache dashboard lintas instance (Upstash REST + fallback memori).
 * Memakai `fetch` palsu di memori — tanpa jaringan/rahasia nyata.
 * Jalankan: `npm run test:server-cache`
 */

const ORIGINAL_FETCH = globalThis.fetch;
const ORIGINAL_ENV = {
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
};

function clearEnv(): void {
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
}

function setEnv(url: string, token = "test-token"): void {
  process.env.UPSTASH_REDIS_REST_URL = url;
  process.env.UPSTASH_REDIS_REST_TOKEN = token;
}

function restoreOriginalEnv(): void {
  clearEnv();
  if (ORIGINAL_ENV.url !== undefined) process.env.UPSTASH_REDIS_REST_URL = ORIGINAL_ENV.url;
  if (ORIGINAL_ENV.token !== undefined) process.env.UPSTASH_REDIS_REST_TOKEN = ORIGINAL_ENV.token;
}

beforeEach(async () => {
  clearEnv();
  globalThis.fetch = ORIGINAL_FETCH;
  await clearDashboardCaches();
});

afterEach(async () => {
  clearEnv();
  await clearDashboardCaches();
  globalThis.fetch = ORIGINAL_FETCH;
  restoreOriginalEnv();
});

function fakeUpstash() {
  const kv = new Map<string, string>();
  const sets = new Map<string, Set<string>>();
  const pipelines: Array<Array<Array<string>>> = [];
  let fail = false;
  let fetchCount = 0;

  const fetchImpl = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    fetchCount += 1;
    if (fail) throw new Error("network down");
    const url = String(input);
    if (!url.endsWith("/pipeline")) {
      return new Response("not found", { status: 404 });
    }
    const commands = JSON.parse(String(init?.body ?? "[]")) as Array<Array<string>>;
    pipelines.push(commands);
    const replies = commands.map((command) => {
      const op = String(command[0] ?? "").toUpperCase();
      const args = command.slice(1);
      if (op === "GET") return { result: kv.get(args[0]) ?? null };
      if (op === "SET") {
        kv.set(args[0], args[1]);
        return { result: "OK" };
      }
      if (op === "SADD") {
        let set = sets.get(args[0]);
        if (!set) {
          set = new Set();
          sets.set(args[0], set);
        }
        for (const member of args.slice(1)) set.add(member);
        return { result: args.length - 1 };
      }
      if (op === "SMEMBERS") return { result: [...(sets.get(args[0]) ?? [])] };
      if (op === "DEL") {
        let n = 0;
        for (const key of args) {
          if (kv.delete(key)) n += 1;
          if (sets.delete(key)) n += 1;
        }
        return { result: n };
      }
      if (op === "SREM") {
        const set = sets.get(args[0]);
        let n = 0;
        for (const member of args.slice(1)) {
          if (set?.delete(member)) n += 1;
        }
        return { result: n };
      }
      return { result: null };
    });
    return new Response(JSON.stringify(replies), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  return {
    kv,
    sets,
    pipelines,
    fetchImpl,
    get fetchCount() {
      return fetchCount;
    },
    setFail(value: boolean) {
      fail = value;
    },
  };
}

test("resolveUpstashCacheConfig: hanya HTTPS host resmi Upstash", () => {
  assert.equal(
    resolveUpstashCacheConfig({
      UPSTASH_REDIS_REST_URL: "https://safe-sloth-123.upstash.io///",
      UPSTASH_REDIS_REST_TOKEN: "t",
    })?.url,
    "https://safe-sloth-123.upstash.io",
  );
  assert.equal(
    resolveUpstashCacheConfig({
      UPSTASH_REDIS_REST_URL: "http://safe-sloth-123.upstash.io",
      UPSTASH_REDIS_REST_TOKEN: "t",
    }),
    null,
  );
  assert.equal(
    resolveUpstashCacheConfig({
      UPSTASH_REDIS_REST_URL: "https://upstash.io.evil.example",
      UPSTASH_REDIS_REST_TOKEN: "t",
    }),
    null,
  );
  assert.equal(
    resolveUpstashCacheConfig({
      UPSTASH_REDIS_REST_URL: "https://user:pass@safe.upstash.io",
      UPSTASH_REDIS_REST_TOKEN: "t",
    }),
    null,
  );
  assert.equal(
    resolveUpstashCacheConfig({
      UPSTASH_REDIS_REST_URL: "https://safe.upstash.io",
      UPSTASH_REDIS_REST_TOKEN: "  ",
    }),
    null,
  );
});

test("mode memori: cache TTL, bypass, invalidasi, dedupe inflight", async () => {
  assert.equal(isUpstashCacheConfigured(), false);
  let calls = 0;
  const loader = async () => {
    calls += 1;
    return { n: calls };
  };

  const first = await getOrComputeCache("orders:summary", 60_000, loader);
  const second = await getOrComputeCache("orders:summary", 60_000, loader);
  assert.deepEqual(first, { n: 1 });
  assert.deepEqual(second, { n: 1 });
  assert.equal(calls, 1);

  const bypassed = await getOrComputeCache("orders:summary", 60_000, loader, {
    bypassCache: true,
  });
  assert.deepEqual(bypassed, { n: 2 });
  assert.equal(calls, 2);

  await invalidateDashboardCache(["orders:summary"]);
  const afterInvalidate = await getOrComputeCache("orders:summary", 60_000, loader);
  assert.deepEqual(afterInvalidate, { n: 3 });
  assert.equal(calls, 3);

  // Dedupe panggilan bersamaan berbagi satu loader.
  let resolveLoader: ((value: string) => void) | undefined;
  let concurrentCalls = 0;
  const slowLoader = () =>
    new Promise<string>((resolve) => {
      concurrentCalls += 1;
      resolveLoader = resolve;
    });
  const p1 = getOrComputeCache("orders:attention", 60_000, slowLoader);
  const p2 = getOrComputeCache("orders:attention", 60_000, slowLoader);
  assert.equal(concurrentCalls, 1);
  resolveLoader?.("ok");
  assert.equal(await p1, "ok");
  assert.equal(await p2, "ok");

  const status = getServerCacheStatus();
  assert.equal(status.mode, "memory");
  assert.equal(status.configured, false);
  assert.ok(status.memoryEntries >= 2);
});

test("mode Upstash: GET miss -> SET+PX+SADD -> hit lintas panggilan", async () => {
  const fake = fakeUpstash();
  globalThis.fetch = fake.fetchImpl as typeof fetch;
  setEnv("https://mock-cache.upstash.io");

  let calls = 0;
  const loader = async () => {
    calls += 1;
    return { total: 42, list: ["a", "b"] };
  };

  const first = await getOrComputeCache("orders:summary", 60_000, loader);
  assert.deepEqual(first, { total: 42, list: ["a", "b"] });
  assert.equal(calls, 1);
  assert.equal(getServerCacheStatus().mode, "upstash");

  const fullKey = fullCacheKey("orders:summary");
  const setPipeline = fake.pipelines.find((commands) =>
    commands.some((cmd) => cmd[0] === "SET"),
  );
  assert.ok(setPipeline, "harus mengirim SET");
  const setCmd = setPipeline?.find((cmd) => cmd[0] === "SET");
  assert.deepEqual(setCmd?.slice(0, 5), [
    "SET",
    fullKey,
    JSON.stringify({ total: 42, list: ["a", "b"] }),
    "PX",
    "60000",
  ]);
  assert.ok(
    setPipeline?.some(
      (cmd) => cmd[0] === "SADD" && cmd[1] === "lktech:cache:v1:__index__" && cmd[2] === fullKey,
    ),
    "kunci harus tercatat di index set",
  );

  const second = await getOrComputeCache("orders:summary", 60_000, loader);
  assert.deepEqual(second, { total: 42, list: ["a", "b"] });
  assert.equal(calls, 1, "hit Upstash tidak boleh memanggil loader");
  const getPipelines = fake.pipelines.filter((commands) =>
    commands.some((cmd) => cmd[0] === "GET"),
  );
  assert.equal(getPipelines.length, 2);
});

test("mode Upstash: invalidasi & clear namespace hanya menyentuh prefix kita", async () => {
  const fake = fakeUpstash();
  globalThis.fetch = fake.fetchImpl as typeof fetch;
  setEnv("https://mock-cache.upstash.io");

  await getOrComputeCache("orders:summary", 60_000, async () => ({ n: 1 }));
  await getOrComputeCache("coupons:stats", 60_000, async () => ({ n: 2 }));

  await invalidateDashboardCache(["orders:summary"]);
  const summaryKey = fullCacheKey("orders:summary");
  assert.equal(fake.kv.has(summaryKey), false);
  const deletePipeline = fake.pipelines.find((commands) =>
    commands.some((cmd) => cmd[0] === "DEL" && cmd.includes(summaryKey)),
  );
  assert.ok(deletePipeline, "invalidasi harus DEL kunci di Upstash");
  assert.ok(
    deletePipeline?.some(
      (cmd) => cmd[0] === "SREM" && cmd[1] === "lktech:cache:v1:__index__",
    ),
  );

  // Kunci asing di index tidak boleh ikut terhapus.
  fake.kv.set("foreign:key", "keep");
  fake.sets.get("lktech:cache:v1:__index__")?.add("foreign:key");

  const cleared = await clearDashboardCaches();
  assert.equal(cleared.mode, "upstash");
  assert.equal(cleared.upstreamOk, true);
  assert.equal(cleared.deleted, 1);
  assert.equal(fake.kv.has(fullCacheKey("coupons:stats")), false);
  assert.equal(fake.kv.has("foreign:key"), true, "kunci di luar prefix tidak dihapus");
  assert.equal(fake.sets.has("lktech:cache:v1:__index__"), false);
});

test("mode Upstash gagal: fallback memori lokal tanpa menulis Redis", async () => {
  const fake = fakeUpstash();
  fake.setFail(true);
  globalThis.fetch = fake.fetchImpl as typeof fetch;
  setEnv("https://mock-cache.upstash.io");

  const originalWarn = console.warn;
  console.warn = () => {};
  try {
    let calls = 0;
    const loader = async () => ({ ok: calls + 1, calls: ++calls });

    const first = await getOrComputeCache("orders:summary", 60_000, loader);
    assert.deepEqual(first, { ok: 1, calls: 1 });
    const second = await getOrComputeCache("orders:summary", 60_000, loader);
    assert.deepEqual(second, { ok: 1, calls: 1 });
    assert.equal(calls, 1, "fallback memori harus melayani panggilan kedua");
    assert.equal(
      fake.pipelines.some((commands) => commands.some((cmd) => cmd[0] === "SET")),
      false,
      "tidak boleh menulis Redis saat Upstash gagal",
    );
    // Circuit breaker: setelah gagal, panggilan berikutnya tidak menyentuh
    // jaringan lagi selama cooldown (menghindari timeout berulang).
    assert.equal(fake.fetchCount, 1);
  } finally {
    console.warn = originalWarn;
  }
});

test("loader gagal tidak di-cache", async () => {
  let attempts = 0;
  const loader = async () => {
    attempts += 1;
    if (attempts === 1) throw new Error("boom");
    return "ok";
  };
  await assert.rejects(() => getOrComputeCache("orders:summary", 60_000, loader), /boom/);
  assert.equal(await getOrComputeCache("orders:summary", 60_000, loader), "ok");
  assert.equal(attempts, 2);
});

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");

function readSrc(rel: string): string {
  return readFileSync(resolve(repoRoot, rel), "utf8");
}

function stripComments(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

test("wiring: lima cache dashboard memakai helper + invalidasi async di-await", () => {
  const dashboardCaches: Array<[string, string]> = [
    ["src/lib/sales-analytics.ts", "sales-analytics:"],
    ["src/lib/orders.ts", "orders:summary"],
    ["src/lib/orders.ts", "orders:attention"],
    ["src/lib/coupons.ts", "coupons:stats"],
    ["src/lib/admin-users.ts", "admin-users:summary"],
  ];
  for (const [file, key] of dashboardCaches) {
    const src = readSrc(file);
    assert.match(src, /getOrComputeCache\s*\(/, `${file}: harus memakai getOrComputeCache`);
    assert.ok(src.includes(key), `${file}: kunci ${key} tidak ditemukan`);
  }
  for (const file of [
    "src/lib/sales-analytics.ts",
    "src/lib/orders.ts",
    "src/lib/coupons.ts",
    "src/lib/admin-users.ts",
  ]) {
    assert.doesNotMatch(
      stripComments(readSrc(file)),
      /let\s+(summaryCache|attentionCache|analyticsCache|couponStatsCache)\b/,
      `${file}: cache memori lama harus sudah digantikan helper`,
    );
  }

  // Semua invalidator async dipanggil dengan `await` (tak ada unhandled promise).
  const callFiles = [
    "src/lib/orders.ts",
    "src/lib/coupons.ts",
    "src/lib/backup-restore.ts",
    "src/app/api/admin/backup/route.ts",
    "src/app/api/admin/settings/cache/route.ts",
  ];
  const invalidatorNames = [
    "invalidateOrderDerivedCaches",
    "invalidateSalesAnalyticsCache",
    "invalidateOrdersSummaryCache",
    "invalidateOrdersAttentionCache",
    "invalidateCouponStatsCache",
    "invalidateAdminUsersSummaryCache",
  ];
  for (const file of callFiles) {
    const src = stripComments(readSrc(file));
    const unawaited: string[] = [];
    for (const line of src.split("\n")) {
      const hasCall = invalidatorNames.some((name) => line.includes(`${name}(`));
      if (!hasCall) continue;
      // Lewati baris deklarasi fungsi; sisanya wajib berupa panggilan ber-await.
      if (/\bfunction\s+/.test(line)) continue;
      if (!/\bawait\s+/.test(line)) unawaited.push(line.trim());
    }
    assert.deepEqual(unawaited, [], `${file}: ada invalidator yang tidak di-await`);
  }
  const ordersSrc = stripComments(readSrc("src/lib/orders.ts"));
  assert.ok(
    (ordersSrc.match(/await invalidateOrderDerivedCaches\(\)/g) ?? []).length >= 5,
    "orders.ts: mutasi order harus meng-await invalidasi turunan",
  );

  const route = readSrc("src/app/api/admin/settings/cache/route.ts");
  assert.match(route, /export async function GET/);
  assert.match(route, /export async function POST/);
  assert.match(route, /await clearDashboardCaches\(\)/);
  const api = readSrc("src/lib/admin-settings-api.ts");
  assert.match(api, /fetchCacheStatus/);
  const ui = readSrc("src/components/admin/settings/settings-lanjutan.tsx");
  assert.match(ui, /fetchCacheStatus\(\)/);
  assert.match(ui, /Upstash Redis/);
});
