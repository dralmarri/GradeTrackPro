// A sub-group of a list (e.g. one chapter + type) was reordered: put the
// group's ids back into the same slots of the full list, in their new order.
// Everything outside the group keeps its exact place.
export function mergeGroupOrder(fullIds: string[], newGroupIds: string[]): string[] {
  const inGroup = new Set(newGroupIds);
  let k = 0;
  return fullIds.map((id) => (inGroup.has(id) ? newGroupIds[k++] : id));
}

type GroupableQuestion = { id: string; chapter?: string; kind?: string; choices: unknown[] };

// The bank page shows questions grouped: by chapter (in order of first
// appearance), then T/F, MCQ, essay inside each chapter. Number them 1..N in
// exactly that on-screen order, so the numbers always read top to bottom
// (including right after a drag).
export function displayNumbers(questions: GroupableQuestion[]): Map<string, number> {
  const kindOf = (q: GroupableQuestion) =>
    q.kind === "essay" ? "essay" : q.choices.length === 2 ? "tf" : "mcq";
  const chapters = Array.from(new Set(questions.map((q) => q.chapter || "")));
  const nums = new Map<string, number>();
  let n = 0;
  for (const ch of chapters) {
    for (const k of ["tf", "mcq", "essay"]) {
      for (const q of questions) {
        if ((q.chapter || "") === ch && kindOf(q) === k) nums.set(q.id, ++n);
      }
    }
  }
  return nums;
}
