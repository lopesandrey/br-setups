/**
 * Tag type for autocomplete
 */
export type TagType = "simulator" | "car" | "track" | "condition";

/**
 * Tag type (from tags table)
 */
export interface Tag {
  id: string;
  name: string;
  type: TagType;
  normalizedName: string;
  usageCount: number;
  createdAt: Date;
}

/**
 * Tag insert type (for creating new tags)
 */
export interface TagInsert {
  name: string;
  type: TagType;
  normalizedName: string;
}

/**
 * Tag from database (snake_case)
 */
export interface TagRow {
  id: string;
  name: string;
  type: TagType;
  normalized_name: string;
  usage_count: number;
  created_at: string;
}
