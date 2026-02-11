import { http } from "@/lib/http/api.client";
import type { RatingInput, RatingStats, Rating } from "@/types/rating.types";
import type { ApiResponse } from "@/types";

/**
 * Rating Model
 * Frontend API calls for rating operations
 */

/**
 * Submit a rating for a setup
 */
export const submitRating = async (
  data: RatingInput,
): Promise<ApiResponse<Rating>> => {
  return http.post<Rating>("/api/ratings", data);
};

/**
 * Get rating statistics for a setup
 */
export const getSetupRatings = async (
  setupId: string,
): Promise<ApiResponse<RatingStats>> => {
  return http.get<RatingStats>(`/api/ratings/${setupId}`);
};

/**
 * Delete user's rating for a setup
 */
export const deleteRating = async (
  setupId: string,
): Promise<ApiResponse<void>> => {
  return http.delete<void>(`/api/ratings/${setupId}`);
};
