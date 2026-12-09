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
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-paper transition-opacity duration-200 ease-out ${
        visible
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0"
      }`}
    >
      <div className="flex flex-col items-center gap-4">
        <img
          src="/img/logo.png"
          alt="ServiceSure logo"
          className="h-12 w-12 object-contain mix-blend-multiply"
        />

        <div className="text-center">
          <div className="font-display text-sm font-semibold tracking-tight text-ink">
            ServiceSure
          </div>
          <div className="mt-0.5 text-xs text-ink-subtle">{label}</div>
        </div>

        <div className="h-1.5 w-40 overflow-hidden rounded-full border border-rule bg-ledger">
          <div className="h-full w-1/2 rounded-full bg-cobalt animate-preloader-bar" />
        </div>
      </div>
    </div>
  );
}
