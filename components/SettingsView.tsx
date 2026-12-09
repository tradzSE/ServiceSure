"use client";

import { useState } from "react";
import {
  IconArrowLeft,
  IconBook,
  IconCheck,
  IconClock,
  IconPlayerPlay,
} from "@tabler/icons-react";
import {
  formatDuration,
  getAvailableQuestions,
  getLevelSubjects,
  getRecommendedDurationSeconds,
} from "@/lib/exam";
import { savePlayerProfile } from "@/lib/profile";
import { EXAM_LEVEL_META, SUBJECT_META } from "@/lib/sources";
import type { ExamConfig, ExamLevel, ExamMode, Subject } from "@/lib/types";

interface SettingsViewProps {
  config: ExamConfig;
  initialDisplayName: string;
  initialShirtColor: string;
  onSaveSettings: (
    nextConfig: ExamConfig,
    displayName: string,
    shirtColor: string
  ) => void;
  onStartExam?: (nextConfig: ExamConfig) => void;
  onBackToMenu?: () => void;
}

export function SettingsView({
  config,
  initialDisplayName,
  initialShirtColor,
  onSaveSettings,
  onStartExam,
  onBackToMenu,
}: SettingsViewProps) {
  const [level, setLevel] = useState<ExamLevel>(config.level);
  const [mode, setMode] = useState<ExamMode>(config.mode);
  const [subject, setSubject] = useState<Subject | "all">(config.subject);
  const [questionCount, setQuestionCount] = useState<number>(
    config.questionCount
  );

  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const availableSubjects = getLevelSubjects(level);
  const effectiveSubject =
    subject === "all" || availableSubjects.includes(subject) ? subject : "all";
  const poolSize = getAvailableQuestions(level, effectiveSubject).length;
  const fullPoolCount = getAvailableQuestions(level, "all").length;

  const countOptions = [20, 40, 75, 100, poolSize].filter(
    (v, idx, arr) => v > 0 && v <= poolSize && arr.indexOf(v) === idx
  );
  const effectiveCount =
    questionCount <= 0 || questionCount > poolSize ? poolSize : questionCount;

  const handleLevelChange = (nextLevel: ExamLevel) => {
    setLevel(nextLevel);
    const nextSubjects = getLevelSubjects(nextLevel);
    if (subject !== "all" && !nextSubjects.includes(subject)) {
      setSubject("all");
    }
    setSavedToast(false);
  };

  const persistCurrentSettings = async (): Promise<ExamConfig> => {
    setSaving(true);
    const nextConfig: ExamConfig = {
      level,
      mode,
      subject: effectiveSubject,
      questionCount: effectiveCount,
    };
    const saved = await savePlayerProfile(
      initialDisplayName,
      initialShirtColor,
      nextConfig
    );
    onSaveSettings(saved.config, saved.displayName, saved.shirtColor);
    setSaving(false);
    return saved.config;
  };

  const handleSave = async () => {
    await persistCurrentSettings();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3500);
  };

  const handleSaveAndStart = async () => {
    const savedConfig = await persistCurrentSettings();
    onStartExam?.(savedConfig);
  };

  return (
    <main className="mx-auto max-w-3xl px-5 py-6 sm:px-8 sm:py-7">
      <header className="border-b border-rule pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Settings
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Configure your default exam level, practice mode, subject, and item count.
        </p>
      </header>

      <div className="mt-6">
        {/* Exam Defaults */}
        <section className="space-y-5 rounded-xl border border-rule bg-sheet p-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block font-display text-xs font-semibold text-ink">
                Exam Level
              </label>
              <div className="mt-2 space-y-2">
                {(["professional", "subprofessional"] as const).map((lvl) => {
                  const meta = EXAM_LEVEL_META[lvl];
                  const active = level === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => handleLevelChange(lvl)}
                      aria-pressed={active}
                      className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                        active
                          ? "border-cobalt bg-cobalt-tint"
                          : "border-rule bg-paper/60 hover:border-rule-strong"
                      }`}
                    >
                      <span className="font-display text-sm font-semibold text-ink">
                        {meta.label}
                      </span>
                      <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                        {meta.officialItems} items
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block font-display text-xs font-semibold text-ink">
                Practice Mode
              </label>
              <div className="mt-2 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode("study");
                    setSavedToast(false);
                  }}
                  aria-pressed={mode === "study"}
                  className={`flex w-full items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                    mode === "study"
                      ? "border-cobalt bg-cobalt-tint"
                      : "border-rule bg-paper/60 hover:border-rule-strong"
                  }`}
                >
                  <IconBook
                    size={16}
                    stroke={1.75}
                    className="shrink-0 text-cobalt"
                  />
                  <span className="font-display text-sm font-semibold text-ink">
                    Study Mode
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode("timed");
                    setSavedToast(false);
                  }}
                  aria-pressed={mode === "timed"}
                  className={`flex w-full items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                    mode === "timed"
                      ? "border-cobalt bg-cobalt-tint"
                      : "border-rule bg-paper/60 hover:border-rule-strong"
                  }`}
                >
                  <IconClock
                    size={16}
                    stroke={1.75}
                    className="shrink-0 text-cobalt"
                  />
                  <span className="font-display text-sm font-semibold text-ink">
                    Timed Mock (
                    {formatDuration(
                      getRecommendedDurationSeconds(effectiveCount, level)
                    )}
                    )
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-rule pt-4">
            <label className="block font-display text-xs font-semibold text-ink">
              Subject
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setSubject("all");
                  setSavedToast(false);
                }}
                aria-pressed={effectiveSubject === "all"}
                className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs sm:text-sm transition-colors ${
                  effectiveSubject === "all"
                    ? "border-cobalt bg-cobalt font-medium text-white"
                    : "border-rule bg-paper/60 text-ink hover:border-rule-strong"
                }`}
              >
                All ({fullPoolCount})
              </button>
              {availableSubjects.map((subj) => {
                const count = getAvailableQuestions(level, subj).length;
                const active = effectiveSubject === subj;
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => {
                      setSubject(subj);
                      setSavedToast(false);
                    }}
                    aria-pressed={active}
                    className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs sm:text-sm transition-colors ${
                      active
                        ? "border-cobalt bg-cobalt font-medium text-white"
                        : "border-rule bg-paper/60 text-ink hover:border-rule-strong"
                    }`}
                  >
                    {SUBJECT_META[subj].shortLabel} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-rule pt-4">
            <label
              htmlFor="custom-item-count"
              className="block font-display text-xs font-semibold text-ink"
            >
              Item Count (1 to {poolSize})
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {countOptions.map((count) => {
                const active = effectiveCount === count;
                const label =
                  count === poolSize ? `All (${poolSize})` : `${count} items`;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => {
                      setQuestionCount(count === poolSize ? 0 : count);
                      setSavedToast(false);
                    }}
                    aria-pressed={active}
                    className={`min-h-9 rounded-lg border px-3.5 py-1.5 font-mono text-xs sm:text-sm tabular-nums transition-colors ${
                      active
                        ? "border-cobalt bg-cobalt-tint font-semibold text-cobalt"
                        : "border-rule bg-paper/60 text-ink hover:border-rule-strong"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
              <div className="flex items-center gap-1.5">
                <input
                  id="custom-item-count"
                  type="number"
                  min={1}
                  max={poolSize}
                  value={effectiveCount}
                  onChange={(e) => {
                    const parsed = Number.parseInt(e.target.value, 10);
                    if (Number.isNaN(parsed)) {
                      setQuestionCount(1);
                    } else {
                      setQuestionCount(Math.min(poolSize, Math.max(1, parsed)));
                    }
                    setSavedToast(false);
                  }}
                  aria-label="Custom item count"
                  className="h-9 w-20 rounded-lg border border-rule bg-paper/60 px-2.5 text-center font-mono text-xs sm:text-sm tabular-nums text-ink focus:border-cobalt focus:outline-none"
                />
                <span className="text-xs text-ink-muted">custom</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-rule pt-4">
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-5 py-2.5 font-display text-sm font-semibold transition-colors active:translate-y-px disabled:opacity-60 ${
                savedToast
                  ? "border border-pass-border bg-pass-bg text-pass"
                  : "bg-cobalt text-white hover:bg-cobalt-hover"
              }`}
            >
              {savedToast && <IconCheck size={16} stroke={2} />}
              <span>
                {saving
                  ? "Saving..."
                  : savedToast
                  ? "Settings Saved"
                  : "Save Settings"}
              </span>
            </button>
            {onStartExam && (
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveAndStart}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-cobalt px-5 py-2.5 font-display text-sm font-semibold text-white transition-colors hover:bg-cobalt-hover active:translate-y-px disabled:opacity-60"
              >
                <IconPlayerPlay size={16} stroke={2} />
                <span>{savedToast ? "Start Exam Now" : "Save & Start Exam"}</span>
              </button>
            )}
            {onBackToMenu && (
              <button
                type="button"
                onClick={onBackToMenu}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-rule bg-paper/70 px-4 py-2.5 font-display text-sm font-medium text-ink transition-colors hover:border-rule-strong hover:bg-paper"
              >
                <IconArrowLeft size={16} stroke={1.85} />
                <span>Back to Menu</span>
              </button>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
