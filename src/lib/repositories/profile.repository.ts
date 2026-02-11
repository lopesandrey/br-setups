import type {
  Profile,
  ProfileRow,
  ProfileInsert,
  ProfileUpdate,
} from "@/types";

/**
 * Transforms a database profile row to the application Profile type
 */
export const transformProfile = (row: ProfileRow): Profile => ({
  id: row.id,
  email: row.email,
  name: row.name,
  country: row.country,
  createdAt: new Date(row.created_at),
  updatedAt: new Date(row.updated_at),
});

/**
 * Transforms a Profile insert to database format
 */
export const toProfileInsertRow = (
  data: ProfileInsert,
): Omit<ProfileRow, "created_at" | "updated_at"> => ({
  id: data.id,
  email: data.email,
  name: data.name,
  country: data.country,
});

/**
 * Transforms a Profile update to database format
 */
export const toProfileUpdateRow = (
  data: ProfileUpdate,
): Partial<Omit<ProfileRow, "id" | "email" | "created_at" | "updated_at">> => {
  const row: Partial<
    Omit<ProfileRow, "id" | "email" | "created_at" | "updated_at">
  > = {};

  if (data.name !== undefined) row.name = data.name;
  if (data.country !== undefined) row.country = data.country;

  return row;
};
