"use client";

import { motion } from "framer-motion";
import { ArrowRight, MessageCircle } from "lucide-react";
import { COMPANY } from "@/lib/content";
import { ButtonAnchor } from "@/components/ui/button";
import { TrackedWaButton } from "@/components/tracked-wa-button";
import { waLink, WA_MESSAGES } from "@/lib/whatsapp";
import { useSettings } from "@/components/settings-provider";
import { useReducedMotionPreference } from "@/lib/intro";

export function CtaContact() {
  const settings = useSettings();
  const reduced = useReducedMotionPreference();

  return (
    <section id="kontak" className="relative scroll-mt-24 bg-white py-14 sm:px-6 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 40 }}
          whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-primary-dark px-5 py-12 shadow-xl shadow-primary/25 sm:rounded-[2.5rem] sm:px-10 sm:py-14 sm:shadow-2xl sm:shadow-primary/30 lg:px-14 lg:py-16"
        >
          {/* decorative */}
          <div className="grid-lines absolute inset-0 opacity-10" />
          <motion.div
            className="pointer-events-none absolute -top-20 -right-10 h-72 w-72 rounded-full bg-white/15 blur-3xl"
            animate={
              reduced
                ? undefined
                : { scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }
            }
            transition={
              reduced
                ? undefined
                : { duration: 8, repeat: Infinity, ease: "easeInOut" }
            }
          />
          <div className="pointer-events-none absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

          <div className="relative mx-auto max-w-2xl text-center">
            <h2 className="text-[1.625rem] leading-[1.15] font-bold text-white sm:text-4xl lg:text-[2.6rem] lg:leading-tight">
              Wujudkan ide digital Anda bersama {COMPANY.name}
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-white/85 sm:mt-4 sm:text-base">
              Konsultasi gratis, tanpa komitmen. Ceritakan kebutuhan Anda dan
              kami bantu temukan solusi terbaiknya.
            </p>

            <div className="mt-7 flex flex-col items-stretch gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
              <ButtonAnchor
                href="/kontak"
                variant="white"
                size="lg"
                className="group w-full whitespace-nowrap sm:w-auto"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Mulai Konsultasi
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </ButtonAnchor>
              <TrackedWaButton
                location="cta-contact"
                href={waLink(WA_MESSAGES.general, settings.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                size="lg"
                className="w-full border border-white/30 bg-white/10 whitespace-nowrap text-white backdrop-blur hover:bg-white/20 sm:w-auto"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Chat via WhatsApp
              </TrackedWaButton>
            </div>

            <p className="mt-5 text-sm break-words text-white/75 sm:mt-6">
              Atau kirim email ke{" "}
              <a
                href={`mailto:${settings.email}`}
                className="font-medium text-white underline underline-offset-2"
              >
                {settings.email}
              </a>
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
