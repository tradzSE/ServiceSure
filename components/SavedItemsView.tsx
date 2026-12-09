"use client";

import { useState } from "react";
import {
  IconArrowRight,
  IconBookmarkFilled,
  IconExternalLink,
} from "@tabler/icons-react";
import { SUBJECT_META } from "@/lib/sources";
import { QUESTION_BANK } from "@/lib/questions";
import type { Question } from "@/lib/types";

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

interface SavedItemsViewProps {
  bookmarkedIds: string[];
  onToggleBookmark: (questionId: string) => void;
  onPracticeSaved: (questions: Question[]) => void;
}

export function SavedItemsView({
  bookmarkedIds,
  onToggleBookmark,
  onPracticeSaved,
}: SavedItemsViewProps) {
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const savedQuestions = QUESTION_BANK.filter((q) =>
    bookmarkedIds.includes(q.id)
  );

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-5 pr-12">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
            Saved Items
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Save difficult questions during practice. Review or drill them
            here.
          </p>
        </div>

        {savedQuestions.length > 0 && (
          <button
            type="button"
            onClick={() => onPracticeSaved(savedQuestions)}
            className="inline-flex min-h-11 items-center gap-2 rounded-md bg-cobalt px-4 py-2 font-display text-sm font-semibold text-white transition-colors hover:bg-cobalt-hover active:translate-y-px"
          >
            <span>Practice Saved ({savedQuestions.length})</span>
            <IconArrowRight size={16} stroke={1.75} />
          </button>
        )}
      </header>

      {savedQuestions.length === 0 ? (
        <div className="mt-8 rounded-md border border-rule bg-sheet p-6 sm:p-8">
          <h2 className="font-display text-base font-semibold text-ink">
            No saved items
          </h2>
          <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-ink-muted">
            Click Save on any question during practice or answer review. Saved
            questions appear in this list.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {savedQuestions.map((q) => {
            const isRevealed = Boolean(revealed[q.id]);
            return (
              <article
                key={q.id}
                className="rounded-md border border-rule bg-sheet p-5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="rounded border border-rule bg-ledger px-2 py-0.5 font-medium text-ink">
                      {SUBJECT_META[q.subject].label}
                    </span>
                    <span className="text-ink-subtle">{q.topic}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(q.id)}
                    className="inline-flex min-h-8 items-center gap-1 rounded border border-rule bg-paper px-2.5 py-1 text-xs font-medium text-cobalt hover:border-rule-strong"
                  >
                    <IconBookmarkFilled size={13} />
                    <span>Saved</span>
                  </button>
                </div>

                <p className="mt-3 whitespace-pre-line text-[0.9375rem] font-medium leading-relaxed text-ink">
                  {q.prompt}
                </p>

                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealed((prev) => ({
                        ...prev,
                        [q.id]: !prev[q.id],
                      }))
                    }
                    className="font-display text-xs font-semibold text-cobalt hover:underline"
                  >
                    {isRevealed ? "Hide Answer" : "Show Answer"}
                  </button>
                </div>

                {isRevealed && (
                  <div className="mt-3 rounded-md border border-pass-border bg-pass-bg p-3.5 text-sm">
                    <div className="font-semibold text-pass">
                      Answer: {OPTION_LETTERS[q.correctIndex]}.{" "}
                      {q.options[q.correctIndex]}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink">
                      {q.explanation}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-ink-muted">
                      <span>Source: {q.source}</span>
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
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
