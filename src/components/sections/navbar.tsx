"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import {
  ChevronDown,
  Menu,
  X,
  MessageCircle,
  ShoppingCart,
  UserRound,
  LayoutDashboard,
  PanelBottom,
} from "lucide-react";
import {
  buildNavMenu,
  isExactHref,
  isNavChildActive,
  isNavItemActive,
  type NavItem,
} from "@/lib/nav";
import { nextMobileChromeHidden } from "@/lib/mobile-nav";
import { inertOtherBodyChildren } from "@/lib/background-inert";
import { SERVICES } from "@/lib/services";
import { waLink, WA_MESSAGES } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { getIdToken } from "@/lib/auth";
import { useReducedMotionPreference } from "@/lib/intro";
import {
  setBottomNavEnabled,
  useBottomNavEnabled,
} from "@/lib/bottom-nav-preference";
import { ButtonAnchor } from "@/components/ui/button";
import { TrackedWaButton } from "@/components/tracked-wa-button";
import { Logo } from "@/components/logo";
import { useSettings } from "@/components/settings-provider";
import { useCart } from "@/components/cart-provider";
import { useAuth } from "@/components/auth-provider";
import { useIntroDone } from "@/components/intro-gate";
import { MobileBottomNav } from "@/components/sections/mobile-bottom-nav";

/** Nilai `aria-current` yang tepat untuk tautan aktif (page vs section). */
function ariaCurrent(
  pathname: string,
  href: string,
  active: boolean,
): "page" | "true" | undefined {
  if (!active) return undefined;
  return isExactHref(pathname, href) ? "page" : "true";
}

/**
 * Item navbar desktop. Bila punya `children`, tampil sebagai dropdown saat
 * hover/fokus (via state, agar bisa diakses keyboard). Panel ditutup saat fokus
 * keluar dari item, saat Esc ditekan, atau saat mouse meninggalkan item (kecuali
 * fokus keyboard sedang berada di dalam item).
 */
