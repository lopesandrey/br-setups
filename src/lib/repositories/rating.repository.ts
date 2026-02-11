import { createServerSupabaseClient } from "@/lib/db/supabase-server";
import type { Rating, RatingStats } from "@/types/rating.types";

/**
 * Rating Repository
 * Data access layer for rating operations
 */
export const ratingRepository = {
  /**
   * Create or update a rating (upsert)
   */
  async upsert(
    userId: string,
    setupId: string,
    stars: number,
    comment?: string,
  ): Promise<Rating | null> {
    const supabase = await createServerSupabaseClient();

    const { data, error } = await supabase
      .from("ratings")
      .upsert(
        {
          user_id: userId,
          setup_id: setupId,
          stars,
          comment: comment || null,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "user_id,setup_id",
        },
      )
      .select()
      .single();

    if (error) {
      console.error("Error upserting rating:", error);
      throw error;
    }

    return data;
  },

  /**
   * Get a specific rating by user and setup
   */
  async getByUserAndSetup(
    userId: string,
    setupId: string,
  ): Promise<Rating | null> {
    const supabase = await createServerSupabaseClient();

    const { data, error } = await supabase
      .from("ratings")
      .select("*")
      .eq("user_id", userId)
      .eq("setup_id", setupId)
      .single();

    if (error && error.code !== "PGRST116") {
      // PGRST116 = no rows returned
      console.error("Error getting rating:", error);
      throw error;
    }

    return data;
  },

  /**
   * Get all ratings for a setup
   */
  async getBySetupId(setupId: string): Promise<Rating[]> {
    const supabase = await createServerSupabaseClient();

    const { data, error } = await supabase
      .from("ratings")
      .select("*")
      .eq("setup_id", setupId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error getting ratings:", error);
      throw error;
    }

    return data || [];
  },

  /**
   * Get rating statistics for a setup
   */
  async getStats(setupId: string, userId?: string): Promise<RatingStats> {
    const supabase = await createServerSupabaseClient();

    // Get all ratings for the setup
    const { data: ratings, error } = await supabase
      .from("ratings")
      .select("stars, user_id")
      .eq("setup_id", setupId);

    if (error) {
      console.error("Error getting rating stats:", error);
      throw error;
    }

    // Calculate statistics
    const count = ratings?.length || 0;
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let total = 0;
    let userRating: number | null = null;

    for (const rating of ratings || []) {
      const stars = rating.stars as 1 | 2 | 3 | 4 | 5;
      distribution[stars]++;
      total += stars;

      if (userId && rating.user_id === userId) {
        userRating = stars;
      }
    }

    const average = count > 0 ? Math.round((total / count) * 100) / 100 : 0;

    return {
      average,
      count,
      userRating,
      distribution,
    };
  },

  /**
   * Delete a rating
   */
  async delete(userId: string, setupId: string): Promise<boolean> {
    const supabase = await createServerSupabaseClient();

    const { error } = await supabase
      .from("ratings")
      .delete()
      .eq("user_id", userId)
      .eq("setup_id", setupId);

    if (error) {
      console.error("Error deleting rating:", error);
      throw error;
    }

    return true;
  },

  /**
   * Get all ratings by a user
   */
  async getByUserId(userId: string): Promise<Rating[]> {
    const supabase = await createServerSupabaseClient();

    const { data, error } = await supabase
      .from("ratings")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error getting user ratings:", error);
      throw error;
    }

    return data || [];
  },
};

export default ratingRepository;
