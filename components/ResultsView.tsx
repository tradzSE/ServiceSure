"use client";

import { useState } from "react";
import {
  IconAdjustments,
  IconBookmark,
  IconBookmarkFilled,
  IconCheck,
  IconExternalLink,
  IconFlagFilled,
  IconRefresh,
  IconRotateClockwise,
  IconX,
} from "@tabler/icons-react";
import { evaluateExam, formatDuration } from "@/lib/exam";
import { EXAM_LEVEL_META, PASSING_GRADE_PERCENT, SUBJECT_META } from "@/lib/sources";
import type { ExamConfig, Question } from "@/lib/types";

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

type ReviewFilter = "all" | "incorrect" | "flagged";

interface ResultsViewProps {
  config: ExamConfig;
  questions: Question[];
  answers: Record<string, number>;
  flaggedIds: string[];
  bookmarkedIds: string[];
  elapsedSeconds: number;
  onToggleBookmark: (questionId: string) => void;
  onRetryMissed: (missedQuestions: Question[]) => void;
  onRetake: () => void;
  onChangeSettings: () => void;
}

export function ResultsView({
  config,
  questions,
  answers,
  flaggedIds,
  bookmarkedIds,
  elapsedSeconds,
  onToggleBookmark,
  onRetryMissed,
  onRetake,
  onChangeSettings,
}: ResultsViewProps) {
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const result = evaluateExam(questions, answers);
  const flaggedSet = new Set(flaggedIds);

  const missedQuestions = questions.filter(
    (q) => answers[q.id] !== q.correctIndex
  );

  const filteredQuestions = questions.filter((q) => {
    if (filter === "incorrect") return answers[q.id] !== q.correctIndex;
    if (filter === "flagged") return flaggedSet.has(q.id);
    return true;
  });

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <header className="border-b border-rule pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
            Exam Results
          </h1>
          <span
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1 font-display text-xs font-semibold ${
              result.passed
                ? "border-pass-border bg-pass-bg text-pass"
                : "border-fail-border bg-fail-bg text-fail"
            }`}
          >
            {result.passed ? (
              <IconCheck size={14} stroke={2} />
            ) : (
              <IconX size={14} stroke={2} />
            )}
            <span>
              {result.passed
                ? `Passed (${PASSING_GRADE_PERCENT.toFixed(2)}% target)`
                : `Below ${PASSING_GRADE_PERCENT.toFixed(2)}% target`}
            </span>
          </span>
        </div>

        <p className="mt-2 text-sm text-ink-muted">
          {EXAM_LEVEL_META[config.level].label} |{" "}
          {config.mode === "study" ? "Study Mode" : "Timed Mock"} | Time:{" "}
          <span className="font-mono font-medium text-ink tabular-nums">
            {formatDuration(elapsedSeconds)}
          </span>
        </p>

        <dl className="mt-6 grid grid-cols-2 divide-x divide-y divide-rule rounded-md border border-rule bg-sheet sm:grid-cols-4 sm:divide-y-0">
          <div className="px-4 py-3.5">
            <dt className="text-xs text-ink-subtle">Rating</dt>
            <dd className="mt-1 font-display text-xl font-semibold text-ink tabular-nums">
              {result.percent.toFixed(2)}%
            </dd>
          </div>
          <div className="px-4 py-3.5">
            <dt className="text-xs text-ink-subtle">Score</dt>
            <dd className="mt-1 font-display text-xl font-semibold text-ink tabular-nums">
              {result.correctCount} / {result.totalCount}
            </dd>
          </div>
          <div className="px-4 py-3.5">
            <dt className="text-xs text-ink-subtle">Best Streak</dt>
            <dd className="mt-1 font-mono text-xl font-semibold text-flag tabular-nums">
              {result.bestStreak}
            </dd>
          </div>
          <div className="px-4 py-3.5">
            <dt className="text-xs text-ink-subtle">XP Earned</dt>
            <dd className="mt-1 font-mono text-xl font-semibold text-cobalt tabular-nums">
              +{result.xpEarned}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onRetake}
            className="inline-flex min-h-11 items-center gap-2 rounded-md bg-cobalt px-4 py-2.5 font-display text-sm font-semibold text-white transition-colors hover:bg-cobalt-hover active:translate-y-px"
          >
            <IconRefresh size={16} stroke={1.75} />
            <span>Start New Set</span>
          </button>

          {missedQuestions.length > 0 && (
            <button
              type="button"
              onClick={() => onRetryMissed(missedQuestions)}
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-cobalt-border bg-cobalt-tint px-4 py-2.5 font-display text-sm font-semibold text-cobalt transition-colors hover:border-cobalt active:translate-y-px"
            >
              <IconRotateClockwise size={16} stroke={1.75} />
              <span>Retry Missed ({missedQuestions.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={onChangeSettings}
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-rule bg-sheet px-4 py-2.5 font-display text-sm font-medium text-ink transition-colors hover:border-rule-strong active:translate-y-px"
          >
            <IconAdjustments size={16} stroke={1.75} />
            <span>Change Settings</span>
          </button>
        </div>
      </header>

      <section className="mt-8" aria-label="Subject breakdown">
        <h2 className="font-display text-base font-semibold text-ink">
          Subject Breakdown
        </h2>
        <div className="mt-3 overflow-hidden rounded-md border border-rule bg-sheet">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-rule bg-ledger text-xs font-semibold text-ink-muted">
              <tr>
                <th className="px-4 py-2.5">Subject</th>
                <th className="px-4 py-2.5 text-right">Score</th>
                <th className="px-4 py-2.5 text-right">Accuracy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {result.breakdown.map((row) => (
                <tr key={row.subject}>
                  <td className="px-4 py-3 font-medium text-ink">
                    {row.label}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-ink-muted tabular-nums">
                    {row.correct} / {row.total}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-ink tabular-nums">
                    {row.percent.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10" aria-label="Answer review">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-semibold text-ink">
            Answer Review
          </h2>
          <div className="flex gap-1.5">
            {(
              [
                { id: "all", label: `All (${questions.length})` },
                { id: "incorrect", label: `Incorrect (${missedQuestions.length})` },
                { id: "flagged", label: `Flagged (${flaggedIds.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                aria-pressed={filter === tab.id}
                className={`min-h-8 rounded-md border px-3 py-1 font-mono text-xs font-medium tabular-nums transition-colors ${
                  filter === tab.id
                    ? "border-cobalt bg-cobalt-tint text-cobalt"
                    : "border-rule bg-sheet text-ink-muted hover:border-rule-strong hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredQuestions.length === 0 ? (
          <div className="mt-4 rounded-md border border-rule bg-sheet p-6 text-center text-sm text-ink-muted">
            No items match this filter.
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {filteredQuestions.map((q) => {
              const idx = questions.indexOf(q);
              const chosen = answers[q.id];
              const isCorrect = chosen === q.correctIndex;
              const isFlagged = flaggedSet.has(q.id);
              const isBookmarked = bookmarkedIds.includes(q.id);

              return (
                <article
                  key={q.id}
                  className="rounded-md border border-rule bg-sheet p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-ink tabular-nums">
                        Item {idx + 1}
                      </span>
                      <span className="text-ink-subtle">|</span>
                      <span className="text-ink-muted">
                        {SUBJECT_META[q.subject].label}
                      </span>
                      {isFlagged && (
                        <span className="inline-flex items-center gap-1 rounded border border-flag-border bg-flag-bg px-1.5 py-0.5 text-[11px] font-medium text-flag">
                          <IconFlagFilled size={11} />
                          Flagged
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(q.id)}
                        aria-pressed={isBookmarked}
                        className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                          isBookmarked
                            ? "border-cobalt-border bg-cobalt-tint text-cobalt"
                            : "border-rule bg-paper text-ink-muted hover:border-rule-strong hover:text-ink"
                        }`}
                      >
                        {isBookmarked ? (
                          <IconBookmarkFilled size={12} />
                        ) : (
                          <IconBookmark size={12} stroke={1.75} />
                        )}
                        <span>{isBookmarked ? "Saved" : "Save"}</span>
                      </button>

                      <span
                        className={`font-semibold ${
                          isCorrect ? "text-pass" : "text-fail"
                        }`}
                      >
                        {chosen === undefined
                          ? "Unanswered"
                          : isCorrect
                          ? "Correct"
                          : "Incorrect"}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 whitespace-pre-line text-[0.9375rem] font-medium leading-relaxed text-ink">
                    {q.prompt}
                  </p>

                  <div className="mt-3 space-y-1.5 text-sm">
                    <div className="flex items-baseline gap-2">
                      <span className="w-24 shrink-0 text-xs font-medium text-ink-subtle">
                        Your answer:
                      </span>
                      <span
                        className={
                          chosen === undefined
                            ? "italic text-ink-subtle"
                            : isCorrect
                            ? "font-medium text-pass"
                            : "font-medium text-fail"
                        }
                      >
                        {chosen === undefined
                          ? "None selected"
                          : `${OPTION_LETTERS[chosen]}. ${q.options[chosen]}`}
                      </span>
                    </div>

                    {!isCorrect && (
                      <div className="flex items-baseline gap-2">
                        <span className="w-24 shrink-0 text-xs font-medium text-ink-subtle">
                          Correct:
                        </span>
                        <span className="font-medium text-pass">
                          {OPTION_LETTERS[q.correctIndex]}.{" "}
                          {q.options[q.correctIndex]}
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="mt-3 border-t border-rule pt-3 text-xs leading-relaxed text-ink-muted">
                    {q.explanation}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-ink-subtle">
                    <span className="font-medium text-ink-muted">Source:</span>
                    <span>{q.source}</span>
                    {q.sourceUrl && (
                      <a
                        href={q.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 font-medium text-cobalt hover:underline"
                      >
                        <span>Open reference</span>
                        <IconExternalLink size={11} stroke={1.75} />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
