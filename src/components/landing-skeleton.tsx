import { cn } from "@/lib/utils";

/**
 * Skeleton loading boundary khusus beranda (`/`).
 *
 * Server Component + CSS murni (tanpa JS/aset jaringan): meniru ritme section
 * beranda — navbar, hero, pratinjau, layanan bento, strip teknologi,
 * portofolio, keunggulan, alur kerja, produk, statistik, harga, FAQ, CTA,
 * footer — dengan blok shimmer `.lk-skeleton` / `.lk-skeleton-dark`.
 *
 * Semua elemen visual `aria-hidden`; pembaca layar hanya mendengar status
 * "Memuat halaman beranda LKTech…" dari `role="status"`. Saat
 * `prefers-reduced-motion`, kilau shimmer berhenti dan blok tetap terlihat.
 */

function Bone({ className }: { className?: string }) {
  return <div className={cn("lk-skeleton rounded-full", className)} />;
}

function BoneBlock({ className }: { className?: string }) {
  return <div className={cn("lk-skeleton", className)} />;
}

function BoneDark({ className }: { className?: string }) {
  return <div className={cn("lk-skeleton-dark rounded-full", className)} />;
}

function HeadingSkeleton({
  align = "center",
  action = false,
}: {
  align?: "center" | "left";
  action?: boolean;
}) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        centered
          ? "items-center text-center"
          : "items-start sm:flex-row sm:items-end sm:justify-between sm:gap-8",
      )}
    >
      <div className="w-full max-w-2xl">
        <Bone className={cn("h-6 w-28", centered && "mx-auto")} />
        <div className="mt-4 space-y-3">
          <Bone
            className={cn(
              "h-8 rounded-2xl sm:h-9",
              centered
                ? "mx-auto w-[min(100%,34rem)]"
                : "w-[min(100%,36rem)]",
            )}
          />
          <Bone
            className={cn(
              "h-8 rounded-2xl sm:h-9",
              centered
                ? "mx-auto w-[min(70%,20rem)]"
                : "w-[min(68%,22rem)]",
            )}
          />
        </div>
        <div className="mt-4 space-y-2.5">
          <Bone
            className={cn(
              "h-4",
              centered
                ? "mx-auto w-[min(100%,38rem)]"
                : "w-[min(100%,40rem)]",
            )}
          />
          <Bone
            className={cn(
              "h-4",
              centered
                ? "mx-auto w-[min(72%,24rem)]"
                : "w-[min(62%,22rem)]",
            )}
          />
        </div>
      </div>
      {action && (
        <Bone className="hidden h-11 w-40 shrink-0 rounded-full sm:block" />
      )}
    </div>
  );
}

