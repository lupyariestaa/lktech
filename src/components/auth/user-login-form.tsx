"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Info, Loader2, ShieldCheck } from "lucide-react";
import {
  getClientAuth,
  getIdToken,
  googleResetPasswordUrl,
  setAuthPersistence,
  signInWithGoogle,
} from "@/lib/auth";
import { normalizeAuthError } from "@/lib/auth-errors";
import { useAuth } from "@/components/auth-provider";
import { GoogleIcon } from "@/components/auth/google-icon";

const primaryButton =
  "inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-[10px] bg-primary px-6 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(0,78,223,0.65)] transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

const secondaryButton =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] border border-slate-200 bg-white px-6 text-sm font-semibold text-secondary transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2";

/**
 * Form login USER — khusus akun Google.
 *
 * Tidak ada registrasi email/password. Satu tombol utama membuka pemilih akun
 * Google. Checkbox "Pertahankan sesi masuk" mengatur persistensi Firebase
 * Auth (local vs session).
 */
export function UserLoginForm({
  redirectTo = "/akun",
}: {
  redirectTo?: string;
}) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Sudah login → langsung ke tujuan.
  useEffect(() => {
    if (!loading && user) {
      router.replace(redirectTo);
    }
  }, [loading, user, router, redirectTo]);

  /** Simpan profil (best-effort) lalu arahkan ke tujuan. */
  const finish = async () => {
    try {
      const token = await getIdToken();
      const current = getClientAuth()?.currentUser;
      if (token && current) {
        await fetch("/api/user/profile", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            displayName: current.displayName ?? "",
            photoURL: current.photoURL ?? "",
          }),
        });
      }
    } catch {
      /* profil bersifat best-effort; jangan blokir login */
    }
    router.replace(redirectTo);
  };

  const onGoogle = async () => {
    setError(null);
    setBusy(true);
    try {
      await setAuthPersistence(remember);
      await signInWithGoogle();
      await finish();
    } catch (err) {
      setError(normalizeAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full">
      <div>
        <p className="text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
          Akses Klien &amp; Tim
        </p>
        <h1
          id="user-login-title"
          className="mt-3 text-[2rem] leading-[1.1] font-bold text-secondary sm:text-[2.5rem]"
        >
          Selamat Datang Kembali
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
          Masuk untuk mengakses konsol teknologi dan solusi digital LKTech.
        </p>
      </div>

      <div className="mt-7 flex items-start gap-2.5 rounded-[10px] border border-primary-100 bg-primary-50/70 px-4 py-3 text-[13px] leading-relaxed text-slate-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <p>
          Login pelanggan memakai akun Google — tanpa membuat kata sandi baru.
          Akses bisa dipulihkan lewat akun Google Anda.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-4">
        <button
          type="button"
          onClick={onGoogle}
          disabled={busy}
          aria-busy={busy}
          className={primaryButton}
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <span className="grid h-5 w-5 place-items-center rounded-full bg-white">
              <GoogleIcon className="h-3.5 w-3.5" />
            </span>
          )}
          {busy ? "Menghubungkan..." : "Lanjutkan dengan Google"}
        </button>

        {error && (
          <div
            role="alert"
            aria-live="assertive"
            className="flex items-start gap-2.5 rounded-[10px] bg-rose-50 px-4 py-3 text-sm text-rose-600"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[13px]">
          <label className="inline-flex cursor-pointer items-center gap-2 text-slate-600">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              disabled={busy}
              className="h-4 w-4 rounded border-slate-300 accent-[#004edf]"
            />
            Pertahankan sesi masuk
          </label>
          <a
            href={googleResetPasswordUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary hover:underline"
          >
            Lupa kata sandi?
          </a>
        </div>

        <Link href="/admin/login" className={secondaryButton}>
          <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
          Masuk sebagai Admin
        </Link>
      </div>

      <p className="mt-5 text-xs leading-relaxed text-muted">
        Akun pelanggan terpisah dari akun admin. Autentikasi diproses melalui
        Google Firebase Authentication.
      </p>
    </div>
  );
}
