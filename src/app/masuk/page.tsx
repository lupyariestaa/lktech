import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { UserLoginForm } from "@/components/auth/user-login-form";
import { safeRedirectPath } from "@/lib/redirect";

export const metadata: Metadata = {
  title: "Masuk Akun",
  description:
    "Masuk ke akun LKTech Anda dengan Google untuk membeli produk, mengelola pesanan, dan mengakses tools.",
  robots: { index: false, follow: false },
};

export default async function MasukPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  // Hanya terima path relatif internal (cegah open-redirect).
  const redirectTo = safeRedirectPath(rawNext);

  return (
    <AuthShell variant="user" labelledBy="user-login-title">
      <UserLoginForm redirectTo={redirectTo} />
    </AuthShell>
  );
}
