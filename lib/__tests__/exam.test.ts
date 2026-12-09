import { describe, expect, it } from "vitest";
import {
  buildExamQuestions,
  evaluateExam,
  formatDuration,
  getAvailableQuestions,
  getReadinessRank,
} from "../exam";
import { QUESTION_BANK } from "../questions";

describe("CSE Question Bank", () => {
  it("contains unique question IDs and valid option indices", () => {
    const ids = new Set<string>();
    for (const q of QUESTION_BANK) {
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
      expect(q.options).toHaveLength(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThanOrEqual(3);
      expect(q.source.trim().length).toBeGreaterThan(0);
      expect(q.explanation.trim().length).toBeGreaterThan(0);
    }
  });

  it("separates analytical (professional) and clerical (subprofessional)", () => {
    const profOnly = getAvailableQuestions("professional", "clerical");
    const subOnly = getAvailableQuestions("subprofessional", "analytical");
    expect(profOnly).toHaveLength(0);
    expect(subOnly).toHaveLength(0);

    expect(getAvailableQuestions("professional", "analytical").length).toBeGreaterThan(0);
    expect(getAvailableQuestions("subprofessional", "clerical").length).toBeGreaterThan(0);
  });

  it("provides a balanced 150-item pool per exam level", () => {
    expect(getAvailableQuestions("professional", "all")).toHaveLength(150);
    expect(getAvailableQuestions("subprofessional", "all")).toHaveLength(150);
    expect(getAvailableQuestions("professional", "general-info")).toHaveLength(20);
    expect(getAvailableQuestions("professional", "verbal")).toHaveLength(45);
    expect(getAvailableQuestions("professional", "numerical")).toHaveLength(45);
    expect(getAvailableQuestions("professional", "analytical")).toHaveLength(40);
    expect(getAvailableQuestions("subprofessional", "clerical")).toHaveLength(40);
  });
});

describe("Exam Engine", () => {
  it("builds requested question count without duplicates", () => {
    const picked = buildExamQuestions({
      level: "professional",
      mode: "study",
      subject: "all",
      questionCount: 15,
    });
    expect(picked).toHaveLength(15);
    expect(new Set(picked.map((q) => q.id)).size).toBe(15);
  });

  it("returns all shuffled questions and preserves correct option mapping when questionCount is 0", () => {
    const pool = getAvailableQuestions("professional", "all");
    const picked = buildExamQuestions({
      level: "professional",
      mode: "study",
      subject: "all",
      questionCount: 0,
    });
    expect(picked).toHaveLength(pool.length);
    const byId = new Map(pool.map((q) => [q.id, q]));
    for (const q of picked) {
      const original = byId.get(q.id)!;
      expect(q.options[q.correctIndex]).toBe(original.options[original.correctIndex]);
    }
  });

  it("evaluates passing threshold at 80.00%", () => {
    const questions = getAvailableQuestions("professional", "all").slice(0, 10);
    const passingAnswers: Record<string, number> = {};
    questions.forEach((q, idx) => {
      passingAnswers[q.id] = idx < 8 ? q.correctIndex : (q.correctIndex + 1) % 4;
    });

    const passResult = evaluateExam(questions, passingAnswers);
    expect(passResult.correctCount).toBe(8);
    expect(passResult.percent).toBe(80);
    expect(passResult.passed).toBe(true);

    const failingAnswers = { ...passingAnswers };
    failingAnswers[questions[0].id] = (questions[0].correctIndex + 1) % 4;
    const failResult = evaluateExam(questions, failingAnswers);
    expect(failResult.correctCount).toBe(7);
    expect(failResult.percent).toBe(70);
    expect(failResult.passed).toBe(false);
    expect(passResult.bestStreak).toBe(8);
    expect(passResult.xpEarned).toBe(2 * 10 + 6 * 15);
  });

  it("computes readiness rank from total XP", () => {
    expect(getReadinessRank(0).title).toBe("Trainee");
    expect(getReadinessRank(250).title).toBe("Active Reviewer");
    expect(getReadinessRank(600).title).toBe("Senior Candidate");
    expect(getReadinessRank(1000).title).toBe("Civil Service Master");
  });

  it("formats durations cleanly", () => {
    expect(formatDuration(65)).toBe("01:05");
    expect(formatDuration(3661)).toBe("1:01:01");
    expect(formatDuration(0)).toBe("00:00");
  });
});
