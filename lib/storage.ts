import type { ExamLevel, ExamMode, Subject } from "./types";
import type { SubjectBreakdown } from "./exam";

export interface ExamAttemptRecord {
  id: string;
  completedAt: string;
  level: ExamLevel;
  mode: ExamMode;
  subject: Subject | "all";
  correctCount: number;
  totalCount: number;
  percent: number;
  passed: boolean;
  bestStreak?: number;
  xpEarned?: number;
  elapsedSeconds: number;
  breakdown: SubjectBreakdown[];
  missedQuestionIds: string[];
}

const HISTORY_KEY = "cse_reviewer_history_v1";
const BOOKMARKS_KEY = "cse_reviewer_bookmarks_v1";

export function loadAttemptHistory(): ExamAttemptRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAttemptRecord(record: ExamAttemptRecord): ExamAttemptRecord[] {
  const existing = loadAttemptHistory();
  const next = [record, ...existing].slice(0, 30);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

export function clearAttemptHistory(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadBookmarks(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function toggleBookmarkId(questionId: string): string[] {
  const existing = loadBookmarks();
  const exists = existing.includes(questionId);
  const next = exists
    ? existing.filter((id) => id !== questionId)
    : [...existing, questionId];

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }
  return next;
}

export function computeTotalXp(history: ExamAttemptRecord[]): number {
  return history.reduce((sum, item) => sum + (item.xpEarned ?? item.correctCount * 10), 0);
}

export function computeOverallSubjectStats(
  history: ExamAttemptRecord[]
): Record<Subject, { correct: number; total: number }> {
  const stats: Record<Subject, { correct: number; total: number }> = {
    verbal: { correct: 0, total: 0 },
    numerical: { correct: 0, total: 0 },
    analytical: { correct: 0, total: 0 },
    clerical: { correct: 0, total: 0 },
    "general-info": { correct: 0, total: 0 },
  };

  for (const attempt of history) {
    for (const row of attempt.breakdown) {
      stats[row.subject].correct += row.correct;
      stats[row.subject].total += row.total;
    }
  }

  return stats;
}
