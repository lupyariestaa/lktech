import type { ReactNode } from "react";
import Link from "next/link";
import { Globe } from "lucide-react";
import { AuthMediaPanel } from "@/components/auth/auth-media-panel";
import { Logo } from "@/components/logo";
import { COMPANY } from "@/lib/content";

type AuthShellProps = {
  /** Varian konten panel media kanan (klien vs admin). */
  variant: "user" | "admin";
  /** ID heading utama untuk `aria-labelledby` pada `<main>`. */
  labelledBy: string;
  children: ReactNode;
};

/**
 * Shell login split-screen: form di kiri (latar putih) dan panel media
 * video/gambar di kanan. Di mobile panel media tampil sebagai band ringkas di
 * bawah form; form tetap elemen pertama agar fokus pengguna tidak terganggu.
 */
export function AuthShell({ variant, labelledBy, children }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-white text-secondary lg:grid lg:grid-cols-2">
      <div className="flex min-h-[100svh] flex-col lg:min-h-screen">
        <header className="flex items-center justify-between gap-4 px-5 pt-5 sm:px-10 sm:pt-7 lg:px-14 lg:pt-9 xl:px-16">
          <Logo variant="full" href="/" height={36} />
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-secondary shadow-sm"
            aria-label="Bahasa Indonesia"
            title="Bahasa Indonesia"
          >
            <Globe className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
            ID
          </span>
        </header>

        <main
          id="konten"
          aria-labelledby={labelledBy}
          className="flex flex-1 items-center px-5 py-8 sm:px-10 sm:py-10 lg:px-14 xl:px-24"
        >
          <div className="mx-auto w-full max-w-[28rem]">{children}</div>
        </main>

        <footer className="flex flex-col gap-2 px-5 pb-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-14 lg:pb-9 xl:px-16">
          <p>© {COMPANY.year} LKTech Digital Solutions</p>
          <Link
            href="/kontak"
            className="w-fit font-semibold text-primary hover:underline"
          >
            Butuh bantuan?
          </Link>
        </footer>
      </div>

      <AuthMediaPanel variant={variant} />
    </div>
  );
}
