/**
 * User model - API calls for user profile and favorites
 */

import { http } from "@/lib/http/api.client";
import type { ApiResponse, ProfileUpdate, UserProfileWithStats } from "@/types";

const API_ROUTES = {
  PROFILE: "/api/users/profile",
  FAVORITES: "/api/favorites",
};

/**
 * Get current user profile with stats
 */
export const getUserProfile = async (): Promise<
  ApiResponse<UserProfileWithStats>
> => {
  return http.get(API_ROUTES.PROFILE);
};

/**
 * Update user profile
 */
export const updateProfile = async (
  data: ProfileUpdate,
): Promise<ApiResponse<UserProfileWithStats>> => {
  return http.patch(API_ROUTES.PROFILE, data);
};

/**
 * Get user's favorite setup IDs
 */
export const getUserFavoriteIds = async (): Promise<ApiResponse<string[]>> => {
  return http.get(`${API_ROUTES.FAVORITES}?idsOnly=true`);
};

interface FavoriteSetupsResponse {
  setups: unknown[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

/**
 * Get user's favorite setups with details
 */
export const getUserFavoriteSetups = async (
  page: number = 1,
  limit: number = 10,
): Promise<ApiResponse<FavoriteSetupsResponse>> => {
  return http.get(`${API_ROUTES.FAVORITES}?page=${page}&limit=${limit}`);
};

/**
 * Add setup to favorites
 */
export const addToFavorites = async (
  setupId: string,
): Promise<ApiResponse<{ isFavorited: boolean }>> => {
  return http.post(API_ROUTES.FAVORITES, { setupId });
};

/**
 * Remove setup from favorites
 */
export const removeFromFavorites = async (
  setupId: string,
): Promise<ApiResponse<{ isFavorited: boolean }>> => {
  return http.delete(API_ROUTES.FAVORITES, { data: { setupId } });
};

/**
 * Toggle favorite status
 */
export const toggleFavorite = async (
  setupId: string,
  isFavorited: boolean,
): Promise<ApiResponse<{ isFavorited: boolean }>> => {
  if (isFavorited) {
    return removeFromFavorites(setupId);
  }
  return addToFavorites(setupId);
};
