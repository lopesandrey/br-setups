import type { User, Session } from "@supabase/supabase-js";

/**
 * Auth state for the application
 */
export interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

/**
 * Auth result for operations
 */
export interface AuthResult {
  success: boolean;
  error?: string;
  message?: string;
  redirectTo?: string;
}

/**
 * User metadata stored in Supabase Auth
 */
export interface UserMetadata {
  name: string;
  country: string;
}

/**
 * Extended user with profile data
 */
export interface AuthUser extends User {
  profile?: {
    name: string;
    country: string;
  };
}

/**
 * Registration data
 */
export interface RegisterData {
  email: string;
  password: string;
  name: string;
  country: string;
}

/**
 * Login data
 */
export interface LoginData {
  email: string;
  password: string;
}

/**
 * Auth callback params
 */
export interface AuthCallbackParams {
  code?: string;
  error?: string;
  error_description?: string;
}

/**
 * Auth error codes
 */
export const AUTH_ERRORS = {
  INVALID_CREDENTIALS: "Email ou senha incorretos",
  EMAIL_NOT_CONFIRMED: "Por favor, confirme seu email antes de fazer login",
  EMAIL_ALREADY_EXISTS: "Este email já está cadastrado",
  WEAK_PASSWORD: "Senha muito fraca",
  EXPIRED_TOKEN: "Link expirado. Solicite um novo",
  INVALID_TOKEN: "Link inválido",
  NETWORK_ERROR: "Erro de conexão. Verifique sua internet",
  UNKNOWN_ERROR: "Erro inesperado. Tente novamente",
} as const;

export type AuthErrorCode = keyof typeof AUTH_ERRORS;
