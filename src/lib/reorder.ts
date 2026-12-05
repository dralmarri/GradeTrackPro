// A sub-group of a list (e.g. one chapter + type) was reordered: put the
// group's ids back into the same slots of the full list, in their new order.
// Everything outside the group keeps its exact place.
export function mergeGroupOrder(fullIds: string[], newGroupIds: string[]): string[] {
  const inGroup = new Set(newGroupIds);
  let k = 0;
  return fullIds.map((id) => (inGroup.has(id) ? newGroupIds[k++] : id));
}
