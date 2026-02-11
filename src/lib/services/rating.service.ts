import { ratingRepository } from "@/lib/repositories/rating.repository";
import { createServerSupabaseClient } from "@/lib/db/supabase-server";
import type { Rating, RatingStats } from "@/types/rating.types";

/**
 * Rating Service
 * Business logic layer for rating operations
 */
export const ratingService = {
  /**
   * Submit a rating (create or update)
   */
  async submitRating(
    setupId: string,
    stars: number,
    comment?: string,
  ): Promise<{ rating: Rating | null; error?: string }> {
    try {
      // Get current user
      const supabase = await createServerSupabaseClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return { rating: null, error: "Usuário não autenticado" };
      }

      // Verify setup exists
      const { data: setup } = await supabase
        .from("setups")
        .select("id")
        .eq("id", setupId)
        .single();

      if (!setup) {
        return { rating: null, error: "Setup não encontrado" };
      }

      // Upsert rating
      const rating = await ratingRepository.upsert(
        user.id,
        setupId,
        stars,
        comment,
      );

      return { rating };
    } catch (error) {
      console.error("Error submitting rating:", error);
      return { rating: null, error: "Erro ao salvar avaliação" };
    }
  },

  /**
   * Get rating statistics for a setup
   */
  async getSetupRatingStats(setupId: string): Promise<RatingStats> {
    try {
      // Get current user if authenticated
      const supabase = await createServerSupabaseClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      return await ratingRepository.getStats(setupId, user?.id);
    } catch (error) {
      console.error("Error getting rating stats:", error);
      return {
        average: 0,
        count: 0,
        userRating: null,
        distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      };
    }
  },

  /**
   * Delete user's rating for a setup
   */
  async deleteRating(
    setupId: string,
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Get current user
      const supabase = await createServerSupabaseClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return { success: false, error: "Usuário não autenticado" };
      }

      await ratingRepository.delete(user.id, setupId);
      return { success: true };
    } catch (error) {
      console.error("Error deleting rating:", error);
      return { success: false, error: "Erro ao remover avaliação" };
    }
  },

  /**
   * Get user's rating for a specific setup
   */
  async getUserRating(setupId: string): Promise<Rating | null> {
    try {
      const supabase = await createServerSupabaseClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return null;
      }

      return await ratingRepository.getByUserAndSetup(user.id, setupId);
    } catch (error) {
      console.error("Error getting user rating:", error);
      return null;
    }
  },

  /**
   * Get all ratings by the current user
   */
  async getUserRatings(): Promise<Rating[]> {
    try {
      const supabase = await createServerSupabaseClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return [];
      }

      return await ratingRepository.getByUserId(user.id);
    } catch (error) {
      console.error("Error getting user ratings:", error);
      return [];
    }
  },
};

export default ratingService;
