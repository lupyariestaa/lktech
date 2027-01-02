import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Regresi skeleton loading khusus beranda (`/`).
 *
 * Skeleton harus ter-scope ke route group `(landing)` (tidak mengubah fallback
 * rute lain), berupa Server Component CSS murni, mengumumkan status yang
 * aksesibel, dan menghormati `prefers-reduced-motion`.
 */

const here = dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(join(here, rel), "utf8");
const exists = (rel: string) => existsSync(join(here, rel));

const landingLoading = read("../src/app/(landing)/loading.tsx");
const landingPage = read("../src/app/(landing)/page.tsx");
const rootLoading = read("../src/app/loading.tsx");
const skeleton = read("../src/components/landing-skeleton.tsx");
const globals = read("../src/app/globals.css");

test("skeleton landing: hanya route group (landing), bukan loading root", () => {
  assert.equal(exists("../src/app/(landing)/loading.tsx"), true);
  assert.equal(exists("../src/app/(landing)/page.tsx"), true);
  assert.equal(exists("../src/app/page.tsx"), false);

  assert.match(landingLoading, /LandingSkeleton/);
  assert.match(landingLoading, /return <LandingSkeleton \/>/);
  assert.match(landingPage, /export const revalidate = 300/);
  assert.match(landingPage, /export default async function Home/);

  // Loading root tetap untuk rute publik lain & tidak memakai skeleton landing.
  assert.doesNotMatch(rootLoading, /LandingSkeleton/);
  assert.match(rootLoading, /animate-loader-progress/);
});

test("skeleton landing: Server Component CSS murni + status aksesibel", () => {
  assert.doesNotMatch(skeleton, /^"use client"/m);
  assert.doesNotMatch(skeleton, /framer-motion/);
  assert.doesNotMatch(skeleton, /useState|useEffect/);
  assert.doesNotMatch(skeleton, /animate-spin/);

  assert.match(skeleton, /role="status"/);
  assert.match(skeleton, /aria-live="polite"/);
  assert.match(skeleton, /aria-atomic="true"/);
  assert.match(skeleton, /aria-busy="true"/);
  assert.match(skeleton, /data-landing-skeleton/);
  assert.match(skeleton, /Memuat halaman beranda LKTech…/);
  assert.match(skeleton, /className="sr-only"/);
  assert.match(skeleton, /<div aria-hidden="true">/);

  for (const section of [
    "NavbarSkeleton",
    "HeroSkeleton",
    "ShowcaseSkeleton",
    "ServicesSkeleton",
    "TechnologiesSkeleton",
    "PortfolioSkeleton",
    "WhyUsSkeleton",
    "ProcessSkeleton",
    "ProductsSkeleton",
    "StatsSkeleton",
    "PricingSkeleton",
    "FaqSkeleton",
    "CtaSkeleton",
    "FooterSkeleton",
  ]) {
    assert.match(skeleton, new RegExp(section), `bagian ${section} hilang`);
  }
  assert.match(skeleton, /lk-skeleton-dark/);
});

test("skeleton landing: shimmer didefinisikan & berhenti saat reduced motion", () => {
  assert.match(globals, /@keyframes lk-skeleton-shimmer/);
  assert.match(globals, /\.lk-skeleton \{/);
  assert.match(globals, /\.lk-skeleton-dark \{/);
  assert.match(globals, /animation:\s*lk-skeleton-shimmer 1\.8s/);
  assert.match(
    globals,
    /\.lk-skeleton,\s*\n\s*\.lk-skeleton-dark \{[^}]*animation:\s*none !important;[^}]*background-image:\s*none !important;/s,
  );
  assert.match(globals, /prefers-reduced-motion:\s*reduce/);
});
