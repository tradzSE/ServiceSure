"use client";

interface ExamProgressBarProps {
  currentIndex: number;
  answeredCount: number;
  totalCount: number;
  streak?: number;
  xp?: number;
}

export function ExamProgressBar({
  currentIndex,
  answeredCount,
  totalCount,
  streak = 0,
  xp = 0,
}: ExamProgressBarProps) {
  const safeTotal = Math.max(1, totalCount);
  const percent = Math.round((answeredCount / safeTotal) * 100);

  return (
    <div className="w-full">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted tabular-nums">
        <span>
          Item{" "}
          <strong className="font-mono font-semibold text-ink">
            {currentIndex + 1}
          </strong>{" "}
          of <span className="font-mono">{totalCount}</span>
        </span>

        <div className="flex items-center gap-3">
          {streak >= 2 && (
            <span
              key={streak}
              className="animate-pop-badge rounded border border-flag-border bg-flag-bg px-1.5 py-0.5 font-mono text-[11px] font-semibold text-flag"
            >
              Streak {streak}
            </span>
          )}
          {xp > 0 && (
            <span
              key={xp}
              className="animate-pop-badge font-mono text-[11px] font-semibold text-cobalt"
            >
              +{xp} XP
            </span>
          )}
          <span className="font-mono">
            {answeredCount}/{totalCount} ({percent}%)
          </span>
        </div>
      </div>

      <div
        role="progressbar"
        aria-label="Exam completion progress"
        aria-valuemin={0}
        aria-valuemax={totalCount}
        aria-valuenow={answeredCount}
        className="h-2.5 w-full overflow-hidden rounded-full border border-rule bg-ledger"
      >
        <div
          className="h-full bg-cobalt transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
