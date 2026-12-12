"use client";

import { useState } from "react";
import { FileImage, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type QueueThumbnailProps = {
  /** Object URL lokal dari berkas antrean; boleh kosong. */
  src?: string;
  /** Tampilkan overlay spinner saat item sedang diproses. */
  busy?: boolean;
  className?: string;
};

/**
 * Thumbnail kecil untuk item antrean. Nama berkas di sebelahnya sudah
 * menjadi label, jadi gambar ditandai dekoratif (`alt=""`). Bila browser
 * tidak dapat menampilkan format (mis. AVIF/BMP lama), ikon berkas dipakai.
 */
export function QueueThumbnail({ src, busy = false, className }: QueueThumbnailProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <span
      className={cn(
        "relative mt-0.5 grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-200 bg-surface text-primary",
        className,
      )}
    >
      {showImage ? (
        <>
          {/* Object URL lokal; tidak ada permintaan jaringan. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover"
          />
        </>
      ) : (
        <FileImage className="h-4 w-4" aria-hidden="true" />
      )}
      {busy && (
        <span className="absolute inset-0 grid place-items-center bg-white/75">
          <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
        </span>
      )}
    </span>
  );
}
