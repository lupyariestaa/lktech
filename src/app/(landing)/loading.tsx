import { LandingSkeleton } from "@/components/landing-skeleton";

/**
 * Loading boundary khusus beranda (`/`) — berada di route group `(landing)`
 * sehingga skeleton landing hanya dipakai oleh homepage dan tidak mengubah
 * fallback rute publik lain (yang tetap memakai `src/app/loading.tsx`).
 *
 * CSS murni + Server Component: tidak ada JS/aset jaringan tambahan. Saat
 * halaman selesai dirender, boundary ini otomatis diganti konten beranda
 * (termasuk `IntroLoader` yang tetap tampil sekali per sesi tab).
 */
export default function LandingLoading() {
  return <LandingSkeleton />;
}