function NavbarSkeleton() {
  return (
    <div className="relative z-10 border-b border-slate-100 bg-white/95">
      <div className="mx-auto flex h-[65px] max-w-6xl items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6">
        <div className="flex shrink-0 items-center gap-2.5">
          <BoneBlock className="h-8 w-8 rounded-xl" />
          <Bone className="hidden h-4 w-24 min-[380px]:block sm:w-28" />
        </div>

        <div className="hidden items-center gap-1 xl:flex">
          {Array.from({ length: 6 }).map((_, i) => (
            <Bone
              key={i}
              className={cn(
                "h-9 rounded-full",
                i === 0 ? "w-20" : "w-16",
              )}
            />
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Bone className="hidden h-11 w-28 rounded-full lg:block" />
          <BoneBlock className="h-11 w-11 rounded-xl" />
          <BoneBlock className="hidden h-11 w-11 rounded-xl sm:block" />
          <BoneBlock className="h-11 w-11 rounded-xl xl:hidden" />
        </div>
      </div>
    </div>
  );
}

function HeroSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="relative flex min-h-[calc(100svh-65px)] items-center overflow-hidden bg-white py-16 sm:py-20"
    >
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -top-24 -left-24 h-[28rem] w-[28rem] max-w-[80vw] rounded-full bg-primary/10 blur-[110px]" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-[24rem] w-[24rem] max-w-[80vw] rounded-full bg-primary-light/10 blur-[110px]" />

      <div className="relative z-10 mx-auto w-full max-w-4xl px-6 text-center">
        <div className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-slate-200/80 bg-white/80 py-1 pr-4 pl-1.5 shadow-sm">
          <BoneBlock className="h-6 w-6 shrink-0 rounded-full" />
          <Bone className="h-3 w-36 max-w-full sm:w-44" />
        </div>

        <div className="mt-7 space-y-3.5">
          <Bone className="mx-auto h-10 w-[min(94%,40rem)] rounded-2xl sm:h-12 lg:h-14" />
          <Bone className="mx-auto h-10 w-[min(72%,28rem)] rounded-2xl sm:h-12 lg:h-14" />
        </div>

        <div className="mx-auto mt-6 max-w-2xl space-y-3">
          <Bone className="mx-auto h-4 w-full" />
          <Bone className="mx-auto h-4 w-[min(82%,24rem)]" />
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Bone className="h-12 w-44 rounded-full sm:h-13 sm:w-48" />
          <Bone className="h-12 w-36 rounded-full sm:h-13 sm:w-40" />
        </div>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          {[0, 1, 2].map((i) => (
            <span key={i} className="inline-flex items-center gap-2">
              <BoneBlock className="h-3.5 w-3.5 rounded-full" />
              <Bone
                className={cn(
                  "h-3.5",
                  i === 0 ? "w-36" : i === 1 ? "w-28" : "w-24",
                )}
              />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function MockupCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-2 shadow-sm",
        className,
      )}
    >
      <BoneBlock className="aspect-[16/10] w-full rounded-xl" />
    </div>
  );
}

function ShowcaseSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="relative overflow-hidden bg-white py-20 sm:py-24"
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-surface via-white to-white" />
      <div className="pointer-events-none absolute -top-16 -right-24 h-[26rem] w-[26rem] rounded-full bg-primary/8 blur-[120px]" />

      <div className="relative mx-auto max-w-6xl px-6">
        <HeadingSkeleton align="center" />
      </div>

      <div className="relative mt-10 overflow-hidden sm:mt-14">
        <div className="flex items-center justify-center gap-5 px-6">
          <div className="hidden shrink-0 translate-y-3 rotate-[-3deg] opacity-50 lg:block">
            <MockupCard className="w-56" />
          </div>

          <div className="relative w-[min(88vw,42rem)] shrink-0">
            <div className="pointer-events-none absolute inset-x-8 -bottom-5 h-16 rounded-[50%] bg-primary/10 blur-3xl" />
            <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-2.5 shadow-sm sm:rounded-3xl sm:p-3">
              <div className="flex items-center gap-1.5 border-b border-slate-100 px-1 pb-2.5">
                <BoneBlock className="h-2 w-2 rounded-full" />
                <BoneBlock className="h-2 w-2 rounded-full" />
                <BoneBlock className="h-2 w-2 rounded-full" />
                <Bone className="ml-2 hidden h-4 flex-1 sm:block" />
              </div>
              <BoneBlock className="mt-2.5 aspect-[16/10] w-full rounded-xl sm:rounded-2xl" />
            </div>
          </div>

          <div className="hidden shrink-0 translate-y-3 rotate-[3deg] opacity-50 lg:block">
            <MockupCard className="w-56" />
          </div>
        </div>

        <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-white to-transparent sm:w-24" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white to-transparent sm:w-24" />
      </div>

      <div className="relative mt-6 flex justify-center">
        <Bone className="h-8 w-28 rounded-full" />
      </div>
    </section>
  );
}

