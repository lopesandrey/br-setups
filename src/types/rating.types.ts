/**
 * Rating value type (1-5 stars)
 */
export type RatingValue = 1 | 2 | 3 | 4 | 5;

/**
 * Rating type (from ratings table)
 */
export interface Rating {
  id: string;
  setupId: string;
  userId: string;
  stars: RatingValue;
  comment: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Rating insert type (for creating new ratings)
 */
export interface RatingInsert {
  setupId: string;
  userId: string;
  stars: RatingValue;
  comment?: string;
}

/**
 * Rating update type (for updating ratings)
 */
export interface RatingUpdate {
  stars?: RatingValue;
  comment?: string;
}

/**
 * Rating from database (snake_case)
 */
export interface RatingRow {
  id: string;
  setup_id: string;
  user_id: string;
  stars: number;
  comment: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Rating statistics for a setup
 */
export interface RatingStats {
  average: number;
  count: number;
  distribution: Record<RatingValue, number>;
}

/**
 * Rating labels in Portuguese
 */
export const RATING_LABELS: Record<RatingValue, string> = {
  1: "Muito ruim",
  2: "Ruim",
  3: "Regular",
  4: "Bom",
  5: "Excelente",
} as const;

/**
 * Rating constants
 */
export const RATING = {
  MIN_STARS: 1,
  MAX_STARS: 5,
  DEFAULT_STARS: 3,
} as const;
