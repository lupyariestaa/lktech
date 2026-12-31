"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import {
  Briefcase,
  Home,
  Layers,
  MessageCircle,
  ShoppingBag,
  ShoppingCart,
  Tag,
  Ticket,
  UserRound,
  Wrench,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  BOTTOM_NAV_ITEMS,
  QUICK_ACTIONS,
  isBottomNavActive,
  resolveAccountHref,
  type BottomNavId,
  type QuickActionIcon,
} from "@/lib/mobile-nav";
import { isExactHref } from "@/lib/nav";
import { inertOtherBodyChildren } from "@/lib/background-inert";
import { cn } from "@/lib/utils";
import { waLink, WA_MESSAGES } from "@/lib/whatsapp";
import { TrackedWaButton } from "@/components/tracked-wa-button";
import { useSettings } from "@/components/settings-provider";

const BOTTOM_ICONS: Record<BottomNavId, LucideIcon> = {
  home: Home,
  services: Layers,
  products: ShoppingBag,
  account: UserRound,
};

const QUICK_ICONS: Record<QuickActionIcon, LucideIcon> = {
  message: MessageCircle,
  tag: Tag,
  ticket: Ticket,
  cart: ShoppingCart,
  wrench: Wrench,
  briefcase: Briefcase,
};

type MobileBottomNavProps = {
  enabled: boolean;
  signedIn: boolean;
  isAdmin: boolean;
  cartCount: number;
  introDone: boolean;
  reduced: boolean;
  /** Diisi Navbar agar bisa dianimasikan bersama top bar saat scroll. */
  navRef: RefObject<HTMLElement | null>;
  /** Saat drawer mobile terbuka, bottom nav tidak boleh menerima fokus/AT. */
  inert?: boolean;
  onFocusCapture?: () => void;
};

/**
 * Navigasi bawah khusus HP (<640px) — floating bar ala aplikasi mobile dengan
 * tombol tengah "Aksi Cepat" yang membuka bottom sheet.
 *
 * Animasi (muncul setelah intro, buka/tutup bottom sheet) memakai GSAP;
 * scroll hide/show top bar + bottom nav dikoordinasikan oleh Navbar.
 */
