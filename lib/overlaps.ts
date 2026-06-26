// Half-open interval overlap: [aStart, aEnd) vs [bStart, bEnd).
// Touching ranges (aEnd === bStart) do NOT overlap — checkout day frees the room.
export function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date): boolean {
  return aStart < bEnd && aEnd > bStart;
}
