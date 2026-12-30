import Link from "next/link";
import { ArrowRight, Check, MapPin, MessageCircle, Sparkles } from "lucide-react";
import { FaqAccordion } from "@/components/faq-accordion";
import type { PriorityLocalPage } from "@/lib/local-seo-tasikmalaya";
import type { ServicePackage } from "@/lib/services";

/**
 * Bagian konten halaman prioritas SEO lokal (Tasikmalaya × Pembuatan Website).
 * Server component murni — konten berasal dari `local-seo-tasikmalaya.ts`.
 */
export function PriorityLocalSections({
  content,
  packages,
  serviceSlug,
  serviceTitle,
}: {
  content: PriorityLocalPage;
  packages: readonly ServicePackage[];
  serviceSlug: string;
  serviceTitle: string;
}) {
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-4xl px-6 py-16">
        {/* Pembuka lokal */}
        <section>
          <h2 className="text-xl font-bold text-secondary">
            {content.intro.heading}
          </h2>
          <div className="mt-4 flex flex-col gap-4">
            {content.intro.paragraphs.map((p, i) => (
              <p key={i} className="text-sm leading-relaxed text-slate-700">
                {p}
              </p>
            ))}
          </div>
          <dl className="mt-6 grid gap-3 rounded-2xl border border-slate-100 bg-surface p-5 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs font-semibold tracking-wide text-muted uppercase">
                Basis
              </dt>
              <dd className="mt-1 font-medium text-secondary">
                Padakembang, Kab. Tasikmalaya
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wide text-muted uppercase">
                Area Layanan
              </dt>
              <dd className="mt-1 font-medium text-secondary">
                Kota &amp; Kabupaten Tasikmalaya
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wide text-muted uppercase">
                Luar Kota
              </dt>
              <dd className="mt-1 font-medium text-secondary">
                Remote via WhatsApp &amp; email
              </dd>
            </div>
          </dl>
        </section>

        {/* Kebutuhan bisnis lokal */}
        <section className="mt-12">
          <h2 className="text-xl font-bold text-secondary">
            {content.needs.heading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            {content.needs.intro}
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {content.needs.items.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-100 bg-surface p-5"
              >
                <h3 className="flex items-center gap-2 text-sm font-bold text-secondary">
                  <Sparkles
                    className="h-3.5 w-3.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Jenis website */}
        <section className="mt-12">
          <h2 className="text-xl font-bold text-secondary">
            {content.websiteTypes.heading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            {content.websiteTypes.intro}
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {content.websiteTypes.items.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
              >
                <h3 className="text-sm font-bold text-secondary">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold">
            <Link
              href={`/layanan/${serviceSlug}#paket`}
              className="inline-flex items-center gap-1.5 text-primary hover:underline"
            >
              Detail {serviceTitle}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/harga"
              className="inline-flex items-center gap-1.5 text-primary hover:underline"
            >
              Lihat halaman harga
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Alasan lokal */}
        <section className="mt-12 rounded-3xl border border-primary-100 bg-primary-50/50 p-6 sm:p-7">
          <h2 className="text-sm font-bold text-secondary">
            {content.reasons.heading}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            {content.reasons.intro}
          </p>
          <ul className="mt-4 flex flex-col gap-3">
            {content.reasons.items.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-white">
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
                <span className="text-sm leading-relaxed text-slate-700">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Alur kerja */}
        <section className="mt-12">
          <h2 className="text-xl font-bold text-secondary">
            {content.process.heading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            {content.process.intro}
          </p>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2">
            {content.process.steps.map((step, i) => (
              <li
                key={step.title}
                className="rounded-2xl border border-slate-100 bg-surface p-5"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <h3 className="text-sm font-bold text-secondary">
                    {step.title}
                  </h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Paket & estimasi */}
        <section className="mt-12">
          <h2 className="text-xl font-bold text-secondary">
            {content.packages.heading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            {content.packages.intro}
          </p>
          {packages.length > 0 && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {packages.slice(0, 3).map((p) => (
                <div
                  key={p.name}
                  className="flex flex-col rounded-2xl border border-slate-100 bg-surface p-5"
                >
                  <span className="text-sm font-bold text-secondary">{p.name}</span>
                  <span className="mt-1 text-xs text-muted">{p.suitedFor}</span>
                  <ul className="mt-3 flex flex-col gap-1.5">
                    {p.points.slice(0, 4).map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2 text-xs text-slate-600"
                      >
                        <Check
                          className="mt-0.5 h-3 w-3 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
          <p className="mt-4 text-sm leading-relaxed text-slate-700">
            {content.packages.detail}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {content.packages.note}
          </p>
          <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold">
            <Link
              href={`/layanan/${serviceSlug}#paket`}
              className="inline-flex items-center gap-1.5 text-primary hover:underline"
            >
              Bandingkan paket lengkap
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/kontak"
              className="inline-flex items-center gap-1.5 text-primary hover:underline"
            >
              Konsultasi kebutuhan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Cakupan area */}
        <section className="mt-12">
          <h2 className="flex items-center gap-2 text-xl font-bold text-secondary">
            <MapPin className="h-5 w-5 text-primary" aria-hidden="true" />
            {content.coverage.heading}
          </h2>
          <div className="mt-4 flex flex-col gap-4">
            {content.coverage.paragraphs.map((p, i) => (
              <p key={i} className="text-sm leading-relaxed text-slate-700">
                {p}
              </p>
            ))}
          </div>
          <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {content.coverage.points.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary-50 text-primary">
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
                <span className="text-sm leading-relaxed text-slate-700">
                  {point}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <Link
              href="/kontak"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-secondary transition-colors hover:border-primary/30 hover:text-primary"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Hubungi LKTech
            </Link>
          </div>
        </section>

        {/* FAQ lokal */}
        <section className="mt-12 border-t border-slate-200 pt-10">
          <h2 className="text-xl font-bold text-secondary">
            Pertanyaan seputar jasa pembuatan website di Tasikmalaya
          </h2>
          <div className="mt-6">
            <FaqAccordion items={content.faqs} />
          </div>
        </section>
      </div>
    </div>
  );
}