export function MobileBottomNav({
  enabled,
  signedIn,
  isAdmin,
  cartCount,
  introDone,
  reduced,
  navRef,
  inert = false,
  onFocusCapture,
}: MobileBottomNavProps) {
  const pathname = usePathname();
  const settings = useSettings();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetPathname, setSheetPathname] = useState(pathname);
  const [prevEnabled, setPrevEnabled] = useState(enabled);
  const barRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const sheetRootRef = useRef<HTMLDivElement>(null);
  const sheetBackdropRef = useRef<HTMLDivElement>(null);
  const sheetPanelRef = useRef<HTMLDivElement>(null);
  const sheetWasOpenRef = useRef(false);
  const dragRef = useRef<{
    pointerId: number;
    startY: number;
    dy: number;
  } | null>(null);

  // Tutup sheet saat rute berubah atau saat fitur dimatikan (disesuaikan saat
  // render — pola React agar tidak memicu setState di dalam effect).
  if (sheetPathname !== pathname) {
    setSheetPathname(pathname);
    setSheetOpen(false);
  }
  if (prevEnabled !== enabled) {
    setPrevEnabled(enabled);
    if (!enabled) setSheetOpen(false);
  }

  // Beri ruang bawah pada body agar konten/footer tidak tertutup bottom nav.
  useEffect(() => {
    if (!enabled) return;
    document.body.classList.add("lk-has-bottom-nav");
    return () => document.body.classList.remove("lk-has-bottom-nav");
  }, [enabled]);

  // Tutup sheet bila layar melebar ke ≥640px (bottom nav disembunyikan CSS).
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setSheetOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Entrance bar setelah intro selesai (bar inner, agar tidak bentrok dengan
  // transform scroll-hide pada elemen <nav>).
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    if (!introDone) {
      gsap.set(bar, { opacity: 0, y: 24 });
      return;
    }
    if (reduced) {
      gsap.set(bar, { opacity: 1, y: 0 });
      return;
    }
    const tween = gsap.fromTo(
      bar,
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.5, ease: "power3.out", delay: 0.04 },
    );
    return () => {
      tween.kill();
    };
  }, [introDone, reduced]);

  // Posisi awal panel (tersembunyi di bawah viewport) diatur GSAP, bukan
  // transform CSS, agar `yPercent` tidak bercampur dengan offset piksel.
  useEffect(() => {
    const backdrop = sheetBackdropRef.current;
    const panel = sheetPanelRef.current;
    if (backdrop) gsap.set(backdrop, { opacity: 0 });
    if (panel) gsap.set(panel, { yPercent: 100, y: 0, opacity: 0 });
  }, []);

  // Animasi buka/tutup bottom sheet (GSAP timeline).
  useEffect(() => {
    const backdrop = sheetBackdropRef.current;
    const panel = sheetPanelRef.current;
    if (!backdrop || !panel) return;

    if (reduced) {
      gsap.set(backdrop, { opacity: sheetOpen ? 1 : 0 });
      gsap.set(panel, {
        yPercent: sheetOpen ? 0 : 100,
        y: 0,
        opacity: sheetOpen ? 1 : 0,
      });
      return;
    }

    const tl = gsap.timeline();
    if (sheetOpen) {
      tl.to(
        backdrop,
        { opacity: 1, duration: 0.22, ease: "power2.out" },
        0,
      ).to(
        panel,
        {
          yPercent: 0,
          y: 0,
          opacity: 1,
          duration: 0.42,
          ease: "power3.out",
        },
        0,
      );
    } else {
      tl.to(
        backdrop,
        { opacity: 0, duration: 0.16, ease: "power2.in" },
        0,
      ).to(
        panel,
        {
          yPercent: 100,
          y: 0,
          opacity: 0,
          duration: 0.26,
          ease: "power3.in",
        },
        0,
      );
    }
    return () => {
      tl.kill();
    };
  }, [sheetOpen, reduced]);

  // Jadikan seluruh halaman di belakang bottom sheet `inert` (header, main,
  // footer, bottom nav, skip link) selama sheet terbuka.
  useEffect(() => {
    if (!sheetOpen) return;
    return inertOtherBodyChildren([sheetRootRef.current]);
  }, [sheetOpen]);

  // Fokus awal ke tombol tutup saat sheet terbuka; kembalikan fokus ke tombol
  // "Aksi Cepat" saat ditutup.
  useEffect(() => {
    if (sheetOpen) {
      sheetWasOpenRef.current = true;
      const raf = window.requestAnimationFrame(() => {
        closeButtonRef.current?.focus({ preventScroll: true });
      });
      return () => window.cancelAnimationFrame(raf);
    }
    if (sheetWasOpenRef.current) {
      sheetWasOpenRef.current = false;
      triggerRef.current?.focus({ preventScroll: true });
    }
  }, [sheetOpen]);

  // Kunci scroll body + Esc + focus trap saat bottom sheet terbuka.
  useEffect(() => {
    if (!sheetOpen) return;

    const body = document.body;
    const prevOverflow = body.style.overflow;
    const prevPaddingRight = body.style.paddingRight;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = "hidden";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setSheetOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const panel = sheetPanelRef.current;
      if (!panel) return;
      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])',
        ),
      ).filter((el) => el.getClientRects().length > 0);
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const activeEl = document.activeElement as HTMLElement | null;
      if (e.shiftKey) {
        if (activeEl === first || !panel.contains(activeEl)) {
          e.preventDefault();
          last.focus();
        }
      } else if (activeEl === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPaddingRight;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [sheetOpen]);

  if (!enabled) return null;

  const closeSheet = () => setSheetOpen(false);

  // Drag-down-to-close bottom sheet memakai Pointer Events + GSAP. Hanya
  // area handle yang menjadi zona drag agar konten di dalam sheet tetap bisa
  // di-scroll dan diklik seperti biasa.
  const onDragStart = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const panel = sheetPanelRef.current;
    if (!panel) return;
    dragRef.current = { pointerId: e.pointerId, startY: e.clientY, dy: 0 };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Pointer capture bisa gagal bila pointer sudah dilepas — abaikan.
    }
  };

  const onDragMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const panel = sheetPanelRef.current;
    if (!drag || !panel || drag.pointerId !== e.pointerId) return;
    // Hanya izinkan geser ke bawah (nilai negatif diabaikan).
    const dy = Math.max(0, e.clientY - drag.startY);
    // Baru hentikan animasi GSAP saat benar-benar mulai digeser, agar tap
    // singkat di handle tidak memotong animasi buka sheet.
    if (drag.dy === 0 && dy > 0) {
      gsap.killTweensOf(panel);
      if (sheetBackdropRef.current) {
        gsap.killTweensOf(sheetBackdropRef.current);
      }
    }
    drag.dy = dy;
    gsap.set(panel, { y: dy });
    if (sheetBackdropRef.current) {
      const height = panel.offsetHeight || 1;
      const progress = Math.min(1, dy / height);
      gsap.set(sheetBackdropRef.current, { opacity: 1 - progress * 0.85 });
    }
  };

  const finishDrag = (e: ReactPointerEvent<HTMLDivElement>, close: boolean) => {
    const drag = dragRef.current;
    const panel = sheetPanelRef.current;
    if (!drag || !panel || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;
    const backdrop = sheetBackdropRef.current;
    const threshold = Math.min(120, panel.offsetHeight * 0.22);
    if (close && drag.dy >= threshold) {
      // Timeline tutup menganimasikan `yPercent → 100`, sekaligus mereset y.
      setSheetOpen(false);
      return;
    }
    const duration = reduced ? 0 : 0.32;
    gsap.to(panel, {
      y: 0,
      duration,
      ease: "power3.out",
      overwrite: "auto",
    });
    if (backdrop) {
      gsap.to(backdrop, {
        opacity: 1,
        duration: reduced ? 0 : 0.2,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
  };

  const renderItem = (item: (typeof BOTTOM_NAV_ITEMS)[number]) => {
    const href =
      item.id === "account"
        ? resolveAccountHref(signedIn, isAdmin)
        : item.href;
    const active = isBottomNavActive(pathname, item.id);
    const Icon = BOTTOM_ICONS[item.id];
    return (
      <Link
        key={item.id}
        href={href}
        aria-current={
          active
            ? isExactHref(pathname, href)
              ? "page"
              : "true"
            : undefined
        }
        className={cn(
          "group relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-2xl px-0.5 py-1.5 text-[11px] leading-none transition-all duration-200 select-none active:scale-95",
          active
            ? "font-semibold text-primary"
            : "font-medium text-slate-500 hover:text-primary active:text-primary",
        )}
      >
        {/* Slot ikon setinggi tombol tengah (44px) agar semua label sejajar. */}
        <span className="grid h-11 w-11 place-items-center">
          <span
            className={cn(
              "grid h-8 w-8 place-items-center rounded-xl transition-all duration-200",
              active
                ? "bg-primary-50 text-primary ring-1 ring-primary/15"
                : "text-slate-500 group-hover:bg-slate-100/80 group-hover:text-primary group-active:bg-slate-100 group-active:text-primary",
            )}
          >
            <Icon
              className="h-[19px] w-[19px]"
              strokeWidth={active ? 2.4 : 1.9}
              aria-hidden="true"
            />
          </span>
        </span>
        <span className="max-w-full truncate">{item.label}</span>
      </Link>
    );
  };

  return (
    <>
      <nav
        ref={navRef}
        aria-label="Navigasi bawah"
        aria-hidden={inert || sheetOpen ? true : undefined}
        inert={inert || sheetOpen ? true : undefined}
        onFocusCapture={onFocusCapture}
        className="fixed inset-x-0 bottom-0 z-[80] px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] min-[360px]:px-3 sm:hidden [@media(max-height:420px)]:pt-1 [@media(max-height:420px)]:pb-1"
      >
        <div
          ref={barRef}
          className="relative mx-auto w-full max-w-md rounded-[1.75rem] border border-slate-200/85 bg-white/95 px-1.5 shadow-[0_14px_36px_-14px_rgba(15,23,42,0.32),0_2px_8px_rgba(15,23,42,0.04)] backdrop-blur-xl min-[360px]:px-2"
        >
          <div className="grid grid-cols-5 items-stretch">
            {BOTTOM_NAV_ITEMS.slice(0, 2).map(renderItem)}

            <div className="flex min-w-0 flex-col items-center justify-center gap-0.5 py-1.5">
              <span className="grid h-11 w-11 place-items-center">
                <button
                  ref={triggerRef}
                  type="button"
                  onClick={() => setSheetOpen(true)}
                  aria-label="Aksi Cepat"
                  aria-haspopup="dialog"
                  aria-expanded={sheetOpen}
                  aria-controls="quick-actions-sheet"
                  className="grid h-11 w-11 touch-manipulation place-items-center rounded-full bg-gradient-to-br from-primary to-primary-dark text-white shadow-[0_10px_20px_-8px_rgba(0,78,223,0.8)] ring-[3px] ring-primary-50 transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <Zap
                    className={cn(
                      "h-[22px] w-[22px] transition-transform duration-300",
                      sheetOpen && "rotate-12 scale-110",
                    )}
                    fill="currentColor"
                    fillOpacity={0.25}
                    aria-hidden="true"
                  />
                </button>
              </span>
              <span
                className="max-w-full truncate text-[11px] leading-none font-semibold tracking-tight text-primary"
                aria-hidden="true"
              >
                Aksi Cepat
              </span>
            </div>

            {BOTTOM_NAV_ITEMS.slice(2).map(renderItem)}
          </div>
        </div>
      </nav>

      <div
        ref={sheetRootRef}
        aria-hidden={sheetOpen ? undefined : true}
        inert={sheetOpen ? undefined : true}
        className={cn(
          "fixed inset-0 z-[120] sm:hidden",
          !sheetOpen && "pointer-events-none",
        )}
      >
        <div
          ref={sheetBackdropRef}
          aria-hidden="true"
          onClick={closeSheet}
          style={{ opacity: 0 }}
          className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"
        />
        <div
          ref={sheetPanelRef}
          id="quick-actions-sheet"
          role="dialog"
          aria-modal={sheetOpen ? "true" : undefined}
          aria-labelledby="quick-actions-title"
          aria-describedby="quick-actions-desc"
          style={{ opacity: 0 }}
          className="absolute inset-x-0 bottom-0 mx-auto max-h-[min(88dvh,44rem)] w-full overflow-y-auto overscroll-contain rounded-t-[2rem] bg-white pt-1 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-20px_60px_rgba(15,23,42,0.28)] ring-1 ring-slate-900/5"
        >
          <div
            aria-hidden="true"
            data-drag-handle=""
            onPointerDown={onDragStart}
            onPointerMove={onDragMove}
            onPointerUp={(e) => finishDrag(e, true)}
            onPointerCancel={(e) => finishDrag(e, false)}
            className="mx-auto flex w-full cursor-grab touch-none items-center justify-center py-2.5 select-none active:cursor-grabbing"
          >
            <span className="h-1.5 w-11 rounded-full bg-slate-300 transition-colors" />
          </div>
          <div className="mx-auto w-full max-w-md px-4 min-[420px]:px-5">
            <div className="flex items-start justify-between gap-3 px-1">
              <div>
                <h2
                  id="quick-actions-title"
                  className="font-display text-xl font-bold text-secondary"
                >
                  Aksi Cepat
                </h2>
                <p
                  id="quick-actions-desc"
                  className="mt-0.5 text-xs text-muted"
                >
                  Pilih langkah cepat berikutnya.
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeSheet}
                aria-label="Tutup Aksi Cepat"
                className="grid h-11 w-11 shrink-0 touch-manipulation place-items-center rounded-full border border-slate-200 bg-white text-slate-500 transition-all duration-200 hover:bg-slate-50 hover:text-secondary active:scale-95"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <ul className="mt-3.5 grid grid-cols-2 gap-2">
              {QUICK_ACTIONS.map((action) => {
                const Icon = QUICK_ICONS[action.icon];
                return (
                  <li key={action.href} className="flex h-full">
                    <Link
                      href={action.href}
                      onClick={closeSheet}
                      className="group flex h-full min-h-[5.25rem] w-full touch-manipulation flex-col items-start gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-2.5 text-left transition-all duration-200 hover:border-primary/30 hover:bg-primary-50/60 active:scale-[0.98] sm:p-3"
                    >
                      <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-primary shadow-sm ring-1 ring-slate-200/80 transition-colors group-hover:bg-primary group-hover:text-white group-hover:ring-primary">
                        <Icon
                          className="h-[18px] w-[18px]"
                          aria-hidden="true"
                        />
                        {action.href === "/keranjang" && cartCount > 0 && (
                          <>
                            <span
                              aria-hidden="true"
                              className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-white ring-2 ring-white"
                            >
                              {cartCount > 99 ? "99+" : cartCount}
                            </span>
                            <span className="sr-only">
                              {cartCount} item di keranjang
                            </span>
                          </>
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm leading-tight font-semibold text-secondary">
                          {action.label}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-snug text-muted">
                          {action.description}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-3 border-t border-slate-100 pt-3">
              <TrackedWaButton
                location="bottom-nav-quick-actions"
                href={waLink(WA_MESSAGES.general, settings.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeSheet}
                className="w-full"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Chat via WhatsApp
              </TrackedWaButton>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
