/**
 * User profile type (from profiles table)
 */
export interface Profile {
  id: string;
  email: string;
  name: string;
  country: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Profile insert type (for creating new profiles)
 */
export interface ProfileInsert {
  id: string;
  email: string;
  name: string;
  country: string;
}

/**
 * Profile update type (for updating profiles)
 */
export interface ProfileUpdate {
  name?: string;
  country?: string;
}

/**
 * Profile from database (snake_case)
 */
export interface ProfileRow {
  id: string;
  email: string;
  name: string;
  country: string;
  created_at: string;
  updated_at: string;
}
