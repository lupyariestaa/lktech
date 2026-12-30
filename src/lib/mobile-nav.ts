/**
 * Model & logika navigasi mobile (murni — tanpa impor ber-alias `@/` agar bisa
 * diuji lewat `node --experimental-strip-types`).
 *
 * Navigasi bawah hanya tampil di layar HP (<640px). Empat item utama mengapit
 * tombol tengah "Aksi Cepat" yang membuka bottom sheet berisi tautan cepat.
 */

export type BottomNavId = "home" | "services" | "products" | "account";

export type BottomNavItem = {
  id: BottomNavId;
  label: string;
  href: string;
};

/**
 * Urutan item kiri → kanan (tombol "Aksi Cepat" disisipkan setelah 2 item
 * pertama oleh komponen): Beranda · Layanan | Aksi Cepat | Produk · Saya.
 */
export const BOTTOM_NAV_ITEMS: readonly BottomNavItem[] = [
  { id: "home", label: "Beranda", href: "/" },
  { id: "services", label: "Layanan", href: "/layanan" },
  { id: "products", label: "Produk", href: "/produk" },
  { id: "account", label: "Saya", href: "/akun" },
];

export type QuickActionIcon =
  | "message"
  | "tag"
  | "ticket"
  | "cart"
  | "wrench"
  | "briefcase";

export type QuickAction = {
  label: string;
  description: string;
  href: string;
  icon: QuickActionIcon;
};

/** Daftar tautan cepat di bottom sheet "Aksi Cepat". */
export const QUICK_ACTIONS: readonly QuickAction[] = [
  {
    label: "Konsultasi Gratis",
    description: "Diskusi kebutuhan proyek Anda",
    href: "/kontak",
    icon: "message",
  },
  {
    label: "Lihat Harga",
    description: "Paket & estimasi biaya",
    href: "/harga",
    icon: "tag",
  },
  {
    label: "Promo & Kupon",
    description: "Penawaran yang berlaku",
    href: "/promo",
    icon: "ticket",
  },
  {
    label: "Keranjang",
    description: "Lanjutkan belanja Anda",
    href: "/keranjang",
    icon: "cart",
  },
  {
    label: "LKTech Tools",
    description: "Alat bantu gratis di browser",
    href: "/tools",
    icon: "wrench",
  },
  {
    label: "Portofolio",
    description: "Lihat hasil karya kami",
    href: "/portofolio",
    icon: "briefcase",
  },
];

/**
 * Tujuan tombol "Saya": dashboard admin bila admin login, dashboard akun bila
 * user login, atau halaman masuk bila belum login.
 */
export function resolveAccountHref(isSignedIn: boolean, isAdmin = false): string {
  if (isAdmin) return "/admin";
  return isSignedIn ? "/akun" : "/masuk";
}

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Apakah item navigasi bawah sedang aktif untuk pathname ini. */
export function isBottomNavActive(pathname: string, id: BottomNavId): boolean {
  switch (id) {
    case "home":
      return pathname === "/";
    case "services":
      return isActivePath(pathname, "/layanan");
    case "products":
      return isActivePath(pathname, "/produk");
    case "account":
      return (
        isActivePath(pathname, "/akun") || isActivePath(pathname, "/admin")
      );
  }
}

/** Preferensi tampil/sembunyi navigasi bawah (default: tampil). */
export const BOTTOM_NAV_STORAGE_KEY = "lktech:nav-bottom-enabled.v1";

/** Nilai localStorage → boolean. Apa pun selain "0"/"false" berarti tampil. */
export function parseBottomNavEnabled(raw: string | null | undefined): boolean {
  return raw !== "0" && raw !== "false";
}

export const MOBILE_CHROME_TOP_SAFE = 32;
export const MOBILE_CHROME_HIDE_AFTER = 96;
export const MOBILE_CHROME_HIDE_DELTA = 8;
export const MOBILE_CHROME_SHOW_DELTA = 4;

/**
 * Tentukan apakah top bar + bottom nav mobile harus sembunyi saat scroll.
 * Sembunyi ketika pengguna scroll ke bawah melewati ambang; muncul lagi
 * begitu scroll ke atas sedikit (atau kembali dekat puncak halaman).
 */
export function nextMobileChromeHidden({
  lastY,
  y,
  hidden,
}: {
  lastY: number;
  y: number;
  hidden: boolean;
}): boolean {
  if (y <= MOBILE_CHROME_TOP_SAFE) return false;
  const delta = y - lastY;
  if (delta > MOBILE_CHROME_HIDE_DELTA && y > MOBILE_CHROME_HIDE_AFTER) {
    return true;
  }
  if (delta < -MOBILE_CHROME_SHOW_DELTA) return false;
  return hidden;
}
