import { describe, it, expect } from "vitest";
import { computeQuestionStats } from "@/lib/omr/questionStats";

describe("computeQuestionStats", () => {
  it("counts correct, wrong and blank per question", () => {
    const key = [0, 2, 1];
    const sheets = [
      [0, 2, 1],   // all correct
      [0, 1, -1],  // q2 wrong, q3 blank
      [3, 2, -2],  // q1 wrong, q3 multiple → wrong
    ];
    const s = computeQuestionStats(key, 3, sheets);
    expect(s[0]).toMatchObject({ correct: 2, wrong: 1, blank: 0, total: 3 });
    expect(s[1]).toMatchObject({ correct: 2, wrong: 1, blank: 0, total: 3 });
    expect(s[2]).toMatchObject({ correct: 1, wrong: 1, blank: 1, total: 3 });
    expect(s[0].correctRate).toBeCloseTo(2 / 3);
  });

  it("never counts a question with no key as correct", () => {
    const s = computeQuestionStats([-1], 1, [[0], [-1]]);
    expect(s[0]).toMatchObject({ hasKey: false, correct: 0, total: 2 });
  });

  it("skips sheets that have no answer recorded for a question", () => {
    const s = computeQuestionStats([1, 1], 2, [[1], [1, 0]]);
    expect(s[1]).toMatchObject({ correct: 0, wrong: 1, total: 1 });
    expect(computeQuestionStats([0], 1, [])[0]).toMatchObject({ total: 0, correctRate: 0 });
  });
});