function ServicesSkeleton() {
  return (
    <section aria-hidden="true" className="relative bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <HeadingSkeleton align="left" action />

        <div className="mt-12 grid gap-4 sm:mt-14 sm:grid-cols-2 sm:gap-5 lg:grid-cols-12">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:col-span-2 sm:p-7 lg:col-span-12 lg:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-10">
              <div className="flex flex-1 flex-col gap-4 lg:max-w-md">
                <BoneBlock className="h-16 w-16 rounded-2xl" />
                <div>
                  <Bone className="h-6 w-56 max-w-full rounded-lg" />
                  <Bone className="mt-2.5 h-4 w-40" />
                  <div className="mt-3 space-y-2">
                    <Bone className="h-4 w-full" />
                    <Bone className="h-4 w-[88%]" />
                    <Bone className="hidden h-4 w-[64%] sm:block" />
                  </div>
                </div>
              </div>

              <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2.5 rounded-2xl border border-slate-100 bg-surface/70 px-4 py-3"
                  >
                    <BoneBlock className="h-5 w-5 shrink-0 rounded-full" />
                    <Bone
                      className={cn(
                        "h-3.5",
                        i === 2 ? "w-2/3" : "w-4/5",
                      )}
                    />
                  </div>
                ))}
              </div>
            </div>
            <Bone className="mt-7 h-4 w-24" />
          </div>

          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:col-span-1 sm:p-6 lg:col-span-6"
            >
              <BoneBlock className="h-14 w-14 rounded-2xl" />
              <Bone className="mt-4 h-5 w-40 max-w-full rounded-lg" />
              <Bone className="mt-2 h-3.5 w-28" />
              <div className="mt-3 space-y-2">
                <Bone className="h-3.5 w-full" />
                <Bone className="h-3.5 w-[86%]" />
              </div>
              <Bone className="mt-6 h-4 w-24" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TechnologiesSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="relative border-y border-slate-100 bg-white py-12"
    >
      <div className="mx-auto max-w-6xl px-6">
        <Bone className="mx-auto h-3 w-48" />
      </div>

      <div className="relative mt-8 overflow-hidden">
        <div className="space-y-3">
          {[0, 1].map((row) => (
            <div
              key={row}
              className={cn(
                "flex justify-center gap-3 px-6",
                row === 1 && "opacity-60",
              )}
            >
              {Array.from({ length: 7 }).map((_, i) => (
                <div
                  key={i}
                  className="flex h-12 w-28 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200/70 bg-white px-3 shadow-sm"
                >
                  <BoneBlock className="h-5 w-5 shrink-0 rounded-md" />
                  <Bone className="h-3 w-14" />
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-white to-transparent sm:w-24" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-white to-transparent sm:w-24" />
      </div>
    </section>
  );
}

function PortfolioSkeleton() {
  return (
    <section aria-hidden="true" className="relative bg-white py-24">
      <div className="mx-auto max-w-6xl px-6">
        <HeadingSkeleton align="left" action />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white p-2.5 shadow-sm"
            >
              <BoneBlock className="aspect-[16/10] w-full rounded-2xl" />
              <div className="flex flex-1 flex-col px-2.5 pt-4 pb-2.5">
                <div className="flex items-center gap-2">
                  <Bone className="h-3 w-20" />
                  <BoneBlock className="h-1 w-1 rounded-full" />
                  <Bone className="h-3 w-10" />
                </div>
                <Bone className="mt-3 h-5 w-4/5 rounded-lg" />
                <div className="mt-3 space-y-2">
                  <Bone className="h-3.5 w-full" />
                  <Bone className="h-3.5 w-[92%]" />
                  <Bone className="h-3.5 w-2/3" />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {Array.from({ length: 3 }).map((_, j) => (
                    <Bone key={j} className="h-5 w-16 rounded-full" />
                  ))}
                </div>
                <Bone className="mt-4 h-4 w-32" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhyUsSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="relative overflow-hidden bg-surface py-20 sm:py-24"
    >
      <div className="pointer-events-none absolute -top-20 right-0 h-80 w-80 rounded-full bg-primary/5 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-36 -left-24 h-72 w-72 rounded-full bg-blue-200/20 blur-[100px]" />

      <div className="relative mx-auto max-w-6xl px-6">
        <HeadingSkeleton align="center" />

        <div className="mt-12 grid auto-rows-fr gap-4 sm:mt-14 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "flex min-h-52 flex-col rounded-3xl border p-6 sm:p-7",
                i === 0
                  ? "border-primary/20 bg-primary-50/80"
                  : "border-slate-200/80 bg-white/90 shadow-sm",
              )}
            >
              <BoneBlock className="h-12 w-12 rounded-2xl" />
              <Bone className="mt-5 h-5 w-3/5 max-w-52 rounded-lg" />
              <div className="mt-3 space-y-2">
                <Bone className="h-3.5 w-full" />
                <Bone className="h-3.5 w-[86%]" />
                <Bone className="h-3.5 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProcessSkeleton() {
  return (
    <section aria-hidden="true" className="relative bg-white py-24">
      <div className="mx-auto max-w-5xl px-6">
        <HeadingSkeleton align="center" />

        <div className="mt-14 hidden md:block">
          <div className="relative mx-auto max-w-3xl">
            <div className="absolute top-5 right-5 left-5 h-px bg-slate-200" />
            <div className="relative flex items-start justify-between">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex flex-col items-center gap-3">
                  <BoneBlock
                    className={cn(
                      "h-10 w-10 rounded-full",
                      i === 0 && "ring-4 ring-primary/10",
                    )}
                  />
                  <Bone className="h-3 w-16" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 rounded-3xl border border-slate-100 bg-surface p-8 text-center md:mt-16">
          <Bone className="mx-auto h-9 w-16 rounded-xl" />
          <Bone className="mx-auto mt-5 h-7 w-56 max-w-full rounded-lg" />
          <div className="mx-auto mt-4 max-w-xl space-y-2.5">
            <Bone className="mx-auto h-4 w-full" />
            <Bone className="mx-auto h-4 w-[84%]" />
          </div>
        </div>

        <div className="mt-10 space-y-4 md:hidden">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="rounded-3xl border border-slate-100 bg-surface p-6"
            >
              <Bone className="h-6 w-12 rounded-lg" />
              <Bone className="mt-3 h-5 w-44 max-w-full rounded-lg" />
              <div className="mt-3 space-y-2">
                <Bone className="h-3.5 w-full" />
                <Bone className="h-3.5 w-4/5" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProductsSkeleton() {
  return (
    <section aria-hidden="true" className="relative bg-surface py-24">
      <div className="mx-auto max-w-6xl px-6">
        <HeadingSkeleton align="left" action />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white sm:rounded-3xl"
            >
              <BoneBlock className="aspect-[16/9] w-full" />
              <div className="flex flex-1 flex-col p-3 sm:p-5">
                <div className="flex items-center gap-2">
                  <Bone className="h-4 w-20 rounded-full" />
                  <Bone className="h-3 w-16" />
                </div>
                <Bone className="mt-3 h-5 w-4/5 rounded-lg" />
                <div className="mt-2 space-y-2">
                  <Bone className="h-3.5 w-full" />
                  <Bone className="h-3.5 w-2/3" />
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <Bone className="h-5 w-24 rounded-lg" />
                  <Bone className="h-9 w-24 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function StatsSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="relative overflow-hidden bg-secondary py-20"
    >
      <div className="grid-lines absolute inset-0 opacity-[0.06]" />
      <div className="relative mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-2 gap-6 sm:gap-8 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center text-center">
              <BoneDark className="h-10 w-24 rounded-xl sm:h-12 sm:w-28" />
              <BoneDark className="mt-3 h-4 w-24 max-w-full" />
              <BoneDark className="mt-2 h-3 w-16" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function PricingSkeleton() {
  return (
    <section aria-hidden="true" className="relative bg-surface py-24">
      <div className="mx-auto max-w-6xl px-6">
        <HeadingSkeleton align="center" />

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={cn(
                "flex flex-col rounded-3xl border bg-white p-7",
                i === 1
                  ? "border-primary/30 shadow-xl shadow-primary/10 lg:-translate-y-3"
                  : "border-slate-200",
              )}
            >
              <Bone className="h-6 w-32 rounded-lg" />
              <Bone className="mt-3 h-4 w-4/5" />

              <div className="mt-5 border-y border-dashed border-slate-200 py-5">
                <Bone className="h-4 w-28" />
                <Bone className="mt-2 h-3 w-40 max-w-full" />
              </div>

              <div className="mt-6 space-y-3">
                {Array.from({ length: 4 }).map((_, j) => (
                  <div key={j} className="flex items-center gap-2.5">
                    <BoneBlock className="h-5 w-5 shrink-0 rounded-full" />
                    <Bone
                      className={cn(
                        "h-3.5",
                        j % 2 === 0 ? "w-4/5" : "w-3/5",
                      )}
                    />
                  </div>
                ))}
              </div>

              <Bone className="mt-7 h-11 w-full rounded-full" />
            </div>
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <Bone className="h-11 w-64 max-w-full rounded-full" />
        </div>
      </div>
    </section>
  );
}

function FaqSkeleton() {
  return (
    <section aria-hidden="true" className="relative bg-white py-24">
      <div className="mx-auto max-w-3xl px-6">
        <HeadingSkeleton align="center" />

        <div className="mt-12 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4"
            >
              <Bone
                className={cn(
                  "h-4",
                  i % 2 === 0 ? "w-3/4" : "w-2/3",
                )}
              />
              <BoneBlock className="h-5 w-5 shrink-0 rounded-md" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CtaSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="relative bg-white py-14 sm:px-6 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-primary-dark px-5 py-12 shadow-xl shadow-primary/25 sm:rounded-[2.5rem] sm:px-10 sm:py-14 sm:shadow-2xl sm:shadow-primary/30 lg:px-14 lg:py-16">
          <div className="grid-lines absolute inset-0 opacity-10" />
          <div className="relative mx-auto flex max-w-2xl flex-col items-center text-center">
            <BoneDark className="h-8 w-full max-w-md rounded-xl sm:h-10" />
            <BoneDark className="mt-3 h-8 w-3/4 max-w-sm rounded-xl sm:h-10" />

            <div className="mt-4 w-full space-y-2.5">
              <BoneDark className="mx-auto h-4 w-full max-w-lg" />
              <BoneDark className="mx-auto h-4 w-3/4 max-w-sm" />
            </div>

            <div className="mt-8 flex w-full flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center">
              <BoneDark className="h-12 w-full rounded-full sm:w-48" />
              <BoneDark className="h-12 w-full rounded-full sm:w-44" />
            </div>

            <BoneDark className="mt-6 h-3.5 w-56 max-w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}

function FooterSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden border-t border-slate-200 bg-surface"
    >
      <div className="pointer-events-none absolute -top-32 left-1/2 h-64 w-[36rem] max-w-full -translate-x-1/2 rounded-full bg-primary/10 blur-[100px]" />

      <div className="relative mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <BoneBlock className="h-8 w-8 rounded-xl" />
              <Bone className="h-4 w-24" />
            </div>
            <div className="mt-4 space-y-2.5">
              <Bone className="h-3.5 w-full max-w-xs" />
              <Bone className="h-3.5 w-4/5 max-w-xs" />
              <Bone className="h-3.5 w-3/5 max-w-xs" />
            </div>
            <div className="mt-5 flex gap-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <BoneBlock key={i} className="h-9 w-9 rounded-full" />
              ))}
            </div>
          </div>

          {Array.from({ length: 3 }).map((_, col) => (
            <div key={col}>
              <Bone className="h-4 w-24" />
              <div className="mt-4 space-y-2.5">
                {Array.from({ length: 5 }).map((_, row) => (
                  <Bone
                    key={row}
                    className={cn(
                      "h-3.5",
                      row % 2 === 0 ? "w-28" : "w-24 max-w-full",
                    )}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-3xl border border-slate-200 bg-white p-6">
          <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <Bone className="h-4 w-56 max-w-full" />
              <Bone className="mt-2 h-3 w-72 max-w-full" />
            </div>
            <div className="flex gap-2 md:w-[420px]">
              <Bone className="h-11 flex-1 rounded-full" />
              <Bone className="h-11 w-24 shrink-0 rounded-full" />
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row">
          <Bone className="h-3 w-56 max-w-full" />
          <Bone className="h-3 w-44 max-w-full" />
        </div>
      </div>
    </div>
  );
}

export function LandingSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      aria-busy="true"
      data-landing-skeleton=""
      className="min-h-screen overflow-hidden bg-white"
    >
      <span className="sr-only">Memuat halaman beranda LKTech…</span>
      <div aria-hidden="true">
        <NavbarSkeleton />
        <HeroSkeleton />
        <ShowcaseSkeleton />
        <ServicesSkeleton />
        <TechnologiesSkeleton />
        <PortfolioSkeleton />
        <WhyUsSkeleton />
        <ProcessSkeleton />
        <ProductsSkeleton />
        <StatsSkeleton />
        <PricingSkeleton />
        <FaqSkeleton />
        <CtaSkeleton />
        <FooterSkeleton />
      </div>
    </div>
  );
}
