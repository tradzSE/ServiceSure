import { QUESTION_BANK } from "./questions";
import { EXAM_LEVEL_META, PASSING_GRADE_PERCENT, SUBJECT_META } from "./sources";
import type { ExamConfig, ExamLevel, Question, Subject } from "./types";

export function getAvailableQuestions(
  level: ExamLevel,
  subject: Subject | "all"
): Question[] {
  return QUESTION_BANK.filter((q) => {
    const matchesLevel = q.levels.includes(level);
    const matchesSubject = subject === "all" || q.subject === subject;
    return matchesLevel && matchesSubject;
  });
}

function shuffleQuestionOptions(
  question: Question,
  rng: () => number
): Question {
  const indexed = question.options.map((text, idx) => ({
    text,
    isCorrect: idx === question.correctIndex,
  }));
  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }
  const nextCorrectIndex = indexed.findIndex((item) => item.isCorrect);
  const options: readonly [string, string, string, string] = [
    indexed[0]?.text ?? question.options[0],
    indexed[1]?.text ?? question.options[1],
    indexed[2]?.text ?? question.options[2],
    indexed[3]?.text ?? question.options[3],
  ];
  const validCorrectIndex: 0 | 1 | 2 | 3 =
    nextCorrectIndex === 0 ||
    nextCorrectIndex === 1 ||
    nextCorrectIndex === 2 ||
    nextCorrectIndex === 3
      ? nextCorrectIndex
      : question.correctIndex;
  return {
    ...question,
    options,
    correctIndex: validCorrectIndex,
  };
}

export function shuffleQuestions(
  items: Question[],
  rng: () => number = Math.random
): Question[] {
  const copy = items.map((q) => shuffleQuestionOptions(q, rng));
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildExamQuestions(
  config: ExamConfig,
  rng: () => number = Math.random
): Question[] {
  const pool = getAvailableQuestions(config.level, config.subject);
  const shuffled = shuffleQuestions(pool, rng);
  if (config.questionCount <= 0 || config.questionCount >= shuffled.length) {
    return shuffled;
  }
  return shuffled.slice(0, config.questionCount);
}

export function getRecommendedDurationSeconds(
  questionCount: number,
  level: ExamLevel
): number {
  const secondsPerItem = level === "professional" ? 76 : 66;
  return Math.max(60, questionCount * secondsPerItem);
}

export function formatDuration(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;

  const pad = (n: number) => String(n).padStart(2, "0");
  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

export interface SubjectBreakdown {
  subject: Subject;
  label: string;
  correct: number;
  total: number;
  percent: number;
}

export interface ExamResult {
  correctCount: number;
  answeredCount: number;
  totalCount: number;
  percent: number;
  passed: boolean;
  bestStreak: number;
  xpEarned: number;
  breakdown: SubjectBreakdown[];
}

export function evaluateExam(
  questions: Question[],
  answers: Record<string, number>
): ExamResult {
  const totalCount = questions.length;
  let correctCount = 0;
  let answeredCount = 0;
  let currentStreak = 0;
  let bestStreak = 0;
  let xpEarned = 0;

  const subjectMap = new Map<Subject, { correct: number; total: number }>();

  for (const q of questions) {
    const current = subjectMap.get(q.subject) ?? { correct: 0, total: 0 };
    current.total += 1;

    const chosen = answers[q.id];
    if (chosen !== undefined) {
      answeredCount += 1;
      if (chosen === q.correctIndex) {
        correctCount += 1;
        current.correct += 1;
        currentStreak += 1;
        if (currentStreak > bestStreak) {
          bestStreak = currentStreak;
        }
        // 10 XP per correct answer + 5 bonus XP when streak is 3 or higher
        xpEarned += currentStreak >= 3 ? 15 : 10;
      } else {
        currentStreak = 0;
      }
    } else {
      currentStreak = 0;
    }

    subjectMap.set(q.subject, current);
  }

  const percent =
    totalCount === 0 ? 0 : Math.round((correctCount / totalCount) * 10000) / 100;

  const breakdown: SubjectBreakdown[] = Array.from(subjectMap.entries()).map(
    ([subject, stats]) => ({
      subject,
      label: SUBJECT_META[subject].label,
      correct: stats.correct,
      total: stats.total,
      percent:
        stats.total === 0
          ? 0
          : Math.round((stats.correct / stats.total) * 1000) / 10,
    })
  );

  return {
    correctCount,
    answeredCount,
    totalCount,
    percent,
    passed: percent >= PASSING_GRADE_PERCENT,
    bestStreak,
    xpEarned,
    breakdown,
  };
}

export function getReadinessRank(totalXp: number): {
  title: string;
  nextThreshold: number | null;
} {
  if (totalXp >= 1000) {
    return { title: "Civil Service Master", nextThreshold: null };
  }
  if (totalXp >= 500) {
    return { title: "Senior Candidate", nextThreshold: 1000 };
  }
  if (totalXp >= 200) {
    return { title: "Active Reviewer", nextThreshold: 500 };
  }
  return { title: "Trainee", nextThreshold: 200 };
}

export function getLevelSubjects(level: ExamLevel): Subject[] {
  return EXAM_LEVEL_META[level].subjects;
}
