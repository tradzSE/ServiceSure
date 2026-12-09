"use client";

import { IconArrowRight, IconTrash } from "@tabler/icons-react";
import { formatDuration, getReadinessRank } from "@/lib/exam";
import {
  EXAM_LEVEL_META,
  PASSING_GRADE_PERCENT,
  SUBJECT_META,
} from "@/lib/sources";
import {
  computeOverallSubjectStats,
  computeTotalXp,
  type ExamAttemptRecord,
} from "@/lib/storage";
import type { Subject } from "@/lib/types";

interface HistoryViewProps {
  history: ExamAttemptRecord[];
  onClearHistory: () => void;
  onStartPractice: () => void;
}

const ALL_SUBJECTS: Subject[] = [
  "verbal",
  "numerical",
  "analytical",
  "clerical",
  "general-info",
];

export function HistoryView({
  history,
  onClearHistory,
  onStartPractice,
}: HistoryViewProps) {
  if (history.length === 0) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <header className="border-b border-rule pb-5">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
            Progress and Attempt History
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Track your practice scores and XP. Reach{" "}
            {PASSING_GRADE_PERCENT.toFixed(2)}% to pass.
          </p>
        </header>

        <div className="mt-8 rounded-md border border-rule bg-sheet p-6 sm:p-8">
          <h2 className="font-display text-base font-semibold text-ink">
            No completed sets
          </h2>
          <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-ink-muted">
            Complete one practice set to record your rating, streak, XP, and
            subject accuracy.
          </p>
          <button
            type="button"
            onClick={onStartPractice}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-md bg-cobalt px-4 py-2.5 font-display text-sm font-semibold text-white transition-colors hover:bg-cobalt-hover active:translate-y-px"
          >
            <span>Start First Set</span>
            <IconArrowRight size={16} stroke={1.75} />
          </button>
        </div>
      </main>
    );
  }

  const bestPercent = Math.max(...history.map((h) => h.percent));
  const passedCount = history.filter((h) => h.passed).length;
  const totalXp = computeTotalXp(history);
  const rank = getReadinessRank(totalXp);
  const subjectStats = computeOverallSubjectStats(history);

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-5 pr-12">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
            Progress and Attempt History
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Current rank: <strong className="text-ink">{rank.title}</strong>.
            Data is stored in this browser.
          </p>
        </div>
        <button
          type="button"
          onClick={onClearHistory}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-rule bg-sheet px-3 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-fail-border hover:text-fail"
        >
          <IconTrash size={14} stroke={1.75} />
          <span>Clear History</span>
        </button>
      </header>

      <dl className="mt-6 grid grid-cols-2 divide-x divide-y divide-rule rounded-md border border-rule bg-sheet sm:grid-cols-4 sm:divide-y-0">
        <div className="px-4 py-3.5">
          <dt className="text-xs text-ink-subtle">Total XP</dt>
          <dd className="mt-1 font-mono text-xl font-semibold text-cobalt tabular-nums">
            {totalXp}
          </dd>
        </div>
        <div className="px-4 py-3.5">
          <dt className="text-xs text-ink-subtle">Best Rating</dt>
          <dd className="mt-1 font-display text-xl font-semibold text-ink tabular-nums">
            {bestPercent.toFixed(2)}%
          </dd>
        </div>
        <div className="px-4 py-3.5">
          <dt className="text-xs text-ink-subtle">Completed Sets</dt>
          <dd className="mt-1 font-mono text-xl font-semibold text-ink tabular-nums">
            {history.length}
          </dd>
        </div>
        <div className="px-4 py-3.5">
          <dt className="text-xs text-ink-subtle">Passed Sets</dt>
          <dd className="mt-1 font-mono text-xl font-semibold text-pass tabular-nums">
            {passedCount} / {history.length}
          </dd>
        </div>
      </dl>

      <section className="mt-8" aria-label="Cumulative subject accuracy">
        <h2 className="font-display text-base font-semibold text-ink">
          Subject Accuracy
        </h2>
        <div className="mt-3 divide-y divide-rule rounded-md border border-rule bg-sheet">
          {ALL_SUBJECTS.map((subj) => {
            const stat = subjectStats[subj];
            const hasData = stat.total > 0;
            const pct = hasData
              ? Math.round((stat.correct / stat.total) * 100)
              : 0;
            return (
              <div key={subj} className="p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-ink">
                    {SUBJECT_META[subj].label}
                  </span>
                  <span className="font-mono text-xs text-ink-muted tabular-nums">
                    {hasData
                      ? `${stat.correct}/${stat.total} (${pct}%)`
                      : "No attempts"}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-ledger">
                  <div
                    className={`h-full transition-[width] duration-200 ${
                      pct >= PASSING_GRADE_PERCENT ? "bg-pass" : "bg-cobalt"
                    }`}
                    style={{ width: `${hasData ? pct : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-8" aria-label="Recent attempts">
        <h2 className="font-display text-base font-semibold text-ink">
          Recent Attempts
        </h2>
        <div className="mt-3 overflow-x-auto rounded-md border border-rule bg-sheet">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-rule bg-ledger text-xs font-semibold text-ink-muted">
              <tr>
                <th className="px-4 py-2.5">Date</th>
                <th className="px-4 py-2.5">Level and Mode</th>
                <th className="px-4 py-2.5 text-right">Score</th>
                <th className="px-4 py-2.5 text-right">Rating</th>
                <th className="px-4 py-2.5 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {history.map((item) => {
                const dateLabel = new Date(item.completedAt).toLocaleDateString(
                  "en-PH",
                  { month: "short", day: "numeric", year: "numeric" }
                );
                return (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-mono text-xs text-ink-muted tabular-nums">
                      {dateLabel}
                    </td>
                    <td className="px-4 py-3 text-ink">
                      {EXAM_LEVEL_META[item.level].label} |{" "}
                      {item.mode === "study" ? "Study" : "Timed"}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-ink-muted tabular-nums">
                      {item.correctCount}/{item.totalCount}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-mono font-semibold tabular-nums ${
                        item.passed ? "text-pass" : "text-ink"
                      }`}
                    >
                      {item.percent.toFixed(2)}%
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-ink-muted tabular-nums">
                      {formatDuration(item.elapsedSeconds)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
