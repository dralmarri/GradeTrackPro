import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import OmrStatsDialog from "@/components/OmrStatsDialog";
import type { OmrExam } from "@/types/exam";

vi.mock("@/hooks/useLanguage", () => ({ useLanguage: () => ({ lang: "ar" }) }));
vi.mock("@/hooks/useOmrScans", () => ({
  useOmrScans: () => ({
    loading: false,
    scans: [
      { id: "1", studentId: "a", studentName: "أ", answers: [0, 1], score: 10, rawCorrect: 2, createdAt: "" },
      { id: "2", studentId: "b", studentName: "ب", answers: [0, 0], score: 5, rawCorrect: 1, createdAt: "" },
      { id: "3", studentId: "c", studentName: "ج", answers: [2, -1], score: 0, rawCorrect: 0, createdAt: "" },
    ],
  }),
}));

const exam = {
  id: "e", courseId: "c", title: "اختبار", questionCount: 2, choiceCount: 4,
  targetComponent: "exam1", maxScore: 10, answerKey: [0, 1], studentIdDigits: 4,
  createdAt: "", updatedAt: "",
} as unknown as OmrExam;

describe("OmrStatsDialog per-question counts", () => {
  it("shows how many students answered each question correctly", () => {
    render(<OmrStatsDialog exam={exam} open onClose={() => {}} />);
    expect(screen.getByText("الإجابات الصحيحة لكل سؤال")).toBeTruthy();
    const rows = screen.getAllByText(/من 3/);
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toContain("2 من 3");
    expect(rows[1].textContent).toContain("1 من 3");
  });
});
