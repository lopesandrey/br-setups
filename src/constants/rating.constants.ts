/**
 * Rating system constants
 */

export const RATING = {
  MIN_STARS: 1,
  MAX_STARS: 5,
  DEFAULT_STARS: 3,
} as const;

export const RATING_LABELS: Record<number, string> = {
  1: "Muito ruim",
  2: "Ruim",
  3: "Regular",
  4: "Bom",
  5: "Excelente",
} as const;

export const RATING_COLORS: Record<number, string> = {
  1: "text-orange-500",
  2: "text-amber-500",
  3: "text-yellow-500",
  4: "text-lime-500",
  5: "text-green-500",
} as const;
