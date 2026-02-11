import { http } from "@/lib/http/api.client";
import { API_ROUTES } from "@/constants/api.constants";
import type { ApiResponse } from "@/types";
import type {
  RegisterApiInput,
  LoginInput,
} from "@/lib/validators/auth.validator";

/**
 * Auth API model - client-side API calls
 */

/**
 * Register a new user
 * Uses RegisterApiInput (without confirmPassword - that's a UI concern)
 */
export const register = async (
  data: RegisterApiInput,
): Promise<ApiResponse> => {
  return http.post(API_ROUTES.AUTH.REGISTER, data);
};

/**
 * Login user
 */
export const login = async (
  data: LoginInput,
): Promise<ApiResponse<{ redirectTo?: string }>> => {
  return http.post(API_ROUTES.AUTH.LOGIN, data);
};

/**
 * Logout user
 */
export const logout = async (): Promise<
  ApiResponse<{ redirectTo?: string }>
> => {
  return http.post(API_ROUTES.AUTH.LOGOUT);
};

/**
 * Request password reset
 */
export const forgotPassword = async (email: string): Promise<ApiResponse> => {
  return http.post("/api/auth/forgot-password", { email });
};

/**
 * Reset password with token
 */
export const resetPassword = async (password: string): Promise<ApiResponse> => {
  return http.post("/api/auth/reset-password", { password });
};