function DesktopItem({
  item,
  pathname,
  open,
  onOpen,
  onClose,
  panelId,
}: {
  item: NavItem;
  pathname: string;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  panelId: string;
}) {
  const itemRef = useRef<HTMLLIElement>(null);
  const triggerRef = useRef<HTMLAnchorElement>(null);
  const active = isNavItemActive(pathname, item);

  const linkClass = cn(
    "group relative inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200",
    active
      ? "bg-primary-50 text-primary"
      : "text-slate-600 hover:bg-slate-100/80 hover:text-secondary",
  );

  if (!item.children) {
    return (
      <li>
        <Link
          href={item.href}
          className={linkClass}
          aria-current={ariaCurrent(pathname, item.href, active)}
        >
          {item.label}
        </Link>
      </li>
    );
  }

  return (
    <li
      ref={itemRef}
      className="relative"
      onMouseEnter={onOpen}
      onMouseLeave={() => {
        // Jangan tutup bila fokus keyboard sedang berada di dalam item
        // (mis. pengguna hybrid mouse + keyboard).
        if (!itemRef.current?.contains(document.activeElement)) onClose();
      }}
      onFocus={onOpen}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          onClose();
          triggerRef.current?.focus();
        }
      }}
    >
      <Link
        ref={triggerRef}
        href={item.href}
        className={linkClass}
        aria-expanded={open}
        aria-controls={panelId}
        aria-current={ariaCurrent(pathname, item.href, active)}
      >
        {item.label}
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 opacity-70 transition-transform duration-300",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </Link>

      <div
        id={panelId}
        aria-hidden={open ? undefined : true}
        inert={open ? undefined : true}
        className={cn(
          "absolute top-full left-1/2 z-50 w-[21rem] -translate-x-1/2 pt-3 transition-all duration-200",
          open
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-1 opacity-0",
        )}
      >
        <ul className="max-h-[min(65dvh,27rem)] overflow-y-auto overscroll-contain rounded-2xl border border-slate-200/80 bg-white p-2 shadow-2xl shadow-slate-900/15">
          {item.children.map((child) => {
            const childActive = isNavChildActive(pathname, child);
            return (
              <li key={child.href}>
                <Link
                  href={child.href}
                  aria-current={ariaCurrent(pathname, child.href, childActive)}
                  className={cn(
                    "flex flex-col rounded-xl px-3 py-2.5 transition-colors",
                    childActive
                      ? "bg-primary-50"
                      : "hover:bg-slate-50",
                  )}
                >
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      childActive ? "text-primary" : "text-secondary",
                    )}
                  >
                    {child.label}
                  </span>
                  {child.description && (
                    <span className="mt-0.5 text-xs leading-snug text-muted">
                      {child.description}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [desktopOpenIdx, setDesktopOpenIdx] = useState<number | null>(null);
  const [mobileOpenIdx, setMobileOpenIdx] = useState<number | null>(null);
  const [menuPathname, setMenuPathname] = useState("");
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const bottomNavRef = useRef<HTMLElement>(null);
  const chromeHiddenRef = useRef(false);
  const lastScrollYRef = useRef(0);
  const reduced = useReducedMotionPreference();
  const bottomNavEnabled = useBottomNavEnabled();
  const pathname = usePathname();
  // Tutup panel saat rute berubah (mis. tombol back/forward). Disesuaikan
  // saat render (pola React) agar tidak memicu setState di dalam effect.
  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setOpen(false);
    setMobileOpenIdx(null);
    setDesktopOpenIdx(null);
  }
  const settings = useSettings();
  const { count, ready } = useCart();
  const { user } = useAuth();
  const isLanding = pathname === "/";
  const links = buildNavMenu(isLanding, SERVICES);
  // Entrance navbar ditahan sampai intro selesai. Bila intro dilewati
  // (sesi yang sama), `done` langsung true setelah hidrasi → navbar langsung
  // masuk tanpa menunggu delay 2,1 detik.
  const introDone = useIntroDone();

  // Apakah user yang login punya akses admin? Bila ya, ikon profil di navbar
  // diganti menjadi tautan ke dashboard admin (bukan profil user).
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    let active = true;
    (async () => {
      if (!user) {
        if (active) setIsAdmin(false);
        return;
      }
      try {
        const token = await getIdToken();
        if (!token) {
          if (active) setIsAdmin(false);
          return;
        }
        const res = await fetch("/api/admin/me", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (active) setIsAdmin(res.ok);
      } catch {
        if (active) setIsAdmin(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Sembunyikan top bar + bottom nav saat scroll ke bawah di HP (<640px) dan
  // munculkan lagi begitu scroll ke atas sedikit. Dianimasikan dengan GSAP.
  const applyChromeHidden = useCallback(
    (hidden: boolean) => {
      if (chromeHiddenRef.current === hidden) return;
      chromeHiddenRef.current = hidden;
      const duration = reduced ? 0 : 0.35;
      const ease = hidden ? "power2.inOut" : "power3.out";
      if (headerRef.current) {
        gsap.to(headerRef.current, {
          yPercent: hidden ? -100 : 0,
          duration,
          ease,
          overwrite: "auto",
        });
      }
      if (bottomNavRef.current) {
        gsap.to(bottomNavRef.current, {
          yPercent: hidden ? 160 : 0,
          duration,
          ease,
          overwrite: "auto",
        });
      }
    },
    [reduced],
  );

  const showChrome = useCallback(() => {
    lastScrollYRef.current = window.scrollY;
    applyChromeHidden(false);
  }, [applyChromeHidden]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    lastScrollYRef.current = window.scrollY;
    let raf = 0;

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      if (!mq.matches || open) {
        lastScrollYRef.current = y;
        applyChromeHidden(false);
        return;
      }
      const next = nextMobileChromeHidden({
        lastY: lastScrollYRef.current,
        y,
        hidden: chromeHiddenRef.current,
      });
      lastScrollYRef.current = y;
      applyChromeHidden(next);
    };
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(update);
    };
    const onMediaChange = () => {
      lastScrollYRef.current = window.scrollY;
      applyChromeHidden(false);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    mq.addEventListener("change", onMediaChange);
    return () => {
      window.removeEventListener("scroll", onScroll);
      mq.removeEventListener("change", onMediaChange);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [applyChromeHidden, open]);

  // Reset posisi chrome saat rute berubah atau drawer dibuka.
  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    applyChromeHidden(false);
  }, [pathname, applyChromeHidden]);

  useEffect(() => {
    if (!open) return;
    lastScrollYRef.current = window.scrollY;
    applyChromeHidden(false);
  }, [open, applyChromeHidden]);

  const closeMobile = useCallback((returnFocus = false) => {
    if (returnFocus) hamburgerRef.current?.focus();
    setOpen(false);
    setMobileOpenIdx(null);
  }, []);

  // Tutup menu mobile saat layar melebar ke desktop (≥1280px), dan reset
  // dropdown desktop saat menyempit ke mobile. Mencegah body tetap terkunci.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setOpen(false);
        setMobileOpenIdx(null);
      } else {
        setDesktopOpenIdx(null);
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Fokus awal masuk ke panel dialog saat drawer dibuka (hamburger tetap
  // menjadi bagian siklus fokus untuk menutup).
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel) return;
    const raf = window.requestAnimationFrame(() => {
      const first = panel.querySelector<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      first?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [open]);

  // Jadikan latar belakang (main, footer, bottom nav, skip link) `inert`
  // selama drawer terbuka. Header tetap aktif karena memuat tombol tutup;
  // logo & aksi top bar di-`inert` terpisah lewat JSX.
  useEffect(() => {
    if (!open) return;
    return inertOtherBodyChildren([
      headerRef.current,
      panelRef.current,
      backdropRef.current,
    ]);
  }, [open]);

  // Saat drawer mobile terbuka: kunci scroll body, tangani Esc, dan jaga fokus
  // keyboard tetap di dalam (hamburger + panel) — background tidak ikut fokus.
  useEffect(() => {
    if (!open) return;

    const body = document.body;
    const header = headerRef.current;
    const prevOverflow = body.style.overflow;
    const prevPaddingRight = body.style.paddingRight;
    const prevHeaderPaddingRight = header?.style.paddingRight ?? "";
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = "hidden";
    if (scrollbar > 0) {
      body.style.paddingRight = `${scrollbar}px`;
      // Kompensasi agar isi header tidak bergeser saat scrollbar menghilang.
      if (header) header.style.paddingRight = `${scrollbar}px`;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMobile(true);
        return;
      }
      if (e.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = [
        hamburgerRef.current,
        ...Array.from(
          panel.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
        ).filter(
          (el) => !el.closest("[inert]") && el.getClientRects().length > 0,
        ),
      ].filter((el): el is HTMLElement => Boolean(el));
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const activeEl = document.activeElement as HTMLElement | null;
      if (e.shiftKey) {
        if (activeEl === first || !panel.contains(activeEl)) {
          e.preventDefault();
          last.focus();
        }
      } else if (activeEl === last || activeEl === first) {
        // Dari tombol tutup (hamburger) Tab maju tetap masuk ke panel, bukan
        // keluar ke elemen latar.
        e.preventDefault();
        (activeEl === last ? first : focusables[1] ?? first).focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPaddingRight;
      if (header) header.style.paddingRight = prevHeaderPaddingRight;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, closeMobile]);

  const navHidden = !introDone;

  return (
    <>
      <header
        ref={headerRef}
        onFocusCapture={showChrome}
        className={cn(
          "fixed top-0 right-0 left-0 z-[100] transition-[background-color,border-color,box-shadow] duration-300",
          scrolled || open
            ? "border-b border-slate-200/80 bg-white/90 shadow-[0_8px_30px_-12px_rgba(15,23,42,0.22)] backdrop-blur-xl"
            : "border-b border-transparent bg-transparent",
        )}
      >
        <motion.nav
          aria-label="Navigasi utama"
          initial={introDone || reduced ? false : { y: -16, opacity: 0 }}
          animate={
            navHidden
              ? { y: reduced ? 0 : -16, opacity: 0 }
              : { y: 0, opacity: 1 }
          }
          transition={{
            duration: reduced ? 0 : 0.55,
            ease: [0.22, 1, 0.36, 1],
          }}
          className={cn(
            "relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6",
            navHidden && "pointer-events-none",
          )}
        >
          <div inert={open || undefined} className="shrink-0">
            <Logo
              height={32}
              href="/"
              className="min-h-11 shrink-0"
              onClick={() => closeMobile()}
            />
          </div>

          <ul className="hidden items-center gap-1 xl:flex">
            {links.map((item, i) => (
              <DesktopItem
                key={item.label}
                item={item}
                pathname={pathname}
                open={desktopOpenIdx === i}
                onOpen={() => setDesktopOpenIdx(i)}
                onClose={() => setDesktopOpenIdx((v) => (v === i ? null : v))}
                panelId={`desktop-menu-${i}`}
              />
            ))}
          </ul>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div
              inert={open || undefined}
              className="flex items-center gap-1.5 sm:gap-2"
            >
              <Link
                href="/keranjang"
                onClick={() => closeMobile()}
                className="relative grid h-11 w-11 place-items-center rounded-xl border border-slate-200/90 bg-white text-slate-700 shadow-sm shadow-slate-900/5 transition-all duration-200 hover:border-primary/40 hover:bg-primary-50/40 hover:text-primary active:scale-95"
                aria-label={`Keranjang belanja${count > 0 ? `, ${count} item` : ""}`}
              >
                <ShoppingCart className="h-5 w-5" aria-hidden="true" />
                {ready && count > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-white ring-2 ring-white"
                  >
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </Link>

              {isAdmin ? (
                <Link
                  href="/admin"
                  onClick={() => closeMobile()}
                  className={cn(
                    "h-11 w-11 place-items-center rounded-xl border border-slate-200/90 bg-white text-slate-700 shadow-sm shadow-slate-900/5 transition-all duration-200 hover:border-primary/40 hover:bg-primary-50/40 hover:text-primary active:scale-95",
                    bottomNavEnabled ? "hidden sm:grid" : "grid",
                  )}
                  aria-label="Dashboard admin"
                  title="Dashboard admin"
                >
                  <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
                </Link>
              ) : (
                <Link
                  href={user ? "/akun" : "/masuk"}
                  onClick={() => closeMobile()}
                  className={cn(
                    "h-11 w-11 place-items-center rounded-xl border border-slate-200/90 bg-white text-slate-700 shadow-sm shadow-slate-900/5 transition-all duration-200 hover:border-primary/40 hover:bg-primary-50/40 hover:text-primary active:scale-95",
                    bottomNavEnabled ? "hidden sm:grid" : "grid",
                  )}
                  aria-label={user ? "Akun saya" : "Masuk akun"}
                >
                  <UserRound className="h-5 w-5" aria-hidden="true" />
                </Link>
              )}

              <ButtonAnchor
                href="/kontak"
                size="sm"
                variant="primary"
                onClick={() => closeMobile()}
                className="hidden h-11 px-4 shadow-md shadow-primary/25 hover:shadow-lg sm:inline-flex"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Konsultasi
              </ButtonAnchor>
            </div>

            <button
              ref={hamburgerRef}
              type="button"
              onClick={() => (open ? closeMobile() : setOpen(true))}
              aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
              aria-expanded={open}
              aria-controls="menu-mobile"
              className={cn(
                "grid h-11 w-11 place-items-center rounded-xl border border-slate-200/90 bg-white text-slate-700 shadow-sm shadow-slate-900/5 transition-all duration-200 hover:border-primary/40 hover:bg-primary-50/40 hover:text-primary active:scale-95 xl:hidden",
                open &&
                  "border-primary/30 bg-primary-50 text-primary hover:bg-primary-50",
              )}
            >
              {open ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </motion.nav>

      </header>

      {/* Backdrop drawer — di luar `<header>` agar tidak terpengaruh
          `backdrop-filter` dan tidak ikut membesar bersama panel. */}
      <motion.div
        ref={backdropRef}
        aria-hidden="true"
        initial={false}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : 0.2 }}
        onClick={() => closeMobile(true)}
        className={cn(
          "fixed inset-x-0 top-[4.25rem] bottom-0 z-[90] bg-slate-950/40 backdrop-blur-[2px] xl:hidden",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
      />

      {/* Mobile menu — panel melayang di bawah top bar + akordeon item
          bertingkat. Tinggi dibatasi agar backdrop selalu terlihat/terklik. */}
      <div className="pointer-events-none fixed inset-x-0 top-[4.5rem] z-[95] px-2 sm:px-4 xl:hidden">
        <motion.div
          id="menu-mobile"
          ref={panelRef}
          role="dialog"
          aria-modal={open ? "true" : undefined}
          aria-label="Menu navigasi seluler"
          aria-hidden={open ? undefined : true}
          inert={open ? undefined : true}
          initial={false}
          animate={{
            height: open ? "auto" : 0,
            opacity: open ? 1 : 0,
          }}
          transition={{
            duration: reduced ? 0 : 0.35,
            ease: [0.22, 1, 0.36, 1],
          }}
          className={cn(
            "mx-auto max-w-xl overflow-hidden rounded-3xl border bg-white shadow-[0_24px_70px_-16px_rgba(15,23,42,0.45)]",
            open
              ? "pointer-events-auto border-slate-200/80"
              : "pointer-events-none border-transparent",
          )}
        >
          <div className="max-h-[calc(100dvh-5.75rem)] overflow-y-auto overscroll-contain">
            <div className="px-3 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:px-4">
              <ul className="flex flex-col">
                {links.map((item, i) => {
                  const active = isNavItemActive(pathname, item);
                  if (!item.children) {
                    return (
                      <li key={item.label}>
                        <Link
                          href={item.href}
                          onClick={() => closeMobile()}
                          aria-current={ariaCurrent(pathname, item.href, active)}
                          className={cn(
                            "flex min-h-11 items-center rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                            active
                              ? "bg-primary-50 font-semibold text-primary"
                              : "text-slate-700 hover:bg-slate-50 hover:text-secondary",
                          )}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  }
                  const expanded = mobileOpenIdx === i;
                  const submenuId = `mobile-submenu-${i}`;
                  return (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={() => setMobileOpenIdx(expanded ? null : i)}
                        aria-expanded={expanded}
                        aria-controls={submenuId}
                        className={cn(
                          "flex min-h-11 w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors hover:bg-slate-50 hover:text-secondary",
                          (active || expanded) && "text-primary",
                          expanded &&
                            "bg-primary-50 hover:bg-primary-50 hover:text-primary",
                        )}
                      >
                        {item.label}
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 text-slate-400 transition-transform duration-300",
                            expanded && "rotate-180 text-primary",
                          )}
                          aria-hidden="true"
                        />
                      </button>
                      <div
                        id={submenuId}
                        aria-hidden={expanded ? undefined : true}
                        inert={expanded ? undefined : true}
                        className={cn(
                          "grid overflow-hidden transition-all duration-300",
                          expanded
                            ? "grid-rows-[1fr]"
                            : "grid-rows-[minmax(0,0fr)]",
                        )}
                      >
                        {/* Anak-anak dari `buildNavMenu` (satu sumber dengan dropdown
                            desktop) — sudah memuat tautan ke halaman induk
                            ("Semua Layanan"), jadi TIDAK ditambah lagi di sini. */}
                        <ul
                          className={cn(
                            "ml-2.5 flex min-h-0 flex-col gap-0.5 overflow-hidden border-l border-slate-200 pl-2.5 transition-[padding] duration-300",
                            expanded ? "py-1" : "py-0",
                          )}
                        >
                          {item.children.map((child) => {
                            const childActive = isNavChildActive(pathname, child);
                            return (
                              <li key={child.href}>
                                <Link
                                  href={child.href}
                                  onClick={() => closeMobile()}
                                  aria-current={ariaCurrent(
                                    pathname,
                                    child.href,
                                    childActive,
                                  )}
                                  className={cn(
                                    "flex min-h-11 items-center rounded-xl px-3 py-2 text-sm transition-colors",
                                    childActive
                                      ? "bg-primary-50 font-medium text-primary"
                                      : "text-slate-600 hover:bg-slate-50 hover:text-secondary",
                                  )}
                                >
                                  {child.label}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 px-3 py-2.5 sm:hidden">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary"
                  >
                    <PanelBottom className="h-[18px] w-[18px]" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-700">
                      Navigasi bawah
                    </p>
                    <p className="text-xs leading-snug text-muted">
                      Tampilkan bilah navigasi cepat di layar HP
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={bottomNavEnabled}
                  aria-label="Navigasi bawah"
                  onClick={() => setBottomNavEnabled(!bottomNavEnabled)}
                  className="relative inline-flex h-11 w-12 shrink-0 items-center justify-center rounded-xl"
                >
                  <span
                    className={cn(
                      "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                      bottomNavEnabled ? "bg-primary" : "bg-slate-300",
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block h-5 w-5 rounded-full bg-white shadow transition-transform",
                        bottomNavEnabled
                          ? "translate-x-[1.375rem]"
                          : "translate-x-0.5",
                      )}
                    />
                  </span>
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {isAdmin ? (
                  <Link
                    href="/admin"
                    onClick={() => closeMobile()}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-slate-200/90 bg-white px-3 py-2.5 text-sm font-semibold text-secondary shadow-sm shadow-slate-900/5 transition-all duration-200 hover:border-primary/40 hover:bg-primary-50/50 hover:text-primary active:scale-[0.98]"
                  >
                    <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                    Dashboard
                  </Link>
                ) : (
                  <Link
                    href={user ? "/akun" : "/masuk"}
                    onClick={() => closeMobile()}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-slate-200/90 bg-white px-3 py-2.5 text-sm font-semibold text-secondary shadow-sm shadow-slate-900/5 transition-all duration-200 hover:border-primary/40 hover:bg-primary-50/50 hover:text-primary active:scale-[0.98]"
                  >
                    <UserRound className="h-4 w-4" aria-hidden="true" />
                    {user ? "Akun Saya" : "Masuk"}
                  </Link>
                )}
                <Link
                  href="/keranjang"
                  onClick={() => closeMobile()}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-slate-200/90 bg-white px-3 py-2.5 text-sm font-semibold text-secondary shadow-sm shadow-slate-900/5 transition-all duration-200 hover:border-primary/40 hover:bg-primary-50/50 hover:text-primary active:scale-[0.98]"
                >
                  <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                  Keranjang{count > 0 ? ` (${count})` : ""}
                </Link>
              </div>
              <TrackedWaButton
                location="navbar-mobile"
                href={waLink(WA_MESSAGES.general, settings.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => closeMobile()}
                className="mt-2.5 w-full"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Chat via WhatsApp
              </TrackedWaButton>
            </div>
          </div>
        </motion.div>
      </div>

      <MobileBottomNav
        enabled={bottomNavEnabled}
        signedIn={Boolean(user)}
        isAdmin={isAdmin}
        cartCount={ready ? count : 0}
        introDone={introDone}
        reduced={reduced}
        navRef={bottomNavRef}
        inert={open}
        onFocusCapture={showChrome}
      />
    </>
  );
}
