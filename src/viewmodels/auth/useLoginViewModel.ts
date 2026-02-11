"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import * as authModel from "@/models/auth.model";
import type { LoginInput } from "@/lib/validators/auth.validator";
import type { AsyncState } from "@/types";

interface LoginState extends AsyncState<null> {
  success: boolean;
}

/**
 * Login ViewModel
 * Handles login form state and submission
 */
export const useLoginViewModel = () => {
  const router = useRouter();
  const [state, setState] = useState<LoginState>({
    data: null,
    isLoading: false,
    error: null,
    success: false,
  });

  /**
   * Handle login form submission
   */
  const handleLogin = async (data: LoginInput) => {
    setState({ data: null, isLoading: true, error: null, success: false });

    try {
      const result = await authModel.login(data);

      if (result.success) {
        setState({ data: null, isLoading: false, error: null, success: true });

        // Redirect to dashboard or intended page
        const redirectTo = result.data?.redirectTo || "/dashboard";
        router.push(redirectTo);
        router.refresh(); // Refresh server components to get new session
      } else {
        setState({
          data: null,
          isLoading: false,
          error: result.error || "Erro ao fazer login",
          success: false,
        });
      }
    } catch (error) {
      console.error("Login error:", error);
      setState({
        data: null,
        isLoading: false,
        error: "Erro inesperado. Tente novamente.",
        success: false,
      });
    }
  };

  /**
   * Clear error state
   */
  const clearError = () => {
    setState((prev) => ({ ...prev, error: null }));
  };

  return {
    isLoading: state.isLoading,
    error: state.error,
    success: state.success,
    handleLogin,
    clearError,
  };
};

export default useLoginViewModel;
