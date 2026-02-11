/**
 * Setup conditions type
 */
export type SetupCondition =
  | "dry"
  | "wet"
  | "qualifying"
  | "race"
  | "practice"
  | "hot_track"
  | "cold_track";

/**
 * Setup type (from setups table)
 */
export interface Setup {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  simulator: string;
  car: string;
  track: string;
  conditions: SetupCondition[];
  fileUrl: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  downloads: number;
  ratingAverage: number;
  ratingCount: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Setup with author info (from setup_details view)
 */
export interface SetupWithAuthor extends Setup {
  authorName: string;
  authorCountry: string;
}

/**
 * Setup insert type (for creating new setups)
 */
export interface SetupInsert {
  userId: string;
  title: string;
  description?: string;
  simulator: string;
  car: string;
  track: string;
  conditions?: SetupCondition[];
  fileUrl: string;
  fileName: string;
  fileSize: number;
  fileType: string;
}

/**
 * Setup update type (for updating setups)
 */
export interface SetupUpdate {
  title?: string;
  description?: string;
  simulator?: string;
  car?: string;
  track?: string;
  conditions?: SetupCondition[];
}

/**
 * Setup from database (snake_case)
 */
export interface SetupRow {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  simulator: string;
  car: string;
  track: string;
  conditions: SetupCondition[];
  file_url: string;
  file_name: string;
  file_size: number;
  file_type: string;
  downloads: number;
  rating_average: number;
  rating_count: number;
  created_at: string;
  updated_at: string;
}

/**
 * Setup details row from database (snake_case)
 */
export interface SetupDetailsRow extends SetupRow {
  author_name: string;
  author_country: string;
}

/**
 * Setup filter params for list queries
 */
export interface SetupFilters {
  simulator?: string;
  car?: string;
  track?: string;
  conditions?: SetupCondition[];
  minRating?: number;
  userId?: string;
  search?: string;
}

/**
 * Setup sort options
 */
export type SetupSortField =
  | "created_at"
  | "downloads"
  | "rating_average"
  | "rating_count";

/**
 * Setup list query params
 */
export interface SetupListParams {
  filters?: SetupFilters;
  sort?: SetupSortField;
  sortDirection?: "asc" | "desc";
  page?: number;
  pageSize?: number;
}
