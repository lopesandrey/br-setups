import type { Tag, TagRow, TagInsert, Favorite, FavoriteRow } from "@/types";

/**
 * Transforms a database tag row to the application Tag type
 */
export const transformTag = (row: TagRow): Tag => ({
  id: row.id,
  name: row.name,
  type: row.type,
  normalizedName: row.normalized_name,
  usageCount: row.usage_count,
  createdAt: new Date(row.created_at),
});

/**
 * Transforms a Tag insert to database format
 */
export const toTagInsertRow = (
  data: TagInsert,
): Omit<TagRow, "id" | "usage_count" | "created_at"> => ({
  name: data.name,
  type: data.type,
  normalized_name: data.normalizedName,
});

/**
 * Normalizes a tag name for storage/lookup
 */
export const normalizeTagName = (name: string): string => {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "");
};

/**
 * Transforms a database favorite row to the application Favorite type
 */
export const transformFavorite = (row: FavoriteRow): Favorite => ({
  userId: row.user_id,
  setupId: row.setup_id,
  createdAt: new Date(row.created_at),
});
