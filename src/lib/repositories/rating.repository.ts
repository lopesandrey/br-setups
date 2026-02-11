import type {
  Rating,
  RatingRow,
  RatingInsert,
  RatingUpdate,
  RatingValue,
} from "@/types";

/**
 * Transforms a database rating row to the application Rating type
 */
export const transformRating = (row: RatingRow): Rating => ({
  id: row.id,
  setupId: row.setup_id,
  userId: row.user_id,
  stars: row.stars as RatingValue,
  comment: row.comment,
  createdAt: new Date(row.created_at),
  updatedAt: new Date(row.updated_at),
});

/**
 * Transforms a Rating insert to database format
 */
export const toRatingInsertRow = (
  data: RatingInsert,
): Omit<RatingRow, "id" | "created_at" | "updated_at"> => ({
  setup_id: data.setupId,
  user_id: data.userId,
  stars: data.stars,
  comment: data.comment || null,
});

/**
 * Transforms a Rating update to database format
 */
export const toRatingUpdateRow = (
  data: RatingUpdate,
): Partial<Pick<RatingRow, "stars" | "comment">> => {
  const row: Partial<Pick<RatingRow, "stars" | "comment">> = {};

  if (data.stars !== undefined) row.stars = data.stars;
  if (data.comment !== undefined) row.comment = data.comment;

  return row;
};
