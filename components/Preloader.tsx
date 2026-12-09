"use client";

interface PreloaderProps {
  visible: boolean;
  label?: string;
}

export function Preloader({
  visible,
  label = "Preparing workspace",
}: PreloaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-hidden={!visible}
      className={`fixed inset-0 z-50 overflow-hidden bg-ink transition-opacity duration-300 ease-out ${
        visible
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0"
      }`}
    >
      {/* Full-Screen Key-Art Background */}
      <img
        src="/img/preloader-bg.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Cinematic Gradient Scrim for Legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-ink/45"
      />

      {/* Top-Left Brand Lockup */}
      <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-10">
        <div className="flex items-center gap-3">
          <img
            src="/img/logo.png"
            alt="ServiceSure logo"
            className="h-10 w-10 object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]"
          />
          <div>
            <h1 className="text-xl font-bold tracking-wider text-white drop-shadow-sm sm:text-2xl">
              ServiceSure
            </h1>
            <p className="text-xs text-white/80">
              Philippine Civil Service Exam Practice
            </p>
          </div>
        </div>

        {/* Bottom Row: Tip on Left, Game Loading Progress on Right */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <p className="max-w-md text-xs text-white/80">
            <span className="font-display font-semibold uppercase tracking-wider text-amber-300">
              Tip:
            </span>{" "}
            Press E to look up from your desk paper, or / to chat in live rooms.
          </p>

          <div className="w-full max-w-xs sm:text-right">
            <div className="mb-2 flex items-center justify-between gap-3 sm:justify-end">
              <span className="font-display text-xs font-semibold uppercase tracking-widest text-white">
                {label}
              </span>
              <span className="h-2 w-2 rounded-full bg-cobalt animate-pulse" />
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full border border-white/20 bg-white/15 backdrop-blur-sm">
              <div className="h-full w-1/2 rounded-full bg-cobalt animate-preloader-bar" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
