import { http } from "@/lib/http/api.client";
import { API_ROUTES } from "@/constants/api.constants";
import { createClient } from "@/lib/db/supabase";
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
 * Uses Supabase client directly to trigger onAuthStateChange event
 */
export const login = async (
  data: LoginInput,
): Promise<ApiResponse<{ redirectTo?: string }>> => {
  try {
    const supabase = createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      // Handle specific error cases
      if (error.message.includes("Invalid login credentials")) {
        return {
          success: false,
          error: "Email ou senha incorretos",
        };
      }

      if (error.message.includes("Email not confirmed")) {
        return {
          success: false,
          error: "Email não confirmado. Verifique sua caixa de entrada.",
        };
      }

      return {
        success: false,
        error: error.message || "Erro ao fazer login",
      };
    }

    return {
      success: true,
      data: { redirectTo: "/setups" },
    };
  } catch (error) {
    console.error("Login error:", error);
    return {
      success: false,
      error: "Erro inesperado ao fazer login",
    };
  }
};

/**
 * Logout user
 * Uses Supabase client directly to trigger onAuthStateChange event
 */
export const logout = async (): Promise<
  ApiResponse<{ redirectTo?: string }>
> => {
  try {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      return {
        success: false,
        error: error.message || "Erro ao sair",
      };
    }

    return {
      success: true,
      data: { redirectTo: "/" },
    };
  } catch (error) {
    console.error("Logout error:", error);
    return {
      success: false,
      error: "Erro inesperado ao sair",
    };
  }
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
