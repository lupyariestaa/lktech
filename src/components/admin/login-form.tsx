"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from "firebase/auth";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import {
  getClientAuth,
  setAuthPersistence,
  signInWithGoogle,
} from "@/lib/auth";
import { normalizeAuthError } from "@/lib/auth-errors";
import { startAdminSession } from "@/lib/admin-fetch";
import { useAuth } from "@/components/auth-provider";
import { GoogleIcon } from "@/components/auth/google-icon";

const fieldBase =
  "h-12 w-full rounded-[10px] border border-slate-200 bg-white px-3.5 text-sm text-secondary shadow-[0_1px_2px_rgba(15,23,42,0.03)] placeholder:text-slate-400 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25";

const primaryButton =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-primary px-6 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(0,78,223,0.65)] transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70";

const secondaryButton =
  "inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-[10px] border border-slate-200 bg-white px-6 text-sm font-semibold text-secondary transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

const RESET_NOTICE =
  "Jika email terdaftar, tautan reset kata sandi sudah dikirim.";

export function LoginForm({ redirectTo = "/admin/leads" }: { redirectTo?: string }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);

  // Bila sudah login (dan sesi valid), langsung ke dashboard.
  useEffect(() => {
    if (!loading && user) {
      (async () => {
        const ok = await startAdminSession();
        router.replace(ok ? redirectTo : "/admin/login");
      })();
    }
  }, [loading, user, router, redirectTo]);

  const onGoogle = async () => {
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      await setAuthPersistence(remember);
      await signInWithGoogle();
      const ok = await startAdminSession();
      if (ok) {
        router.replace(redirectTo);
      } else {
        setError("Akun ini tidak memiliki akses admin.");
      }
    } catch (err) {
      setError(normalizeAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const auth = getClientAuth();
      if (!auth) throw new Error("Firebase belum dikonfigurasi.");
      await setAuthPersistence(remember);
      // Hanya login — pendaftaran mandiri dinonaktifkan (akun admin dibuat
      // manual lewat Firebase Console).
      await signInWithEmailAndPassword(auth, email, password);
      const ok = await startAdminSession();
      if (ok) {
        router.replace(redirectTo);
      } else {
        setError("Akun ini tidak memiliki akses admin.");
      }
    } catch (err) {
      setError(normalizeAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const onResetPassword = async () => {
    const target = email.trim();
    if (!target) {
      setNotice(null);
      setError("Masukkan email kerja terlebih dahulu untuk memulihkan kata sandi.");
      emailRef.current?.focus();
      return;
    }
    setError(null);
    setNotice(null);
    setResetBusy(true);
    try {
      const auth = getClientAuth();
      if (!auth) throw new Error("Firebase belum dikonfigurasi.");
      await sendPasswordResetEmail(auth, target);
      setNotice(RESET_NOTICE);
    } catch (err) {
      // Jangan bocorkan apakah email terdaftar atau tidak.
      const code = (err as { code?: string } | null)?.code;
      if (code === "auth/user-not-found") {
        setNotice(RESET_NOTICE);
      } else {
        setError(normalizeAuthError(err));
      }
    } finally {
      setResetBusy(false);
    }
  };

  return (
    <div className="w-full">
      <div>
        <p className="text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
          Konsol Admin
        </p>
        <h1
          id="admin-login-title"
          className="mt-3 text-[2rem] leading-[1.1] font-bold text-secondary sm:text-[2.5rem]"
        >
          Selamat Datang Kembali
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
          Masuk untuk mengelola lead, konten, dan pengaturan dashboard LKTech.
        </p>
      </div>

      <form onSubmit={onSubmit} className="mt-7 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="admin-email"
            className="text-[13px] font-semibold text-secondary"
          >
            Email Kerja
          </label>
          <input
            ref={emailRef}
            id="admin-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@lktech.id"
            autoComplete="email"
            inputMode="email"
            disabled={busy}
            className={fieldBase}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="admin-password"
              className="text-[13px] font-semibold text-secondary"
            >
              Kata Sandi
            </label>
            <button
              type="button"
              onClick={onResetPassword}
              disabled={busy || resetBusy}
              className="text-xs font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-60"
            >
              {resetBusy ? "Mengirim..." : "Lupa kata sandi?"}
            </button>
          </div>
          <div className="relative">
            <input
              id="admin-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              disabled={busy}
              className={`${fieldBase} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={
                showPassword
                  ? "Sembunyikan kata sandi"
                  : "Tampilkan kata sandi"
              }
              aria-pressed={showPassword}
              disabled={busy}
              className="absolute top-1/2 right-1.5 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:bg-slate-50 hover:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:opacity-60"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <label className="inline-flex w-fit cursor-pointer items-center gap-2 text-[13px] text-slate-600">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            disabled={busy}
            className="h-4 w-4 rounded border-slate-300 accent-[#004edf]"
          />
          Pertahankan sesi masuk
        </label>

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

        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2.5 rounded-[10px] bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          >
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            {notice}
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          aria-busy={busy}
          className={primaryButton}
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {busy ? "Memproses..." : "Masuk Sekarang"}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-slate-200" />
        <span className="text-xs text-muted">atau</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <button
        type="button"
        onClick={onGoogle}
        disabled={busy}
        aria-busy={busy}
        className={secondaryButton}
      >
        <GoogleIcon className="h-[18px] w-[18px]" />
        Masuk dengan Google
      </button>

      <p className="mt-5 flex items-start gap-2 rounded-[10px] border border-slate-200 bg-surface px-4 py-3 text-xs leading-relaxed text-muted">
        <ShieldCheck
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
          aria-hidden="true"
        />
        <span>
          Hanya email yang terdaftar di{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px] text-secondary">
            ADMIN_EMAILS
          </code>{" "}
          yang bisa mengakses dashboard, meski berhasil login.
        </span>
      </p>
    </div>
  );
}
