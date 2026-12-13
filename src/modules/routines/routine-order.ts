import type { MoveDirection } from "./routines.types";

// Devuelve el nuevo orden o null si el elemento no existe o ya está en el extremo.
export function moveItemInOrder(
  orderedIds: readonly string[],
  itemId: string,
  direction: MoveDirection,
): string[] | null {
  const currentIndex = orderedIds.indexOf(itemId);
  if (currentIndex === -1) return null;
  const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
  if (targetIndex < 0 || targetIndex >= orderedIds.length) return null;
  const reordered = [...orderedIds];
  [reordered[currentIndex], reordered[targetIndex]] = [
    reordered[targetIndex],
    reordered[currentIndex],
  ];
  return reordered;
}
