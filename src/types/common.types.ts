/**
 * Makes a type nullable
 */
export type Nullable<T> = T | null;

/**
 * Standard async state for data fetching
 * Use in ViewModels to manage loading, error, and data states
 */
export interface AsyncState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
}

/**
 * Creates an initial async state
 */
export const createInitialAsyncState = <T>(): AsyncState<T> => ({
  data: null,
  isLoading: false,
  error: null,
});

/**
 * Sort direction for list queries
 */
export type SortDirection = "asc" | "desc";

/**
 * Base pagination params for list queries
 */
export interface PaginationParams {
  page: number;
  pageSize: number;
}

/**
 * Base entity with common fields
 */
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}
