/**
 * Rating type definitions
 */

/**
 * Rating entity from database
 */
export interface Rating {
  id: string;
  setup_id: string;
  user_id: string;
  stars: number;
  comment?: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Rating with user info for display
 */
export interface RatingWithUser extends Rating {
  user?: {
    id: string;
    name: string;
    country: string;
  };
}

/**
 * Rating statistics for a setup
 */
export interface RatingStats {
  average: number;
  count: number;
  userRating?: number | null;
  distribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

/**
 * Input for creating/updating a rating
 */
export interface RatingInput {
  setupId: string;
  stars: number;
  comment?: string;
}

/**
 * Response from rating API
 */
export interface RatingResponse {
  success: boolean;
  data?: Rating;
  error?: string;
  message?: string;
}

/**
 * Response from rating stats API
 */
export interface RatingStatsResponse {
  success: boolean;
  data?: RatingStats;
  error?: string;
}

/**
 * Star value type (1-5)
 */
export type StarValue = 1 | 2 | 3 | 4 | 5;
