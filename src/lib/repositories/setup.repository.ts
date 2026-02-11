import type {
  Setup,
  SetupRow,
  SetupInsert,
  SetupUpdate,
  SetupWithAuthor,
  SetupDetailsRow,
} from "@/types";

/**
 * Transforms a database setup row to the application Setup type
 */
export const transformSetup = (row: SetupRow): Setup => ({
  id: row.id,
  userId: row.user_id,
  title: row.title,
  description: row.description,
  simulator: row.simulator,
  car: row.car,
  track: row.track,
  conditions: row.conditions || [],
  fileUrl: row.file_url,
  fileName: row.file_name,
  fileSize: row.file_size,
  fileType: row.file_type,
  downloads: row.downloads,
  ratingAverage: Number(row.rating_average),
  ratingCount: row.rating_count,
  createdAt: new Date(row.created_at),
  updatedAt: new Date(row.updated_at),
});

/**
 * Profile data from join query
 */
interface ProfileJoinData {
  id: string;
  name: string;
  country: string;
}

/**
 * Row type with profiles join (from Supabase query)
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SetupWithProfilesJoin = SetupRow & { profiles: ProfileJoinData | any };

/**
 * Transforms a database setup with joined profiles data to SetupWithAuthor type
 */
export const transformSetupWithAuthor = (
  row: SetupWithProfilesJoin,
): SetupWithAuthor => {
  // Handle nested profiles data from Supabase join
  const profiles = row.profiles;
  const authorName = profiles?.name || "Anônimo";
  const authorCountry = profiles?.country || "";

  return {
    ...transformSetup(row),
    authorName,
    authorCountry,
  };
};

/**
 * Transforms a database setup details row (from view) to SetupWithAuthor type
 */
export const transformSetupDetailsRow = (
  row: SetupDetailsRow,
): SetupWithAuthor => ({
  ...transformSetup(row),
  authorName: row.author_name || "Anônimo",
  authorCountry: row.author_country || "",
});

/**
 * Transforms a Setup insert to database format
 */
export const toSetupInsertRow = (
  data: SetupInsert,
): Omit<
  SetupRow,
  | "id"
  | "downloads"
  | "rating_average"
  | "rating_count"
  | "created_at"
  | "updated_at"
> => ({
  user_id: data.userId,
  title: data.title,
  description: data.description || null,
  simulator: data.simulator,
  car: data.car,
  track: data.track,
  conditions: data.conditions || [],
  file_url: data.fileUrl,
  file_name: data.fileName,
  file_size: data.fileSize,
  file_type: data.fileType,
});

/**
 * Transforms a Setup update to database format
 */
export const toSetupUpdateRow = (
  data: SetupUpdate,
): Partial<
  Pick<
    SetupRow,
    "title" | "description" | "simulator" | "car" | "track" | "conditions"
  >
> => {
  const row: Partial<
    Pick<
      SetupRow,
      "title" | "description" | "simulator" | "car" | "track" | "conditions"
    >
  > = {};

  if (data.title !== undefined) row.title = data.title;
  if (data.description !== undefined) row.description = data.description;
  if (data.simulator !== undefined) row.simulator = data.simulator;
  if (data.car !== undefined) row.car = data.car;
  if (data.track !== undefined) row.track = data.track;
  if (data.conditions !== undefined) row.conditions = data.conditions;

  return row;
};
