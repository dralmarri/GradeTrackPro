// Per-question results for one exam form: how many students answered each
// question correctly, wrongly, or left it blank. `answers` arrays hold the
// chosen choice index per question (-1 = blank, -2 = multiple/ambiguous).
// A question whose key is not set (-1) has no "correct" — hasKey=false.

export interface QuestionStat {
  qi: number;
  correct: number;
  wrong: number;
  blank: number;
  total: number;       // students with an answer recorded for this question
  hasKey: boolean;
  correctRate: number; // correct / total (0 when total = 0)
}

export function computeQuestionStats(
  answerKey: number[],
  questionCount: number,
  answerSheets: number[][],
): QuestionStat[] {
  return Array.from({ length: questionCount }, (_, qi) => {
    const key = answerKey[qi] ?? -1;
    const hasKey = key >= 0;
    let correct = 0, wrong = 0, blank = 0;
    for (const answers of answerSheets) {
      const a = answers[qi];
      if (a === undefined || a === null) continue;
      if (hasKey && a === key) correct++;
      else if (a === -1) blank++;
      else wrong++;
    }
    const total = correct + wrong + blank;
    return { qi, correct, wrong, blank, total, hasKey, correctRate: total ? correct / total : 0 };
  });
}
