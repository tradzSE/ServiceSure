import { describe, expect, it } from "vitest";
import { computeOverallSubjectStats, type ExamAttemptRecord } from "../storage";

describe("Storage & Subject Aggregation", () => {
  it("aggregates subject accuracy across multiple exam attempts", () => {
    const history: ExamAttemptRecord[] = [
      {
        id: "1",
        completedAt: "2026-12-07T05:00:00Z",
        level: "professional",
        mode: "study",
        subject: "all",
        correctCount: 8,
        totalCount: 10,
        percent: 80,
        passed: true,
        elapsedSeconds: 120,
        missedQuestionIds: ["va-01", "na-02"],
        breakdown: [
          { subject: "verbal", label: "Verbal Ability", correct: 4, total: 5, percent: 80 },
          { subject: "numerical", label: "Numerical Ability", correct: 4, total: 5, percent: 80 },
        ],
      },
      {
        id: "2",
        completedAt: "2026-12-07T05:10:00Z",
        level: "professional",
        mode: "timed",
        subject: "verbal",
        correctCount: 5,
        totalCount: 5,
        percent: 100,
        passed: true,
        elapsedSeconds: 90,
        missedQuestionIds: [],
        breakdown: [
          { subject: "verbal", label: "Verbal Ability", correct: 5, total: 5, percent: 100 },
        ],
      },
    ];

    const stats = computeOverallSubjectStats(history);
    expect(stats.verbal).toEqual({ correct: 9, total: 10 });
    expect(stats.numerical).toEqual({ correct: 4, total: 5 });
    expect(stats.analytical).toEqual({ correct: 0, total: 0 });
  });
});
