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

// Moves an item among the ones of its group; the others keep their places.
export function moveInGroup<T extends { id: string }>(
  items: T[],
  isInGroup: (item: T) => boolean,
  id: string,
  toIndex: number,
): T[] {
  const group = items.filter(isInGroup);
  const moved = moveById(group, id, toIndex);
  if (moved === group) return items;
  let next = 0;
  return items.map((item) => (isInGroup(item) ? moved[next++] : item));
}
