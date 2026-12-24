// Returns the same array when nothing moves, so callers can skip the save.
export function moveById<T extends { id: string }>(
  items: T[],
  id: string,
  toIndex: number,
): T[] {
  const from = items.findIndex((item) => item.id === id);
  const to = Math.min(Math.max(toIndex, 0), items.length - 1);
  if (from === -1 || from === to) return items;
  const moved = [...items];
  const [item] = moved.splice(from, 1);
  moved.splice(to, 0, item);
  return moved;
}
