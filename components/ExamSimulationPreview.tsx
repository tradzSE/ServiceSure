"use client";

import { useEffect, useState } from "react";
import { IconCheck, IconFlame } from "@tabler/icons-react";
import { ExamRoom3D, type RoomFeedbackState } from "./ExamRoom3D";

interface SimQuestion {
  num: number;
  subject: string;
  stem: string;
  choices: string[];
  answerIndex: number;
}

const SIM_QUESTIONS: SimQuestion[] = [
  {
    num: 1,
    subject: "Verbal Reasoning",
    stem: "Choose the word most nearly opposite in meaning to EPHEMERAL.",
    choices: ["Brief", "Permanent", "Fragile", "Sudden"],
    answerIndex: 1,
  },
  {
    num: 2,
    subject: "Numerical Reasoning",
    stem: "A clerk processes 24 forms in 40 minutes. How many forms can she process in 1 hour?",
    choices: ["30", "32", "36", "42"],
    answerIndex: 2,
  },
];

const CHOICE_LETTERS = ["A", "B", "C", "D"];

export function ExamSimulationPreview() {
  const [qIdx, setQIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<RoomFeedbackState>("idle");
  const [streak, setStreak] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(12);

  useEffect(() => {
    let tick = 0;
    const step = () => {
      const s = tick % 12;
      setElapsedSec(12 + s);

      if (s === 0) {
        setIsSubmitting(false);
        setQIdx(0);
        setSelectedChoice(null);
        setFeedback("idle");
        setStreak(0);
      } else if (s === 2) {
        setSelectedChoice(1);
        setFeedback("correct");
        setStreak(1);
      } else if (s === 4) {
        setQIdx(1);
        setSelectedChoice(null);
        setFeedback("idle");
      } else if (s === 6) {
        setSelectedChoice(2);
        setFeedback("correct");
        setStreak(2);
      } else if (s === 8) {
        setIsSubmitting(true);
      }
      tick += 1;
    };

    step();
    const id = window.setInterval(step, 1000);
    return () => window.clearInterval(id);
  }, []);

  const currentQ = SIM_QUESTIONS[qIdx];

  const paperContent = (
    <div className="w-[540px] select-none rounded-lg border border-rule bg-sheet p-5 text-ink shadow-[0_14px_38px_rgba(20,23,31,0.18)]">
      {/* Authentic Test Booklet Header */}
      <div className="flex items-center justify-between border-b border-rule pb-2.5">
        <div className="font-mono text-[10px] font-semibold tracking-wider text-ink-muted uppercase">
          CIVIL SERVICE EXAMINATION | TEST BOOKLET
        </div>
        <span className="rounded border border-cobalt-border bg-cobalt-tint px-2 py-0.5 font-mono text-[10px] font-semibold text-cobalt">
          {currentQ.subject}
        </span>
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <span className="font-mono text-xs font-semibold text-ink-muted">
          Item {currentQ.num} of 20
        </span>
        {feedback === "correct" && (
          <span className="inline-flex items-center gap-1 rounded border border-pass-border bg-pass-bg px-2 py-0.5 font-mono text-[11px] font-semibold text-pass">
            <IconCheck size={12} stroke={2.5} />
            Correct
          </span>
        )}
      </div>

      <p className="mt-2 font-display text-base font-semibold leading-snug text-ink">
        {currentQ.stem}
      </p>

      <div className="mt-4 space-y-2">
        {currentQ.choices.map((choice, idx) => {
          const picked = selectedChoice === idx;
          const isCorrect = picked && idx === currentQ.answerIndex;
          return (
            <div
              key={choice}
              className={`flex items-center gap-3 rounded-lg border px-3 py-2 text-sm transition-colors ${
                isCorrect
                  ? "border-pass-border bg-pass-bg text-pass font-semibold"
                  : "border-rule bg-paper text-ink"
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-semibold ${
                  isCorrect
                    ? "border-pass bg-pass text-white"
                    : "border-rule-strong bg-sheet text-ink-muted"
                }`}
              >
                {CHOICE_LETTERS[idx]}
              </span>
              <span>{choice}</span>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="relative h-full min-h-[300px] w-full overflow-hidden bg-[#ebe7de]">
      <ExamRoom3D
        contained
        questionIndex={qIdx}
        feedback={feedback}
        streak={streak}
        isViewingPaper={!isSubmitting}
        isSubmitting={isSubmitting}
        paperScale={0.78}
        playerSeatNumber={5}
        paperContent={paperContent}
      />

      {/* Top In-Game HUD Bar */}
      <div className="pointer-events-none relative z-10 flex items-center justify-between gap-2 p-3">
        <div className="inline-flex items-center gap-2 rounded-lg border border-rule bg-sheet/90 px-2.5 py-1 text-[11px] font-semibold text-ink shadow-sm backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full bg-pass animate-pulse" />
          <span className="font-mono">
            Q{currentQ.num}/20
          </span>
          <span className="text-ink-subtle">|</span>
          <span className="text-ink-muted">Study Mode</span>
        </div>

        <div className="flex items-center gap-1.5">
          {streak > 0 && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-flag-border bg-flag-bg/95 px-2 py-1 font-mono text-[11px] font-semibold text-flag shadow-sm">
              <IconFlame size={12} stroke={2} />
              {streak}x
            </span>
          )}
          <span className="rounded-lg border border-rule bg-sheet/90 px-2.5 py-1 font-mono text-[11px] font-semibold text-ink shadow-sm backdrop-blur-sm tabular-nums">
            00:{String(elapsedSec).padStart(2, "0")}
          </span>
        </div>
      </div>

      {/* Bottom Submission Banner during walk-to-proctor */}
      {isSubmitting && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center px-4">
          <div className="rounded-lg border border-cobalt-border bg-sheet/95 px-3.5 py-2 text-xs font-semibold text-cobalt shadow-md backdrop-blur-sm">
            Passing paper to the proctor...
          </div>
        </div>
      )}
    </div>
  );
}
