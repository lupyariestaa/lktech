import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/admin/login-form";
import { isSafeInternalPath } from "@/lib/redirect";

export const metadata: Metadata = {
  title: "Masuk Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  // Tujuan hanya boleh path internal di area admin.
  const redirectTo =
    rawNext && isSafeInternalPath(rawNext) && rawNext.startsWith("/admin")
      ? rawNext
      : "/admin/leads";

  return (
    <AuthShell variant="admin" labelledBy="admin-login-title">
      <LoginForm redirectTo={redirectTo} />
    </AuthShell>
  );
}
