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
