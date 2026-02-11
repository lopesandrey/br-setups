/**
 * API route paths
 * Use these constants instead of hardcoding paths
 */
export const API_ROUTES = {
  AUTH: {
    REGISTER: "/api/auth/register",
    LOGIN: "/api/auth/login",
    LOGOUT: "/api/auth/logout",
    CALLBACK: "/api/auth/callback",
  },
  SETUPS: {
    BASE: "/api/setups",
    UPLOAD: "/api/setups/upload",
    DOWNLOAD: (id: string) => `/api/setups/download/${id}`,
    DETAIL: (id: string) => `/api/setups/${id}`,
  },
  RATINGS: {
    BASE: "/api/ratings",
    BY_SETUP: (setupId: string) => `/api/ratings/${setupId}`,
  },
  USERS: {
    PROFILE: "/api/users/profile",
  },
  FAVORITES: {
    BASE: "/api/favorites",
  },
  HEALTH: "/api/health",
} as const;

/**
 * HTTP status codes
 */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_ERROR: 500,
} as const;

/**
 * Pagination defaults
 */
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
} as const;

/**
 * Sort options for setup listings
 */
export const SORT_OPTIONS = {
  NEWEST: "created_at",
  MOST_DOWNLOADED: "downloads",
  HIGHEST_RATED: "rating_average",
  MOST_RATED: "rating_count",
} as const;

export type SortOption = (typeof SORT_OPTIONS)[keyof typeof SORT_OPTIONS];
