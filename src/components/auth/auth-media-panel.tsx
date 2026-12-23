"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play, ShieldCheck } from "lucide-react";

const POSTER_SRC = "/login/login-background-poster.webp";
const VIDEO_SRC = "/login/login-background.mp4";

type MediaCopy = {
  badge: string;
  tag: string;
  heading: string;
  description: string;
  stats: Array<{ value: string; label: string }>;
  footnote: string;
};

/**
 * Salinan jujur sesuai fitur aktual repo: tidak mengklaim sertifikasi ISO,
 * SLA, atau jumlah klien yang belum terverifikasi di data/statistik.
 */
const COPY: Record<"user" | "admin", MediaCopy> = {
  user: {
    badge: "Akses Terlindungi",
    tag: "Portal Klien",
    heading: "Satu Akses untuk Pesanan, Tools & Solusi Digital.",
    description:
      "Kelola pesanan, akses tools browser yang diproses lokal, dan nikmati layanan digital LKTech dalam satu akun yang aman.",
    stats: [
      { value: "HTTPS", label: "Koneksi terenkripsi" },
      { value: "Lokal", label: "Proses 100% di browser" },
      { value: "Google", label: "Autentikasi akun" },
    ],
    footnote: "Dibangun untuk bisnis & tim di seluruh Indonesia.",
  },
  admin: {
    badge: "Akses Tim Internal",
    tag: "Konsol Admin",
    heading: "Kendalikan Konten, Lead & Operasional dari Satu Konsol.",
    description:
      "Pantau leads, kelola katalog konten, dan jaga situs LKTech tetap rapi dengan akses admin yang dibatasi peran.",
    stats: [
      { value: "RBAC", label: "Akses berbasis peran" },
      { value: "Audit", label: "Riwayat perubahan" },
      { value: "CSP", label: "Nonce per request" },
    ],
    footnote: "Akses khusus tim yang terdaftar dan berwenang.",
  },
};

type NetworkInformationLike = {
  saveData?: boolean;
  effectiveType?: string;
};

/**
 * Panel media kanan: video background lokal (desktop, motion normal, bukan
 * hemat data) dengan fallback poster/gambar di semua kondisi lain. Video
 * dimuat tertunda setelah render awal agar tidak mengganggu LCP/form, dan
 * tersedia tombol jeda/mainkan (WCAG 2.2.2).
 */
export function AuthMediaPanel({ variant }: { variant: "user" | "admin" }) {
  const copy = COPY[variant];
  const [showVideo, setShowVideo] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (
      navigator as Navigator & { connection?: NetworkInformationLike }
    ).connection;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const update = () => {
      if (timer) clearTimeout(timer);
      const effectiveType = connection?.effectiveType ?? "";
      const saveData =
        Boolean(connection?.saveData) || /(^|-)2g$/.test(effectiveType);
      if (!desktop.matches || reduced.matches || saveData) {
        setShowVideo(false);
        return;
      }
      // Tunda pemuatan video agar poster + form tampil lebih dulu.
      timer = setTimeout(() => setShowVideo(true), 350);
    };

    update();
    desktop.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      if (timer) clearTimeout(timer);
      desktop.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setPaused(false);
      void video.play().catch(() => setPaused(true));
    } else {
      video.pause();
      setPaused(true);
    }
  };

  return (
    <aside
      aria-label={
        variant === "admin" ? "Sorotan konsol admin" : "Sorotan portal klien"
      }
      className="relative isolate flex min-h-[22rem] flex-col overflow-hidden bg-[#001a4d] text-white sm:min-h-[24rem] lg:min-h-screen"
    >
      <Image
        src={POSTER_SRC}
        alt=""
        aria-hidden="true"
        fill
        priority
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="object-cover"
      />

      {showVideo && !videoFailed && (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster={POSTER_SRC}
          aria-hidden="true"
          tabIndex={-1}
          onError={() => setVideoFailed(true)}
          onPlay={() => setPaused(false)}
          onPause={() => setPaused(true)}
          onLoadedData={() => setPaused(videoRef.current?.paused ?? false)}
        >
          <source
            src={VIDEO_SRC}
            type="video/mp4"
            onError={() => setVideoFailed(true)}
          />
        </video>
      )}

      {/* Overlay biru gelap agar teks tetap kontras di atas video/gambar. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#00143d]/80 via-[#00246b]/60 to-[#001030]/90"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#001a4d]/75 via-transparent to-transparent"
      />

      <div className="relative z-10 flex flex-1 flex-col p-5 sm:p-9 lg:p-12 xl:p-14">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-primary shadow-sm">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.badge}
          </span>
          <span className="text-xs font-medium tracking-wide text-white/85">
            {copy.tag}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-center py-8 lg:py-14">
          <div className="max-w-xl">
            <h2 className="text-2xl leading-[1.12] font-bold tracking-[-0.03em] text-white sm:text-3xl lg:text-[2.5rem] xl:text-[2.75rem]">
              {copy.heading}
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/80 sm:text-[15px] lg:mt-5 lg:text-base">
              {copy.description}
            </p>

            <dl className="mt-7 grid grid-cols-3 gap-3 border-t border-white/25 pt-5 sm:gap-6 lg:mt-9 lg:pt-7">
              {copy.stats.map((item) => (
                <div key={item.label} className="min-w-0">
                  <dt className="text-lg leading-tight font-bold text-white sm:text-2xl lg:text-[1.75rem]">
                    {item.value}
                  </dt>
                  <dd className="mt-1 text-[11px] leading-snug text-white/75 sm:text-xs">
                    {item.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="flex items-end justify-between gap-4">
          <p className="text-xs leading-relaxed text-white/75">
            {copy.footnote}
          </p>
          {showVideo && !videoFailed && (
            <button
              type="button"
              onClick={togglePlayback}
              aria-label={
                paused ? "Mainkan video latar belakang" : "Jeda video latar belakang"
              }
              title={paused ? "Mainkan latar belakang" : "Jeda latar belakang"}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/20 focus-visible:outline-white"
            >
              {paused ? (
                <Play className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Pause className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
