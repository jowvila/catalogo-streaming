export const RATING_PRESETS = [7, 8, 9] as const;

export type Nota = (typeof RATING_PRESETS)[number];

export function parseNota(value: string | string[] | undefined): Nota | null {
  if (typeof value !== "string") return null;
  const n = Number(value);
  return (RATING_PRESETS as readonly number[]).includes(n) ? (n as Nota) : null;
}

export function hasResults<T>(...lists: T[][]): boolean {
  return lists.some((list) => list.length > 0);
}
