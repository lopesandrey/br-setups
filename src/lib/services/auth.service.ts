import {
  createServerSupabaseClient,
  createAdminClient,
} from "@/lib/db/supabase-server";
import type { AuthResult, RegisterData, LoginData } from "@/types/auth.types";
import { AUTH_ERRORS } from "@/types/auth.types";

/**
 * Register a new user
 */
export const registerUser = async (data: RegisterData): Promise<AuthResult> => {
  try {
    const supabase = await createServerSupabaseClient();

    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          name: data.name,
          country: data.country,
        },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback`,
      },
    });

    if (error) {
      console.error("Registration error:", error);

      if (error.message.includes("already registered")) {
        return {
          success: false,
          error: AUTH_ERRORS.EMAIL_ALREADY_EXISTS,
        };
      }

      return {
        success: false,
        error: error.message || AUTH_ERRORS.UNKNOWN_ERROR,
      };
    }

    return {
      success: true,
      message: "Verifique seu email para confirmar o cadastro",
    };
  } catch (error) {
    console.error("Registration error:", error);
    return {
      success: false,
      error: AUTH_ERRORS.UNKNOWN_ERROR,
    };
  }
};

/**
 * Login user with email and password
 */
export const loginUser = async (data: LoginData): Promise<AuthResult> => {
  try {
    const supabase = await createServerSupabaseClient();

    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      console.error("Login error:", error);

      if (error.message.includes("Invalid login credentials")) {
        return {
          success: false,
          error: AUTH_ERRORS.INVALID_CREDENTIALS,
        };
      }

      if (error.message.includes("Email not confirmed")) {
        return {
          success: false,
          error: AUTH_ERRORS.EMAIL_NOT_CONFIRMED,
        };
      }

      return {
        success: false,
        error: error.message || AUTH_ERRORS.UNKNOWN_ERROR,
      };
    }

    return {
      success: true,
      redirectTo: "/dashboard",
    };
  } catch (error) {
    console.error("Login error:", error);
    return {
      success: false,
      error: AUTH_ERRORS.UNKNOWN_ERROR,
    };
  }
};

/**
 * Logout current user
 */
export const logoutUser = async (): Promise<AuthResult> => {
  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout error:", error);
      return {
        success: false,
        error: error.message || AUTH_ERRORS.UNKNOWN_ERROR,
      };
    }

    return {
      success: true,
      redirectTo: "/login",
    };
  } catch (error) {
    console.error("Logout error:", error);
    return {
      success: false,
      error: AUTH_ERRORS.UNKNOWN_ERROR,
    };
  }
};

/**
 * Get current user session
 */
export const getCurrentSession = async () => {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error) {
      console.error("Session error:", error);
      return null;
    }

    return session;
  } catch (error) {
    console.error("Session error:", error);
    return null;
  }
};

/**
 * Get current user
 */
export const getCurrentUser = async () => {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error) {
      console.error("User error:", error);
      return null;
    }

    return user;
  } catch (error) {
    console.error("User error:", error);
    return null;
  }
};

/**
 * Request password reset
 */
export const requestPasswordReset = async (
  email: string,
): Promise<AuthResult> => {
  try {
    const supabase = await createServerSupabaseClient();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/reset-password`,
    });

    if (error) {
      console.error("Password reset error:", error);
      return {
        success: false,
        error: error.message || AUTH_ERRORS.UNKNOWN_ERROR,
      };
    }

    return {
      success: true,
      message:
        "Se o email existir, você receberá instruções para redefinir sua senha",
    };
  } catch (error) {
    console.error("Password reset error:", error);
    return {
      success: false,
      error: AUTH_ERRORS.UNKNOWN_ERROR,
    };
  }
};

/**
 * Update user password
 */
export const updatePassword = async (
  newPassword: string,
): Promise<AuthResult> => {
  try {
    const supabase = await createServerSupabaseClient();

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      console.error("Password update error:", error);
      return {
        success: false,
        error: error.message || AUTH_ERRORS.UNKNOWN_ERROR,
      };
    }

    return {
      success: true,
      message: "Senha atualizada com sucesso",
    };
  } catch (error) {
    console.error("Password update error:", error);
    return {
      success: false,
      error: AUTH_ERRORS.UNKNOWN_ERROR,
    };
  }
};

/**
 * Exchange auth code for session (callback handler)
 */
export const exchangeCodeForSession = async (
  code: string,
): Promise<AuthResult> => {
  try {
    const supabase = await createServerSupabaseClient();

    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      console.error("Code exchange error:", error);
      return {
        success: false,
        error: AUTH_ERRORS.INVALID_TOKEN,
      };
    }

    return {
      success: true,
      redirectTo: "/dashboard",
    };
  } catch (error) {
    console.error("Code exchange error:", error);
    return {
      success: false,
      error: AUTH_ERRORS.UNKNOWN_ERROR,
    };
  }
};

/**
 * Get user profile from database
 */
export const getUserProfile = async (userId: string) => {
  try {
    const supabase = await createServerSupabaseClient();

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) {
      console.error("Profile fetch error:", error);
      return null;
    }

    return data;
  } catch (error) {
    console.error("Profile fetch error:", error);
    return null;
  }
};

/**
 * Admin function to delete a user (requires service role)
 */
export const deleteUser = async (userId: string): Promise<AuthResult> => {
  try {
    const adminClient = createAdminClient();

    const { error } = await adminClient.auth.admin.deleteUser(userId);

    if (error) {
      console.error("User deletion error:", error);
      return {
        success: false,
        error: error.message || AUTH_ERRORS.UNKNOWN_ERROR,
      };
    }

    return {
      success: true,
      message: "Usuário removido com sucesso",
    };
  } catch (error) {
    console.error("User deletion error:", error);
    return {
      success: false,
      error: AUTH_ERRORS.UNKNOWN_ERROR,
    };
  }
};
