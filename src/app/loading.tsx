/**
 * Loading boundary root untuk transisi/sesi render halaman publik.
 *
 * Sengaja CSS murni + SVG inline (tanpa JS/aset jaringan) agar langsung
 * ter-paint sebagai satu layar penuh bernuansa brand: mark LKTech, garis
 * progres bergerak, dan status "Memuat halaman…". `prefers-reduced-motion`
 * dihormati oleh aturan global (`globals.css`): garis progres berhenti pada
 * posisi terlihat, tanpa animasi.
 */
export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-surface px-6"
    >
      {/* Latar dekoratif: cahaya brand lembut + grid yang memudar ke tepi. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_38%,rgba(0,78,223,0.12),transparent_70%)]" />
        <div className="grid-lines absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_55%_45%_at_50%_45%,black_15%,transparent_75%)]" />
        <div className="absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl sm:h-80 sm:w-80" />
      </div>

      <div className="relative flex flex-col items-center">
        <div className="relative">
          <span
            aria-hidden="true"
            className="absolute -inset-8 -z-10 rounded-full bg-primary/15 blur-2xl"
          />
          <svg
            viewBox="0 0 965 844"
            aria-hidden="true"
            className="h-20 w-auto sm:h-24"
          >
            <defs>
              <linearGradient
                id="lk-loading-mark"
                x1="723.723"
                y1="0"
                x2="723.723"
                y2="409.565"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0" stopColor="#004EDF" />
                <stop offset="1" stopColor="#042D7C" />
              </linearGradient>
            </defs>
            <path
              fill="#004EDF"
              d="M691 724c11,18 20,39 25,60 5,19 8,40 8,60l120 0 121 0c0,-41 -5,-82 -15,-120 -11,-43 -28,-84 -50,-121 -16,-28 -35,-54 -56,-78 -13,-15 -27,-29 -42,-43 -24,-21 -50,-39 -78,-56 -3,-1 -5,-2 -8,-4 -35,-19 -73,-35 -113,-45 -38,-10 -79,-15 -121,-15l0 120 0 121c44,0 86,12 121,32 37,22 67,52 88,89z"
            />
            <path
              fill="#030C1C"
              d="M163 724c24,21 50,40 78,56 3,1 5,3 8,4 35,20 73,35 113,45 38,10 79,15 120,15l0 -120 0 -121c-43,0 -85,-12 -120,-32 -37,-21 -67,-52 -88,-89 -11,-18 -20,-38 -25,-60 -5,-19 -8,-39 -8,-60l0 -121 0 -120 0 -121 -78 0 -42 0 -121 0 0 121 0 120 0 121c0,42 5,82 15,120 11,43 28,84 50,121 16,28 34,54 56,78 13,15 27,29 42,43z"
            />
            <path
              fill="url(#lk-loading-mark)"
              d="M885 121l8 -13 0 0 72 -108 -121 0 -42 0 -78 0 -81 121 -27 40 -13 20 -40 60 -81 121c42,0 83,5 121,15 31,8 61,19 89,33l32 -48 80 -121 40 -60 41 -60z"
            />
            <circle cx="60" cy="784" r="60" fill="#004EDF" />
          </svg>
        </div>

        <div
          aria-hidden="true"
          className="mt-8 h-1 w-56 overflow-hidden rounded-full bg-slate-200/90 sm:w-64"
        >
          <span className="block h-full w-1/2 rounded-full bg-gradient-to-r from-primary-dark via-primary to-primary-light animate-loader-progress [animation-delay:-450ms]" />
        </div>

        <div className="mt-5 flex w-56 items-center justify-between gap-3 sm:w-64">
          <span
            aria-hidden="true"
            className="font-display text-[11px] font-semibold tracking-[0.24em] text-secondary uppercase"
          >
            LKTech
          </span>
          <span className="text-xs font-medium text-slate-600">
            Memuat halaman…
          </span>
        </div>
      </div>
    </div>
  );
}
