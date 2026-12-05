import { describe, it, expect } from "vitest";
import { mergeGroupOrder } from "@/lib/reorder";

describe("mergeGroupOrder", () => {
  it("reorders only the group's slots, leaving other questions in place", () => {
    // a,c,e are one group (e.g. chapter 1 T/F); b,d are another
    const full = ["a", "b", "c", "d", "e"];
    expect(mergeGroupOrder(full, ["e", "a", "c"])).toEqual(["e", "b", "a", "d", "c"]);
  });
  it("is a no-op when the group order is unchanged", () => {
    expect(mergeGroupOrder(["a", "b", "c"], ["a", "c"])).toEqual(["a", "b", "c"]);
  });
  it("moving the last item to the top", () => {
    expect(mergeGroupOrder(["a", "b", "c", "d"], ["d", "a", "b", "c"])).toEqual(["d", "a", "b", "c"]);
  });
});

import { displayNumbers } from "@/lib/reorder";

describe("displayNumbers", () => {
  const tf = ["صح", "خطأ"], mcq = ["a", "b", "c", "d"];
  it("numbers questions top to bottom in the grouped on-screen order", () => {
    const qs = [
      { id: "m1", chapter: "ف1", choices: mcq },
      { id: "t1", chapter: "ف1", choices: tf },
      { id: "x1", chapter: "ف2", choices: tf },
      { id: "e1", chapter: "ف1", kind: "essay", choices: [] },
      { id: "t2", chapter: "ف1", choices: tf },
    ];
    const n = displayNumbers(qs);
    // ف1: T/F (t1, t2), MCQ (m1), essay (e1); then ف2: x1
    expect(["t1", "t2", "m1", "e1", "x1"].map((id) => n.get(id))).toEqual([1, 2, 3, 4, 5]);
  });
});
