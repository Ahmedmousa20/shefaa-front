// The share of a part, from 0 to 1. Nothing to share out counts as 0.
export function ratio(part: number, total: number): number {
  return total > 0 ? part / total : 0;
}

// Growth from one period to the next, 0.25 for 25% more. Null when it can't be told: the first period is empty.
export function growth(current: number, previous: number): number | null {
  if (previous > 0) return (current - previous) / previous;
  return current > 0 ? null : 0;
}
