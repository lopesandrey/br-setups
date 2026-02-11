import { createServerSupabaseClient } from "@/lib/db/supabase-server";
import {
  transformSetup,
  transformSetupWithAuthor,
  toSetupInsertRow,
  toSetupUpdateRow,
} from "@/lib/repositories/setup.repository";
import {
  deleteFileFromR2,
  extractKeyFromUrl,
} from "@/lib/services/upload.service";
import type { Setup, SetupWithAuthor, SetupInsert, SetupUpdate } from "@/types";

/**
 * Setup service result type
 */
export interface SetupServiceResult<T = Setup> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Setup list result with pagination
 */
export interface SetupListResult {
  success: boolean;
  data?: {
    setups: SetupWithAuthor[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
  error?: string;
}

/**
 * Filter options for setup listing
 */
export interface SetupFilters {
  simulator?: string;
  car?: string;
  track?: string;
  userId?: string;
  search?: string;
  minRating?: number;
  conditions?: string[];
}

/**
 * Sort and pagination options
 */
export interface SetupListOptions {
  page?: number;
  pageSize?: number;
  sortBy?: "created_at" | "downloads" | "rating_average" | "rating_count";
  sortOrder?: "asc" | "desc";
}

/**
 * Create a new setup
 */
export const createSetup = async (
  data: SetupInsert,
): Promise<SetupServiceResult> => {
  try {
    const supabase = await createServerSupabaseClient();
    const row = toSetupInsertRow(data);

    const { data: setup, error } = await supabase
      .from("setups")
      .insert(row)
      .select()
      .single();

    if (error) {
      console.error("Setup creation error:", error);
      return {
        success: false,
        error: "Erro ao criar setup",
      };
    }

    return {
      success: true,
      data: transformSetup(setup),
    };
  } catch (error) {
    console.error("Setup service error:", error);
    return {
      success: false,
      error: "Erro interno ao criar setup",
    };
  }
};

/**
 * Get setup by ID
 */
export const getSetupById = async (
  id: string,
): Promise<SetupServiceResult<SetupWithAuthor>> => {
  try {
    const supabase = await createServerSupabaseClient();

    const { data: setup, error } = await supabase
      .from("setups")
      .select(
        `
        *,
        profiles:user_id (
          id,
          name,
          country
        )
      `,
      )
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return {
          success: false,
          error: "Setup não encontrado",
        };
      }
      console.error("Setup fetch error:", error);
      return {
        success: false,
        error: "Erro ao buscar setup",
      };
    }

    return {
      success: true,
      data: transformSetupWithAuthor(setup),
    };
  } catch (error) {
    console.error("Setup service error:", error);
    return {
      success: false,
      error: "Erro interno ao buscar setup",
    };
  }
};

/**
 * List setups with filters and pagination
 */
export const listSetups = async (
  filters: SetupFilters = {},
  options: SetupListOptions = {},
): Promise<SetupListResult> => {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      page = 1,
      pageSize = 20,
      sortBy = "created_at",
      sortOrder = "desc",
    } = options;

    // Build query
    let query = supabase.from("setups").select(
      `
        *,
        profiles:user_id (
          id,
          name,
          country
        )
      `,
      { count: "exact" },
    );

    // Apply filters
    if (filters.simulator) {
      query = query.ilike("simulator", `%${filters.simulator}%`);
    }
    if (filters.car) {
      query = query.ilike("car", `%${filters.car}%`);
    }
    if (filters.track) {
      query = query.ilike("track", `%${filters.track}%`);
    }
    if (filters.userId) {
      query = query.eq("user_id", filters.userId);
    }
    if (filters.minRating && filters.minRating > 0) {
      query = query.gte("rating_average", filters.minRating);
    }
    if (filters.conditions && filters.conditions.length > 0) {
      query = query.contains("conditions", filters.conditions);
    }
    if (filters.search) {
      query = query.textSearch("search_vector", filters.search);
    }

    // Apply sorting
    query = query.order(sortBy, { ascending: sortOrder === "asc" });

    // Apply pagination
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    query = query.range(from, to);

    const { data: setups, error, count } = await query;

    if (error) {
      console.error("Setup list error:", error);
      return {
        success: false,
        error: "Erro ao listar setups",
      };
    }

    const total = count || 0;
    const totalPages = Math.ceil(total / pageSize);

    return {
      success: true,
      data: {
        setups: setups.map(transformSetupWithAuthor),
        total,
        page,
        pageSize,
        totalPages,
      },
    };
  } catch (error) {
    console.error("Setup service error:", error);
    return {
      success: false,
      error: "Erro interno ao listar setups",
    };
  }
};

/**
 * Update setup
 */
export const updateSetup = async (
  id: string,
  userId: string,
  data: SetupUpdate,
): Promise<SetupServiceResult> => {
  try {
    const supabase = await createServerSupabaseClient();
    const row = toSetupUpdateRow(data);

    const { data: setup, error } = await supabase
      .from("setups")
      .update(row)
      .eq("id", id)
      .eq("user_id", userId) // Ensure user owns the setup
      .select()
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return {
          success: false,
          error: "Setup não encontrado ou você não tem permissão para editá-lo",
        };
      }
      console.error("Setup update error:", error);
      return {
        success: false,
        error: "Erro ao atualizar setup",
      };
    }

    return {
      success: true,
      data: transformSetup(setup),
    };
  } catch (error) {
    console.error("Setup service error:", error);
    return {
      success: false,
      error: "Erro interno ao atualizar setup",
    };
  }
};

/**
 * Delete setup
 */
export const deleteSetup = async (
  id: string,
  userId: string,
): Promise<{ success: boolean; error?: string }> => {
  try {
    const supabase = await createServerSupabaseClient();

    // First get the setup to get the file URL
    const { data: setup, error: fetchError } = await supabase
      .from("setups")
      .select("file_url")
      .eq("id", id)
      .eq("user_id", userId)
      .single();

    if (fetchError) {
      if (fetchError.code === "PGRST116") {
        return {
          success: false,
          error:
            "Setup não encontrado ou você não tem permissão para excluí-lo",
        };
      }
      return {
        success: false,
        error: "Erro ao buscar setup",
      };
    }

    // Delete from database
    const { error: deleteError } = await supabase
      .from("setups")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (deleteError) {
      console.error("Setup delete error:", deleteError);
      return {
        success: false,
        error: "Erro ao excluir setup",
      };
    }

    // Delete file from R2 (best effort - don't fail if file deletion fails)
    if (setup.file_url) {
      const key = extractKeyFromUrl(setup.file_url);
      if (key) {
        await deleteFileFromR2(key).catch((err) => {
          console.error("Failed to delete file from R2:", err);
        });
      }
    }

    return { success: true };
  } catch (error) {
    console.error("Setup service error:", error);
    return {
      success: false,
      error: "Erro interno ao excluir setup",
    };
  }
};

/**
 * Increment download count
 */
export const incrementDownloads = async (id: string): Promise<void> => {
  try {
    const supabase = await createServerSupabaseClient();

    // Using RPC function or raw SQL would be more atomic,
    // but this works for now
    const { data: setup } = await supabase
      .from("setups")
      .select("downloads")
      .eq("id", id)
      .single();

    if (setup) {
      await supabase
        .from("setups")
        .update({ downloads: (setup.downloads || 0) + 1 })
        .eq("id", id);
    }
  } catch (error) {
    console.error("Failed to increment downloads:", error);
    // Don't throw - this is a best-effort operation
  }
};
