/**
 * User repository
 * Handles database operations for user profiles
 */

import { createServerSupabaseClient } from "@/lib/db/supabase-server";
import { transformSetupWithAuthor } from "@/lib/repositories/setup.repository";
import type {
  Profile,
  ProfileRow,
  ProfileUpdate,
  UserProfileWithStats,
  SetupWithAuthor,
} from "@/types";

/**
 * Maps database row to Profile type
 */
const mapRowToProfile = (row: ProfileRow): Profile => ({
  id: row.id,
  email: row.email,
  name: row.name,
  country: row.country,
  createdAt: new Date(row.created_at),
  updatedAt: new Date(row.updated_at),
});

/**
 * Get user profile by ID
 */
export const getUserById = async (userId: string): Promise<Profile | null> => {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error || !data) {
    console.error("Error fetching user:", error);
    return null;
  }

  return mapRowToProfile(data);
};

/**
 * Get user profile with statistics
 */
export const getUserWithStats = async (
  userId: string,
): Promise<UserProfileWithStats | null> => {
  const supabase = await createServerSupabaseClient();

  // Get profile
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (profileError || !profile) {
    console.error("Error fetching user profile:", profileError);
    return null;
  }

  // Get setup statistics
  const { data: setups, error: setupsError } = await supabase
    .from("setups")
    .select("id, downloads, rating_average")
    .eq("user_id", userId);

  if (setupsError) {
    console.error("Error fetching user setups:", setupsError);
  }

  // Get favorites count
  const { count: favoriteCount, error: favoritesError } = await supabase
    .from("favorites")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);

  if (favoritesError) {
    console.error("Error fetching favorites count:", favoritesError);
  }

  const setupCount = setups?.length || 0;
  const downloadCount =
    setups?.reduce(
      (acc: number, setup: { downloads: number | null }) =>
        acc + (setup.downloads || 0),
      0,
    ) || 0;
  const averageRating =
    setups && setups.length > 0
      ? setups.reduce(
          (acc: number, setup: { rating_average: number | null }) =>
            acc + (setup.rating_average || 0),
          0,
        ) / setups.length
      : 0;

  return {
    ...mapRowToProfile(profile),
    setupCount,
    downloadCount,
    favoriteCount: favoriteCount || 0,
    averageRating: Math.round(averageRating * 100) / 100,
  };
};

/**
 * Update user profile
 */
export const updateUser = async (
  userId: string,
  updates: ProfileUpdate,
): Promise<Profile | null> => {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("profiles")
    .update({
      name: updates.name,
      country: updates.country,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)
    .select()
    .single();

  if (error || !data) {
    console.error("Error updating user:", error);
    return null;
  }

  return mapRowToProfile(data);
};

/**
 * Add favorite
 */
export const addFavorite = async (
  userId: string,
  setupId: string,
): Promise<boolean> => {
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase.from("favorites").insert({
    user_id: userId,
    setup_id: setupId,
  });

  if (error) {
    // Unique constraint error means it's already a favorite
    if (error.code === "23505") {
      return true;
    }
    console.error("Error adding favorite:", error);
    return false;
  }

  return true;
};

/**
 * Remove favorite
 */
export const removeFavorite = async (
  userId: string,
  setupId: string,
): Promise<boolean> => {
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from("favorites")
    .delete()
    .eq("user_id", userId)
    .eq("setup_id", setupId);

  if (error) {
    console.error("Error removing favorite:", error);
    return false;
  }

  return true;
};

/**
 * Get user favorites
 */
export const getUserFavorites = async (userId: string): Promise<string[]> => {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("favorites")
    .select("setup_id")
    .eq("user_id", userId);

  if (error) {
    console.error("Error fetching favorites:", error);
    return [];
  }

  return data.map((row: { setup_id: string }) => row.setup_id);
};

/**
 * Check if setup is favorited by user
 */
export const isFavorited = async (
  userId: string,
  setupId: string,
): Promise<boolean> => {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("favorites")
    .select("user_id")
    .eq("user_id", userId)
    .eq("setup_id", setupId)
    .single();

  if (error || !data) {
    return false;
  }

  return true;
};

/**
 * Get user's setups
 */
export const getUserSetups = async (
  userId: string,
  page: number = 1,
  limit: number = 10,
) => {
  const supabase = await createServerSupabaseClient();
  const offset = (page - 1) * limit;

  const { data, count, error } = await supabase
    .from("setups")
    .select("*, profiles!inner(name, country)", { count: "exact" })
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    console.error("Error fetching user setups:", error);
    return { setups: [], total: 0 };
  }

  return {
    setups: data || [],
    total: count || 0,
  };
};

/**
 * Get user's favorite setups with details
 */
export const getUserFavoriteSetups = async (
  userId: string,
  page: number = 1,
  limit: number = 10,
): Promise<{ setups: SetupWithAuthor[]; total: number }> => {
  const supabase = await createServerSupabaseClient();
  const offset = (page - 1) * limit;

  const { data, count, error } = await supabase
    .from("favorites")
    .select(
      `
      setup_id,
      created_at,
      setups (
        *,
        profiles!setups_user_id_fkey(name, country)
      )
    `,
      { count: "exact" },
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    console.error("Error fetching favorite setups:", error);
    return { setups: [], total: 0 };
  }

  // Extract setups from the join and transform to camelCase

  const setups: SetupWithAuthor[] = (data || [])
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((fav: { setups: any }) => fav.setups)
    .filter(Boolean)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((setup: any) => transformSetupWithAuthor(setup));

  return {
    setups,
    total: count || 0,
  };
};

/**
 * Get user's ratings
 */
export const getUserRatings = async (
  userId: string,
  page: number = 1,
  limit: number = 10,
) => {
  const supabase = await createServerSupabaseClient();
  const offset = (page - 1) * limit;

  const { data, count, error } = await supabase
    .from("ratings")
    .select(
      `
      *,
      setups (
        id,
        title,
        simulator,
        car,
        track
      )
    `,
      { count: "exact" },
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    console.error("Error fetching user ratings:", error);
    return { ratings: [], total: 0 };
  }

  return {
    ratings: data || [],
    total: count || 0,
  };
};
